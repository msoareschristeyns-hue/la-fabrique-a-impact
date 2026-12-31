\set ON_ERROR_STOP on
begin;

do $test$
declare
  actor uuid;
  company uuid;
  action_id uuid := gen_random_uuid();
  action_proof uuid := gen_random_uuid();
  stage_proof uuid := gen_random_uuid();
  stage_key text := 'validation-document:comprendre:Recette';
  saved uuid;
  current_status text;
begin
  select user_id, company_id into actor, company from fabrique_impact.company_members
    where role in ('owner', 'admin') order by company_id limit 1;
  if actor is null then raise exception 'A company manager is required for this check'; end if;

  insert into fabrique_impact.actions (id, company_id, title, phase, status, created_by)
    values (action_id, company, 'Recette transactionnelle', 0, 'in_progress', actor);
  insert into storage.objects (bucket_id, name) values
    ('fabrique-rse-proofs', company::text || '/' || action_proof::text || '.docx'),
    ('fabrique-rse-proofs', company::text || '/' || stage_proof::text || '.docx');

  perform set_config('request.jwt.claim.sub', actor::text, true);
  execute 'set local role authenticated';
  saved := fabrique_impact.save_generated_proof(action_proof, company, 'drive-2026-12-30', '01-05',
    action_id, null, null, 'Recette.docx', null);
  if saved is distinct from action_proof then raise exception 'Action attachment failed'; end if;

  saved := fabrique_impact.save_generated_proof(action_proof, company, 'drive-2026-12-30', '01-05',
    action_id, null, null, 'Recette.docx', null);
  if saved is distinct from action_proof then raise exception 'Saving was not idempotent'; end if;

  select status into strict current_status from fabrique_impact.actions where id = action_id;
  if current_status <> 'in_progress' then raise exception 'An unvalidated document closed an action'; end if;

  update fabrique_impact.proofs set validated_at = now() where id = action_proof;
  select status into strict current_status from fabrique_impact.actions where id = action_id;
  if current_status <> 'done' then raise exception 'The validated action was not closed'; end if;

  update fabrique_impact.proofs set validated_at = null where id = action_proof;
  select status into strict current_status from fabrique_impact.actions where id = action_id;
  if current_status <> 'in_progress' then raise exception 'The prior status was not restored'; end if;

  saved := fabrique_impact.save_generated_proof(stage_proof, company, 'drive-2026-12-30', '01-01',
    null, 'comprendre', stage_key, 'Recette.docx', null);
  if saved is distinct from stage_proof or not exists (
    select 1 from fabrique_impact.proofs where id = saved and journey_document_key = stage_key and validated_at is null
  ) then raise exception 'Stage attachment failed'; end if;
  update fabrique_impact.proofs set validated_at = now() where id = stage_proof;
  if not exists (
    select 1 from fabrique_impact.proofs where id = saved and journey_document_key = stage_key and validated_at is not null
  ) then raise exception 'Stage proof was not validated'; end if;

  raise notice 'Generated action and stage proofs verified in a rolled-back transaction';
end;
$test$;

rollback;
