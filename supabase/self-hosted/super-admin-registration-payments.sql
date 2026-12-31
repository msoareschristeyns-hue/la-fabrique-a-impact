begin;

create table if not exists fabrique_impact_private.super_admin_registration_payments (
  registration_id uuid primary key references auth.users(id) on delete cascade,
  payment_status text not null check (payment_status in ('unrecorded','free','pending','paid')),
  paid_on date,
  payment_reference text,
  updated_at timestamptz not null default clock_timestamp(),
  updated_by uuid references auth.users(id) on delete set null,
  check (
    (payment_status = 'paid' and paid_on is not null and payment_reference is not null
      and char_length(btrim(payment_reference)) between 1 and 120)
    or (payment_status <> 'paid' and paid_on is null and payment_reference is null)
  )
);

revoke all on fabrique_impact_private.super_admin_registration_payments from public, anon, authenticated;

create or replace function fabrique_impact.set_super_admin_registration_payment(
  p_registration uuid, p_status text, p_paid_on date, p_reference text, p_expected_updated_at timestamptz
) returns void language plpgsql security definer set search_path = ''
as $function$
declare
  payment_ref text := nullif(btrim(p_reference), '');
begin
  if not fabrique_impact.is_lafi_super_admin() then
    raise exception 'Accès super administrateur requis.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from fabrique_impact_private.super_admin_registrations where id = p_registration
  ) then
    raise exception 'Inscription introuvable.' using errcode = '22023';
  end if;
  if p_status is null or p_status not in ('unrecorded','free','pending','paid') then
    raise exception 'Statut de paiement inconnu.' using errcode = '22023';
  end if;
  if p_status = 'paid' then
    if p_paid_on is null or not isfinite(p_paid_on)
      or p_paid_on > (now() at time zone 'Europe/Paris')::date
      or payment_ref is null or char_length(payment_ref) > 120 then
      raise exception 'Date et référence de paiement requises.' using errcode = '22023';
    end if;
  else
    p_paid_on := null;
    payment_ref := null;
  end if;

  if p_expected_updated_at is null then
    insert into fabrique_impact_private.super_admin_registration_payments
      (registration_id, payment_status, paid_on, payment_reference, updated_by)
    values (p_registration, p_status, p_paid_on, payment_ref, auth.uid())
    on conflict (registration_id) do nothing;
  else
    update fabrique_impact_private.super_admin_registration_payments
      set payment_status = p_status, paid_on = p_paid_on, payment_reference = payment_ref,
        updated_at = clock_timestamp(), updated_by = auth.uid()
      where registration_id = p_registration and updated_at = p_expected_updated_at;
  end if;
  if not found then
    raise exception 'Ce paiement a été modifié.' using errcode = '40001';
  end if;
end;
$function$;

revoke all on function fabrique_impact.set_super_admin_registration_payment(uuid,text,date,text,timestamptz) from public, anon;
grant execute on function fabrique_impact.set_super_admin_registration_payment(uuid,text,date,text,timestamptz) to authenticated;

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
      select r.id,r.email,r.full_name,r.declared_company,r.companies,r.registration_status,
        r.created_at,r.email_confirmed_at,r.last_sign_in_at,
        coalesce(p.payment_status, 'unrecorded') as payment_status,
        p.paid_on,p.payment_reference,p.updated_at as payment_updated_at
      from fabrique_impact_private.super_admin_registrations r
      left join fabrique_impact_private.super_admin_registration_payments p on p.registration_id = r.id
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

notify pgrst,'reload schema';
commit;
