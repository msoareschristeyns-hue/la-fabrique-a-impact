begin;

alter table fabrique_impact.proofs
  add column if not exists source_model_id text,
  add column if not exists journey_theme text,
  add column if not exists journey_document_key text;

create index if not exists proofs_validated_journey_document
  on fabrique_impact.proofs (company_id, journey_document_key)
  where journey_document_key is not null and validated_at is not null;

alter table fabrique_impact.actions
  add column if not exists status_before_proof text;

create or replace function fabrique_impact.save_generated_proof(
  p_id uuid, p_company uuid, p_version text, p_model text, p_action uuid,
  p_theme text, p_document text, p_file_name text, p_pillar text
) returns uuid
language plpgsql security definer set search_path = ''
as $function$
declare
  actor uuid := (select auth.uid());
  path text := p_company::text || '/' || p_id::text || '.docx';
  model_title text;
  action_pillar text;
  saved uuid;
begin
  if actor is null or not fabrique_impact_private.has_company_access(p_company) then
    raise exception 'Company access is required' using errcode = '42501';
  end if;
  if p_id is null or (p_action is null) = (p_theme is null)
    or (p_theme is not null and p_theme !~ '^[a-z0-9][a-z0-9-]{0,80}$')
    or (p_document is not null and (p_theme is null
      or not starts_with(p_document, 'validation-document:' || p_theme || ':') or length(p_document) > 400))
    or length(coalesce(p_file_name, '')) not between 1 and 200 then
    raise exception 'Invalid proof destination' using errcode = '22023';
  end if;

  select content->>'title' into model_title
    from fabrique_impact.rse_document_masters where version = p_version and id = p_model and id <> '__index';
  if model_title is null then raise exception 'Model not found' using errcode = '22023'; end if;

  if p_action is not null then
    select pillar into action_pillar from fabrique_impact.actions where id = p_action and company_id = p_company;
    if not found then raise exception 'Action not found' using errcode = '22023'; end if;
  end if;

  if not exists (select 1 from storage.objects where bucket_id = 'fabrique-rse-proofs' and name = path) then
    raise exception 'Attached document not found' using errcode = '23503';
  end if;

  insert into fabrique_impact.proofs (
    id, company_id, action_id, title, proof_type, pillar, storage_path, file_name,
    created_by, source_model_id, journey_theme, journey_document_key
  ) values (
    p_id, p_company, p_action, model_title, 'Document généré', coalesce(action_pillar, p_pillar),
    path, p_file_name, actor, p_model, p_theme, p_document
  ) on conflict (id) do nothing returning id into saved;

  if saved is null then
    select id into saved from fabrique_impact.proofs where id = p_id and company_id = p_company
      and storage_path = path and created_by = actor and source_model_id = p_model
      and action_id is not distinct from p_action and journey_theme is not distinct from p_theme
      and journey_document_key is not distinct from p_document;
  end if;
  if saved is null then raise exception 'Proof reference conflict' using errcode = '23505'; end if;
  return saved;
end;
$function$;

revoke all on function fabrique_impact.save_generated_proof(uuid, uuid, text, text, uuid, text, text, text, text) from public, anon;
grant execute on function fabrique_impact.save_generated_proof(uuid, uuid, text, text, uuid, text, text, text, text) to authenticated;

create or replace function fabrique_impact_private.sync_generated_proof_action() returns trigger
language plpgsql security definer set search_path = ''
as $function$
declare
  previous fabrique_impact.proofs%rowtype := old;
  action_row fabrique_impact.actions%rowtype;
begin
  if previous.source_model_id is null then return null; end if;
  if tg_op = 'UPDATE' then
    if (previous.validated_at is null) = (new.validated_at is null) then return null; end if;
    if not fabrique_impact_private.has_company_access(previous.company_id, true) then
      raise exception 'Proof validation requires a company manager' using errcode = '42501';
    end if;
  elsif previous.validated_at is null then
    return null;
  end if;

  if previous.action_id is null then return null; end if;
  select * into action_row from fabrique_impact.actions
    where company_id = previous.company_id and id = previous.action_id for update;
  if not found then return null; end if;

  if tg_op = 'UPDATE' and new.validated_at is not null then
    if action_row.status in ('todo', 'in_progress') then
      update fabrique_impact.actions set status = 'done', status_before_proof = action_row.status,
        completed_at = new.validated_at, updated_at = pg_catalog.statement_timestamp()
        where company_id = previous.company_id and id = previous.action_id;
    end if;
  elsif action_row.status = 'done' and action_row.status_before_proof is not null and not exists (
    select 1 from fabrique_impact.proofs where company_id = previous.company_id and action_id = previous.action_id
      and source_model_id is not null and validated_at is not null
  ) then
    update fabrique_impact.actions set status = action_row.status_before_proof, status_before_proof = null,
      completed_at = null, updated_at = pg_catalog.statement_timestamp()
      where company_id = previous.company_id and id = previous.action_id;
  end if;
  return null;
end;
$function$;

create or replace function fabrique_impact_private.clear_proof_completion_on_action() returns trigger
language plpgsql set search_path = ''
as $function$
begin
  if new.status <> 'done' then new.status_before_proof := null; end if;
  return new;
end;
$function$;

revoke all on function fabrique_impact_private.sync_generated_proof_action() from public, anon, authenticated;
revoke all on function fabrique_impact_private.clear_proof_completion_on_action() from public, anon, authenticated;

drop trigger if exists sync_generated_proof_action on fabrique_impact.proofs;
create trigger sync_generated_proof_action after update of validated_at or delete on fabrique_impact.proofs
  for each row execute function fabrique_impact_private.sync_generated_proof_action();

drop trigger if exists clear_proof_completion_on_action on fabrique_impact.actions;
create trigger clear_proof_completion_on_action before update of status on fabrique_impact.actions
  for each row execute function fabrique_impact_private.clear_proof_completion_on_action();

notify pgrst, 'reload schema';
commit;
