begin;

create table if not exists fabrique_impact.rse_document_masters (
  version text not null,
  id text not null,
  content jsonb not null,
  primary key (version, id),
  check (jsonb_typeof(content) = 'object' and content ? 'id' and content->>'id' = id)
);

alter table fabrique_impact.rse_document_masters enable row level security;
revoke all on fabrique_impact.rse_document_masters from public, anon, authenticated;
grant select, insert on fabrique_impact.rse_document_masters to authenticated;

drop policy if exists master_documents_member_read on fabrique_impact.rse_document_masters;
create policy master_documents_member_read on fabrique_impact.rse_document_masters
  for select to authenticated
  using (exists (
    select 1 from fabrique_impact.company_members membership
    where membership.user_id = (select auth.uid())
  ));

drop policy if exists master_documents_admin_publish on fabrique_impact.rse_document_masters;
create policy master_documents_admin_publish on fabrique_impact.rse_document_masters
  for insert to authenticated
  with check (exists (
    select 1 from fabrique_impact.platform_admins admin
    where admin.user_id = (select auth.uid())
  ));

notify pgrst, 'reload schema';
commit;
