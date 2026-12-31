\set ON_ERROR_STOP on
begin;

do $test$
declare
  admin uuid;
  ordinary uuid;
  company_id uuid;
  dashboard jsonb;
  detail jsonb;
  denied boolean := false;
begin
  if has_function_privilege('anon','fabrique_impact.super_admin_dashboard(text,text,text,integer)','execute')
    or has_function_privilege('anon','fabrique_impact.super_admin_company(uuid)','execute')
    or has_table_privilege('authenticated','fabrique_impact_private.super_admin_registrations','select') then
    raise exception 'Broad access to supervision data';
  end if;
  select u.id into strict admin from auth.users u join fabrique_impact.platform_admins p on p.user_id = u.id
    where lower(u.email) = 'manuel.soares@msdg-innovation.fr' and u.email_confirmed_at is not null;
  select m.company_id into strict company_id from fabrique_impact.company_members m where m.user_id = admin limit 1;
  select m.user_id into ordinary from fabrique_impact.company_members m where m.user_id <> admin limit 1;

  perform set_config('request.jwt.claim.sub',coalesce(ordinary,gen_random_uuid())::text,true);
  execute 'set local role authenticated';
  if fabrique_impact.is_lafi_super_admin() then raise exception 'An ordinary member was accepted'; end if;
  begin
    perform fabrique_impact.super_admin_dashboard('registrations','','all',0);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Dashboard was readable by an ordinary member'; end if;
  denied := false;
  begin
    perform fabrique_impact.super_admin_company(company_id);
  exception when insufficient_privilege then denied := true; end;
  if not denied then raise exception 'Client detail was readable by an ordinary member'; end if;

  perform set_config('request.jwt.claim.sub',admin::text,true);
  if not fabrique_impact.is_lafi_super_admin() then raise exception 'Super administrator was denied'; end if;
  dashboard := fabrique_impact.super_admin_dashboard('registrations','manuel.soares@msdg-innovation.fr','all',0);
  if (dashboard->>'totalRows')::integer <> 1
    or jsonb_array_length(dashboard->'rows') <> 1
    or dashboard#>>'{rows,0,registration_status}' <> 'linked' then
      raise exception 'Registration search or status failed';
  end if;
  dashboard := fabrique_impact.super_admin_dashboard('companies','','all',0);
  if (dashboard->>'totalRows')::integer < 1 or jsonb_array_length(dashboard->'rows') > 20 then
    raise exception 'Company pagination failed';
  end if;
  detail := fabrique_impact.super_admin_company(company_id);
  if detail is null or jsonb_array_length(detail->'journey') <> 49
    or jsonb_array_length(detail->'members') < 1
    or (detail->'company') ? 'progress' then
    raise exception 'Company supervision summary failed';
  end if;
  raise notice 'Super administrator access, ordinary member denial, registration search, company details and 49 substeps verified';
end;
$test$;

rollback;
