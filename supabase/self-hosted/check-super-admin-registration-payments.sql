\set ON_ERROR_STOP on
begin;

do $test$
declare
  admin uuid;
  dashboard jsonb;
  registration jsonb;
  previous_update timestamptz;
  recorded_date date := (now() at time zone 'Europe/Paris')::date;
  rejected boolean := false;
begin
  if has_function_privilege('anon','fabrique_impact.set_super_admin_registration_payment(uuid,text,date,text,timestamptz)','execute')
    or has_table_privilege('authenticated','fabrique_impact_private.super_admin_registration_payments','select')
    or has_table_privilege('authenticated','fabrique_impact_private.super_admin_registration_payments','insert') then
    raise exception 'Broad access to payment records';
  end if;
  select r.id into strict admin
  from fabrique_impact_private.super_admin_registrations r
  join fabrique_impact.platform_admins p on p.user_id = r.id
  where lower(r.email) = 'manuel.soares@msdg-innovation.fr' and r.email_confirmed_at is not null;

  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  execute 'set local role authenticated';
  begin
    perform fabrique_impact.set_super_admin_registration_payment(admin,'paid',recorded_date,'TEST',null);
  exception when insufficient_privilege then rejected := true; end;
  if not rejected then raise exception 'An ordinary authenticated user could modify payments'; end if;

  perform set_config('request.jwt.claim.sub',admin::text,true);
  dashboard := fabrique_impact.super_admin_dashboard('registrations','manuel.soares@msdg-innovation.fr','all',0);
  registration := dashboard#>'{rows,0}';
  if registration->>'id' is distinct from admin::text or registration->>'payment_status' is null then
    raise exception 'Registration payment fields missing';
  end if;
  previous_update := (registration->>'payment_updated_at')::timestamptz;
  if previous_update is null and registration->>'payment_status' <> 'unrecorded' then
    raise exception 'An unrecorded payment was given a false status';
  end if;

  rejected := false;
  begin
    perform fabrique_impact.set_super_admin_registration_payment(admin,'paid',recorded_date,' ',previous_update);
  exception when invalid_parameter_value then rejected := true; end;
  if not rejected then raise exception 'A payment with no reference was accepted'; end if;

  perform fabrique_impact.set_super_admin_registration_payment(admin,'pending',null,null,previous_update);
  rejected := false;
  begin
    perform fabrique_impact.set_super_admin_registration_payment(admin,'paid',recorded_date,'TEST',previous_update);
  exception when serialization_failure then rejected := true; end;
  if not rejected then raise exception 'A stale payment edit was accepted'; end if;

  dashboard := fabrique_impact.super_admin_dashboard('registrations','manuel.soares@msdg-innovation.fr','all',0);
  registration := dashboard#>'{rows,0}';
  if registration->>'payment_status' is distinct from 'pending' or registration->>'paid_on' is not null then
    raise exception 'Pending payment read-back failed';
  end if;
  perform fabrique_impact.set_super_admin_registration_payment(admin,'paid',recorded_date,' TEST ',(registration->>'payment_updated_at')::timestamptz);
  dashboard := fabrique_impact.super_admin_dashboard('registrations','manuel.soares@msdg-innovation.fr','all',0);
  registration := dashboard#>'{rows,0}';
  if registration->>'payment_status' is distinct from 'paid'
    or registration->>'payment_reference' is distinct from 'TEST'
    or registration->>'paid_on' is distinct from recorded_date::text then
    raise exception 'Recorded payment read-back failed';
  end if;
  raise notice 'Payment status, read-back, validation, concurrency and authorization verified';
end;
$test$;

rollback;
