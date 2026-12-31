begin;

create or replace function fabrique_impact.is_lafi_super_admin()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (
    select 1
    from fabrique_impact.platform_admins p
    join auth.users u on u.id = p.user_id
    where p.user_id = (select auth.uid())
      and lower(u.email) = 'manuel.soares@msdg-innovation.fr'
      and u.email_confirmed_at is not null
  );
$function$;

create or replace view fabrique_impact_private.super_admin_registrations as
select u.id, u.email, u.created_at, u.email_confirmed_at, u.last_sign_in_at,
  nullif(btrim(concat_ws(' ',u.raw_user_meta_data->>'first_name',u.raw_user_meta_data->>'last_name')), '') as full_name,
  nullif(btrim(u.raw_user_meta_data->>'fabrique_company_name'), '') as declared_company,
  coalesce(m.companies,'[]'::jsonb) as companies,
  case when u.email_confirmed_at is null then 'pending'
    when m.companies is null then 'to_link' else 'linked' end as registration_status
from auth.users u
left join lateral (
  select jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'role',cm.role) order by c.name,c.id) as companies
  from fabrique_impact.company_members cm join fabrique_impact.companies c on c.id = cm.company_id
  where cm.user_id = u.id
) m on true
where m.companies is not null or nullif(btrim(u.raw_user_meta_data->>'fabrique_company_name'),'') is not null;

create or replace view fabrique_impact_private.super_admin_companies as
select c.id, c.name, c.sector, c.employee_count, c.created_at,
  d.score as diagnostic_score, d.created_at as diagnostic_at,
  w.updated_at as journey_updated_at, coalesce(w.values,'{}'::jsonb) as progress,
  coalesce(s.current_step - 1, 8) as completed_steps, s.current_step,
  coalesce(q.passed,0) as quizzes_passed, t.theme_id as current_theme,
  case when s.current_step is null then 'finished'
    when coalesce(w.values,'{}'::jsonb) <> '{}'::jsonb or q.passed > 0 then 'running'
    else 'to_start' end as journey_status
from fabrique_impact.companies c
left join fabrique_impact.template_workspaces w on w.company_id = c.id and w.resource_slug = 'ma-demarche'
left join lateral (
  select score, created_at from fabrique_impact.diagnostics
  where company_id = c.id order by created_at desc, id desc limit 1
) d on true
left join lateral (
  select min(n) as current_step from generate_series(1,8) n
  where coalesce(w.values->>('etape-'||n||'-validee'),'') = ''
) s on true
left join lateral (
  select count(*) as passed from fabrique_impact.program_quiz_passes
  where company_id = c.id and version = 1
) q on true
left join lateral (
  select catalog.theme_id from fabrique_impact_private.program_quiz_catalog catalog
  where catalog.step_id = s.current_step and catalog.version = 1 and not exists (
    select 1 from fabrique_impact.program_quiz_passes pass where pass.company_id = c.id
      and pass.theme_id = catalog.theme_id and pass.version = catalog.version
  )
  order by catalog.rank limit 1
) t on true;

create or replace function fabrique_impact.super_admin_dashboard(
  p_view text default 'registrations', p_query text default '', p_filter text default 'all',
  p_offset integer default 0
) returns jsonb language plpgsql stable security definer set search_path = ''
as $function$
declare
  term text := lower(left(btrim(coalesce(p_query,'')),120));
  row_offset integer := greatest(coalesce(p_offset,0),0);
  totals jsonb;
  records jsonb;
  total_rows bigint;
begin
  if not fabrique_impact.is_lafi_super_admin() then
    raise exception 'Accès super administrateur requis.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'registrations',count(*),
    'recent',count(*) filter (where created_at >= now() - interval '30 days'),
    'pending',count(*) filter (where registration_status = 'pending')
  ) into totals from fabrique_impact_private.super_admin_registrations;

  select totals || jsonb_build_object(
    'companies',count(*),
    'ongoing',count(*) filter (where journey_status = 'running'),
    'finished',count(*) filter (where journey_status = 'finished')
  ) into totals from fabrique_impact_private.super_admin_companies;

  if p_view = 'registrations' then
    with filtered as (
      select id,email,full_name,declared_company,companies,registration_status,created_at,email_confirmed_at,last_sign_in_at
      from fabrique_impact_private.super_admin_registrations
      where (p_filter = 'all' or p_filter = registration_status or (p_filter = 'recent' and created_at >= now() - interval '30 days'))
        and (term = '' or strpos(lower(concat_ws(' ',email,full_name,declared_company,companies::text)),term) > 0)
    ), page as (
      select * from filtered order by created_at desc,id limit 20 offset row_offset
    )
    select (select count(*) from filtered), coalesce(jsonb_agg(to_jsonb(page) order by created_at desc,id),'[]'::jsonb)
      into total_rows,records from page;
  elsif p_view = 'companies' then
    with filtered as (
      select id,name,sector,employee_count,created_at,diagnostic_score,diagnostic_at,journey_updated_at,
        completed_steps,current_step,current_theme,quizzes_passed,journey_status
      from fabrique_impact_private.super_admin_companies
      where (p_filter = 'all' or p_filter = journey_status)
        and (term = '' or strpos(lower(concat_ws(' ',name,sector)),term) > 0)
    ), page as (
      select * from filtered order by created_at desc,id limit 20 offset row_offset
    )
    select (select count(*) from filtered), coalesce(jsonb_agg(to_jsonb(page) order by created_at desc,id),'[]'::jsonb)
      into total_rows,records from page;
  else
    raise exception 'Vue inconnue.' using errcode = '22023';
  end if;

  return jsonb_build_object('totals',totals,'rows',records,'totalRows',total_rows);
