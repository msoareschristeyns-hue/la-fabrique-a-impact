\set ON_ERROR_STOP on
begin;

do $test$
declare
  actor uuid;
  company uuid;
  first_answers integer[];
  second_answers integer[];
  ready_tasks jsonb;
  ready_docs jsonb;
  outcome jsonb;
  rejected boolean;
begin
  if (select count(*) from fabrique_impact_private.program_quiz_catalog where version = 1) <> 49
    or exists(select 1 from fabrique_impact_private.program_quiz_catalog where version = 1 and cardinality(answers) <> 3) then
    raise exception 'Incorrect quiz coverage';
  end if;
  select user_id,company_id into actor,company from fabrique_impact.company_members where role in ('owner','admin') limit 1;
  if actor is null then raise exception 'No test company membership'; end if;
  select answers::integer[] into first_answers from fabrique_impact_private.program_quiz_catalog where theme_id = 'comprendre' and version = 1;
  select answers::integer[] into second_answers from fabrique_impact_private.program_quiz_catalog where theme_id = 'ecouter' and version = 1;

  select jsonb_object_agg(task,'checked') into ready_tasks from fabrique_impact_private.program_quiz_catalog c
    cross join lateral jsonb_array_elements_text(requirements->'tasks') task
    where c.version = 1 and c.theme_id in ('comprendre','ecouter');
  select jsonb_object_agg(doc->>'key','test') into ready_docs from fabrique_impact_private.program_quiz_catalog c
    cross join lateral jsonb_array_elements(requirements->'docs') doc
    where c.version = 1 and c.theme_id in ('comprendre','ecouter');

  insert into fabrique_impact.template_workspaces (company_id,resource_slug,template_title,values,status,created_by)
    values (company,'ma-demarche','Ma démarche pas à pas','{}','draft',actor)
    on conflict (company_id,resource_slug) do update set values = excluded.values;
  delete from fabrique_impact.program_quiz_passes where company_id = company and version = 1;

  perform set_config('request.jwt.claim.sub', actor::text, true);
  execute 'set local role authenticated';

  rejected := false;
  begin
    perform fabrique_impact.submit_program_quiz(company,'comprendre',1,first_answers);
  exception when raise_exception then rejected := sqlerrm = 'Terminez les tâches de cette sous-étape avant le QCM.'; end;
  if not rejected then raise exception 'The quiz opened before the tasks'; end if;

  update fabrique_impact.template_workspaces set values = ready_tasks where company_id = company and resource_slug = 'ma-demarche';
  rejected := false;
  begin
    perform fabrique_impact.submit_program_quiz(company,'comprendre',1,first_answers);
  exception when raise_exception then rejected := sqlerrm = 'Validez les documents attendus avant le QCM.'; end;
  if not rejected then raise exception 'The quiz opened before the documents'; end if;

  update fabrique_impact.template_workspaces set values = ready_tasks || ready_docs where company_id = company and resource_slug = 'ma-demarche';
  outcome := fabrique_impact.submit_program_quiz(company,'comprendre',1,
    array[(first_answers[1]+1)%3,first_answers[2],first_answers[3]]);
  if (outcome->>'score')::integer <> 2 or outcome->>'passedAt' is not null then
    raise exception 'A two-out-of-three score passed';
  end if;

  rejected := false;
  begin
    perform fabrique_impact.submit_program_quiz(company,'ecouter',1,second_answers);
  exception when raise_exception then rejected := sqlerrm = 'Réussissez d’abord le QCM de la sous-étape précédente.'; end;
  if not rejected then raise exception 'The next quiz opened despite a failed attempt'; end if;

  outcome := fabrique_impact.submit_program_quiz(company,'comprendre',1,first_answers);
  if outcome->>'passedAt' is null then raise exception 'A passing quiz was not saved'; end if;
  outcome := fabrique_impact.submit_program_quiz(company,'ecouter',1,second_answers);
  if outcome->>'passedAt' is null then raise exception 'The next quiz did not unlock'; end if;

  rejected := false;
  begin
    update fabrique_impact.template_workspaces set values = ready_tasks || ready_docs || '{"etape-1-validee":"test"}'::jsonb
      where company_id = company and resource_slug = 'ma-demarche';
  exception when raise_exception then rejected := sqlerrm = 'Réussissez tous les QCM de cette étape avant de la valider.'; end;
  if not rejected then raise exception 'The step was validated without all quizzes'; end if;

  raise notice '49 quizzes: task and document gates, failed retry, success, next theme and step gate verified';
end;
$test$;

rollback;
