-- Additive migration for the self-hosted fabrique_impact schema only.
-- Apply before publishing the matching front end; the previous one keeps working.
begin;

alter table fabrique_impact.proofs
  add column validated_at timestamptz,
  add column validated_by uuid references auth.users(id) on delete set null;

-- The caller only says "validated or not": date and author are set here.
create function fabrique_impact_private.stamp_proof_validation()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' or new.validated_at is null then
    new.validated_at := null;
    new.validated_by := null;
  elsif new.storage_path is null then
    raise exception 'A proof needs an attached file to be validated' using errcode = '23514';
  else
    new.validated_at := pg_catalog.statement_timestamp();
    new.validated_by := (select auth.uid());
  end if;
  return new;
end
$$;
revoke all on function fabrique_impact_private.stamp_proof_validation()
  from public, anon, authenticated, service_role;

create trigger stamp_proof_validation
  before insert or update of validated_at on fabrique_impact.proofs
  for each row execute function fabrique_impact_private.stamp_proof_validation();

-- Adds to company_access: only owners and admins can validate.
create policy proof_validation_managers on fabrique_impact.proofs
  as restrictive for update to authenticated
  using (fabrique_impact_private.has_company_access(company_id, true))
  with check (fabrique_impact_private.has_company_access(company_id, true));
grant update (validated_at) on fabrique_impact.proofs to authenticated;

notify pgrst, 'reload schema';
commit;