end;
$function$;

create or replace function fabrique_impact.super_admin_company(p_company uuid)
returns jsonb language plpgsql stable security definer set search_path = ''
as $function$
declare
  client fabrique_impact_private.super_admin_companies%rowtype;
  note record;
  initial_cadrage boolean;
  membership jsonb;
  activity jsonb;
  journey jsonb;
begin
  if not fabrique_impact.is_lafi_super_admin() then
    raise exception 'Accès super administrateur requis.' using errcode = '42501';
  end if;
  select * into client from fabrique_impact_private.super_admin_companies where id = p_company;
  if not found then return null; end if;

  select w.status,w.values into note from fabrique_impact.template_workspaces w
    where w.company_id = p_company and w.resource_slug = 'comprendre-rse';
  initial_cadrage := coalesce(note.status = 'completed',false)
    or not exists(select 1 from unnest(array['Motivations principales','Périmètre de la démarche','Référent RSE','Temps et moyens disponibles']) field
      where btrim(coalesce(note.values->>field,'')) = '')
    or fabrique_impact_private.quiz_document_ready(p_company,client.progress,
      '{"key":"validation-document:comprendre:comprendre-rse","slug":"comprendre-rse"}'::jsonb);

  select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'name',r.full_name,'email',r.email,
    'role',cm.role,'last_sign_in_at',r.last_sign_in_at) order by cm.role,r.id),'[]'::jsonb)
    into membership
  from fabrique_impact.company_members cm
  join fabrique_impact_private.super_admin_registrations r on r.id = cm.user_id
  where cm.company_id = p_company;

  select jsonb_build_object(
    'actions', (select count(*) from fabrique_impact.actions where company_id = p_company),
    'actionsDone', (select count(*) from fabrique_impact.actions where company_id = p_company and status = 'done'),
    'proofs', (select count(*) from fabrique_impact.proofs where company_id = p_company and storage_path is not null),
    'proofsValidated', (select count(*) from fabrique_impact.proofs where company_id = p_company and storage_path is not null and validated_at is not null)
  ) into activity;

  with themes as (
    select q.theme_id,q.step_id,q.rank,p.passed_at,
      coalesce(client.progress->>(q.theme_id||'-sans-objet'),'') <> '' and (
        q.theme_id = 'reconnaissance' or (q.step_id = 4 and client.employee_count = 0)
        or ((q.requirements->>'pillar')::boolean and not exists (
          select 1 from jsonb_array_elements(q.requirements->'docs') doc
          where fabrique_impact_private.quiz_document_required(doc,client.employee_count)
        ))
      ) is true as skipped,
      q.requirements as req
    from fabrique_impact_private.program_quiz_catalog q
    left join fabrique_impact.program_quiz_passes p on p.company_id = p_company and p.theme_id = q.theme_id and p.version = q.version
    where q.version = 1
  ), counts as (
    select t.*,
      (select count(*) from jsonb_array_elements_text(t.req->'tasks') task
        where coalesce(client.progress->>task,'') <> '' or (initial_cadrage and task in ('comprendre-2','comprendre-3'))) as tasks_done,
      jsonb_array_length(t.req->'tasks') as tasks_total,
      (select count(*) from jsonb_array_elements(t.req->'docs') doc
        where (doc->>'first')::boolean or fabrique_impact_private.quiz_document_required(doc,client.employee_count)) as docs_total,
      (select count(*) from jsonb_array_elements(t.req->'docs') doc
        where ((doc->>'first')::boolean or fabrique_impact_private.quiz_document_required(doc,client.employee_count))
          and fabrique_impact_private.quiz_document_ready(p_company,client.progress,doc)) as docs_done
    from themes t
  )
  select coalesce(jsonb_agg(jsonb_build_object('id',theme_id,'step',step_id,'qcm_at',passed_at,
    'skipped',skipped,'tasks_done',tasks_done,'tasks_total',tasks_total,'docs_done',docs_done,'docs_total',docs_total)
    order by step_id,rank),'[]'::jsonb) into journey from counts;

  return jsonb_build_object(
    'company', to_jsonb(client) - 'progress', 'members', membership, 'activity', activity, 'journey', journey,
    'validatedSteps', (select coalesce(jsonb_object_agg(step,client.progress->>('etape-'||step||'-validee')),'{}'::jsonb)
      from generate_series(1,8) step where coalesce(client.progress->>('etape-'||step||'-validee'),'') <> '')
  );
end;
$function$;

revoke all on fabrique_impact_private.super_admin_registrations, fabrique_impact_private.super_admin_companies from public, anon, authenticated;
revoke all on function fabrique_impact.is_lafi_super_admin() from public, anon;
revoke all on function fabrique_impact.super_admin_dashboard(text,text,text,integer) from public, anon;
revoke all on function fabrique_impact.super_admin_company(uuid) from public, anon;
grant execute on function fabrique_impact.is_lafi_super_admin() to authenticated;
grant execute on function fabrique_impact.super_admin_dashboard(text,text,text,integer) to authenticated;
grant execute on function fabrique_impact.super_admin_company(uuid) to authenticated;

notify pgrst,'reload schema';
commit;
