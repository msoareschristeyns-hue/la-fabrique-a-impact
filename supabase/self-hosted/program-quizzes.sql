begin;

create table if not exists fabrique_impact_private.program_quiz_catalog (
  theme_id text not null,
  version integer not null,
  step_id integer not null,
  rank integer not null,
  answers smallint[] not null,
  requirements jsonb not null,
  primary key (theme_id, version)
);

revoke all on fabrique_impact_private.program_quiz_catalog from public, anon, authenticated;

insert into fabrique_impact_private.program_quiz_catalog (theme_id, version, step_id, rank, answers, requirements)
values
  ('comprendre', 1, 1, 1, array[1,0,2]::smallint[], '{"pillar":false,"tasks":["comprendre-1","comprendre-2","comprendre-3"],"docs":[{"key":"validation-document:comprendre:/library/generateur/?modele=01","slug":null,"first":false,"essential":false,"duty":null},{"key":"validation-document:comprendre:comprendre-rse","slug":"comprendre-rse","first":true,"essential":true,"duty":null},{"key":"validation-document:comprendre:Synthèse du diagnostic","slug":null,"first":false,"essential":false,"duty":null}]}'::jsonb),
  ('ecouter', 1, 1, 2, array[2,0,1]::smallint[], '{"pillar":false,"tasks":["ecouter-1","ecouter-2","ecouter-3"],"docs":[{"key":"validation-document:ecouter:parties-prenantes","slug":"parties-prenantes","first":true,"essential":false,"duty":null},{"key":"validation-document:ecouter:catalog-03-006","slug":"catalog-03-006","first":false,"essential":false,"duty":null},{"key":"validation-document:ecouter:catalog-03-007","slug":"catalog-03-007","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('priorites', 1, 1, 3, array[0,1,2]::smallint[], '{"pillar":false,"tasks":["priorites-1","priorites-2","priorites-3"],"docs":[{"key":"validation-document:priorites:/library/generateur/?modele=03","slug":null,"first":true,"essential":true,"duty":null}]}'::jsonb),
  ('cap', 1, 1, 4, array[1,2,0]::smallint[], '{"pillar":false,"tasks":["cap-1","cap-2","cap-3"],"docs":[{"key":"validation-document:cap:catalog-02-016","slug":"catalog-02-016","first":true,"essential":true,"duty":null}]}'::jsonb),
  ('plan', 1, 1, 5, array[2,0,1]::smallint[], '{"pillar":false,"tasks":["plan-1","plan-2","plan-3"],"docs":[{"key":"validation-document:plan:/library/generateur/?modele=04","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:plan:catalog-02-017","slug":"catalog-02-017","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('pilotage', 1, 2, 1, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["pilotage-1","pilotage-2","pilotage-3"],"docs":[{"key":"validation-document:pilotage:catalog-02-007","slug":"catalog-02-007","first":true,"essential":true,"duty":null},{"key":"validation-document:pilotage:catalog-02-013","slug":"catalog-02-013","first":false,"essential":false,"duty":null},{"key":"validation-document:pilotage:gouvernance-rse","slug":"gouvernance-rse","first":false,"essential":false,"duty":null},{"key":"validation-document:pilotage:catalog-02-012","slug":"catalog-02-012","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('engagements', 1, 2, 2, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["engagements-1","engagements-2","engagements-3"],"docs":[{"key":"validation-document:engagements:/library/generateur/?modele=07","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:engagements:catalog-02-002","slug":"catalog-02-002","first":false,"essential":false,"duty":null},{"key":"validation-document:engagements:entreprise-mission","slug":"entreprise-mission","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('equipe', 1, 2, 3, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["equipe-1","equipe-2","equipe-3"],"docs":[{"key":"validation-document:equipe:catalog-02-021","slug":"catalog-02-021","first":true,"essential":true,"duty":null},{"key":"validation-document:equipe:engager-collaborateurs","slug":"engager-collaborateurs","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('ethique', 1, 2, 4, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["ethique-1","ethique-2","ethique-3"],"docs":[{"key":"validation-document:ethique:/library/generateur/?modele=08","slug":null,"first":true,"essential":false,"duty":null},{"key":"validation-document:ethique:catalog-04-005","slug":"catalog-04-005","first":false,"essential":false,"duty":null},{"key":"validation-document:ethique:catalog-04-007","slug":"catalog-04-007","first":false,"essential":false,"duty":null},{"key":"validation-document:ethique:catalog-04-015","slug":"catalog-04-015","first":false,"essential":false,"duty":50}]}'::jsonb),
  ('obligations', 1, 2, 5, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["obligations-1","obligations-2","obligations-3"],"docs":[{"key":"validation-document:obligations:/library/generateur/?modele=09","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:obligations:cadre-rse","slug":"cadre-rse","first":false,"essential":false,"duty":null},{"key":"validation-document:obligations:Calendrier des obligations","slug":null,"first":false,"essential":false,"duty":null}]}'::jsonb),
  ('revue', 1, 2, 6, array[2,1,0]::smallint[], '{"pillar":true,"tasks":["revue-1","revue-2","revue-3"],"docs":[{"key":"validation-document:revue:catalog-02-018","slug":"catalog-02-018","first":true,"essential":false,"duty":null},{"key":"validation-document:revue:catalog-02-015","slug":"catalog-02-015","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('impacts', 1, 3, 1, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["impacts-1","impacts-2","impacts-3"],"docs":[{"key":"validation-document:impacts:/library/generateur/?modele=10","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:impacts:catalog-08-001","slug":"catalog-08-001","first":false,"essential":false,"duty":null},{"key":"validation-document:impacts:catalog-08-005","slug":"catalog-08-005","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('energie', 1, 3, 2, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["energie-1","energie-2","energie-3"],"docs":[{"key":"validation-document:energie:/library/generateur/?modele=11","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:energie:catalog-08-021","slug":"catalog-08-021","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('carbone', 1, 3, 3, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["carbone-1","carbone-2","carbone-3"],"docs":[{"key":"validation-document:carbone:carbone","slug":"carbone","first":true,"essential":false,"duty":null},{"key":"validation-document:carbone:catalog-08-010","slug":"catalog-08-010","first":false,"essential":false,"duty":501},{"key":"validation-document:carbone:catalog-08-017","slug":"catalog-08-017","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('climat', 1, 3, 4, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["climat-1","climat-2","climat-3"],"docs":[{"key":"validation-document:climat:catalog-08-029","slug":"catalog-08-029","first":true,"essential":false,"duty":1}]}'::jsonb),
  ('deplacements', 1, 3, 5, array[1,2,0]::smallint[], '{"pillar":true,"tasks":["deplacements-1","deplacements-2","deplacements-3"],"docs":[{"key":"validation-document:deplacements:logistique-responsable","slug":"logistique-responsable","first":true,"essential":false,"duty":null},{"key":"validation-document:deplacements:catalog-08-025","slug":"catalog-08-025","first":false,"essential":false,"duty":null},{"key":"validation-document:deplacements:catalog-08-024","slug":"catalog-08-024","first":false,"essential":false,"duty":50}]}'::jsonb),
  ('dechets', 1, 3, 6, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["dechets-1","dechets-2","dechets-3"],"docs":[{"key":"validation-document:dechets:economie-circulaire","slug":"economie-circulaire","first":true,"essential":false,"duty":null},{"key":"validation-document:dechets:catalog-09-008","slug":"catalog-09-008","first":false,"essential":false,"duty":null},{"key":"validation-document:dechets:catalog-09-011","slug":"catalog-09-011","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('eau', 1, 3, 7, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["eau-1","eau-2","eau-3"],"docs":[{"key":"validation-document:eau:catalog-09-002","slug":"catalog-09-002","first":true,"essential":false,"duty":null},{"key":"validation-document:eau:catalog-09-024","slug":"catalog-09-024","first":false,"essential":false,"duty":null},{"key":"validation-document:eau:catalog-09-030","slug":"catalog-09-030","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('securite', 1, 4, 1, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["securite-1","securite-2","securite-3"],"docs":[{"key":"validation-document:securite:/library/generateur/?modele=12","slug":null,"first":true,"essential":false,"duty":1},{"key":"validation-document:securite:catalog-07-003","slug":"catalog-07-003","first":false,"essential":false,"duty":1},{"key":"validation-document:securite:catalog-07-007","slug":"catalog-07-007","first":false,"essential":false,"duty":null},{"key":"validation-document:securite:catalog-07-008","slug":"catalog-07-008","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('qvct', 1, 4, 2, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["qvct-1","qvct-2","qvct-3"],"docs":[{"key":"validation-document:qvct:catalog-07-021","slug":"catalog-07-021","first":true,"essential":false,"duty":null},{"key":"validation-document:qvct:catalog-07-020","slug":"catalog-07-020","first":false,"essential":false,"duty":null},{"key":"validation-document:qvct:catalog-06-009","slug":"catalog-06-009","first":false,"essential":false,"duty":50}]}'::jsonb),
  ('egalite', 1, 4, 3, array[2,1,0]::smallint[], '{"pillar":true,"tasks":["egalite-1","egalite-2","egalite-3"],"docs":[{"key":"validation-document:egalite:catalog-06-022","slug":"catalog-06-022","first":true,"essential":false,"duty":null},{"key":"validation-document:egalite:catalog-06-021","slug":"catalog-06-021","first":false,"essential":false,"duty":50},{"key":"validation-document:egalite:catalog-06-027","slug":"catalog-06-027","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('respect', 1, 4, 4, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["respect-1","respect-2","respect-3"],"docs":[{"key":"validation-document:respect:catalog-06-023","slug":"catalog-06-023","first":true,"essential":true,"duty":null},{"key":"validation-document:respect:catalog-06-024","slug":"catalog-06-024","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('competences', 1, 4, 5, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["competences-1","competences-2","competences-3"],"docs":[{"key":"validation-document:competences:catalog-06-034","slug":"catalog-06-034","first":true,"essential":false,"duty":1},{"key":"validation-document:competences:catalog-06-032","slug":"catalog-06-032","first":false,"essential":false,"duty":null},{"key":"validation-document:competences:catalog-06-031","slug":"catalog-06-031","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('accueil', 1, 4, 6, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["accueil-1","accueil-2","accueil-3"],"docs":[{"key":"validation-document:accueil:/library/generateur/?modele=13","slug":null,"first":false,"essential":false,"duty":null},{"key":"validation-document:accueil:catalog-06-002","slug":"catalog-06-002","first":false,"essential":false,"duty":null},{"key":"validation-document:accueil:catalog-06-012","slug":"catalog-06-012","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('fournisseurs', 1, 5, 1, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["fournisseurs-1","fournisseurs-2","fournisseurs-3"],"docs":[{"key":"validation-document:fournisseurs:vigilance-fournisseurs","slug":"vigilance-fournisseurs","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('regles-achat', 1, 5, 2, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["regles-achat-1","regles-achat-2","regles-achat-3"],"docs":[{"key":"validation-document:regles-achat:/library/generateur/?modele=14","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:regles-achat:catalog-05-011","slug":"catalog-05-011","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('criteres-achat', 1, 5, 3, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["criteres-achat-1","criteres-achat-2","criteres-achat-3"],"docs":[{"key":"validation-document:criteres-achat:catalog-05-017","slug":"catalog-05-017","first":true,"essential":false,"duty":null},{"key":"validation-document:criteres-achat:catalog-05-018","slug":"catalog-05-018","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('attentes', 1, 5, 4, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["attentes-1","attentes-2","attentes-3"],"docs":[{"key":"validation-document:attentes:/library/generateur/?modele=15","slug":null,"first":true,"essential":false,"duty":null},{"key":"validation-document:attentes:catalog-05-028","slug":"catalog-05-028","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('evaluer', 1, 5, 5, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["evaluer-1","evaluer-2","evaluer-3"],"docs":[{"key":"validation-document:evaluer:catalog-05-016","slug":"catalog-05-016","first":true,"essential":false,"duty":null},{"key":"validation-document:evaluer:catalog-05-019","slug":"catalog-05-019","first":false,"essential":false,"duty":null},{"key":"validation-document:evaluer:catalog-05-027","slug":"catalog-05-027","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('paiement', 1, 5, 6, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["paiement-1","paiement-2","paiement-3"],"docs":[{"key":"validation-document:paiement:catalog-05-003","slug":"catalog-05-003","first":false,"essential":false,"duty":null},{"key":"validation-document:paiement:catalog-05-036","slug":"catalog-05-036","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('territoire', 1, 6, 1, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["territoire-1","territoire-2","territoire-3"],"docs":[{"key":"validation-document:territoire:catalog-10-014","slug":"catalog-10-014","first":false,"essential":false,"duty":null},{"key":"validation-document:territoire:Carte des acteurs locaux","slug":null,"first":true,"essential":false,"duty":null}]}'::jsonb),
  ('local', 1, 6, 2, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["local-1","local-2","local-3"],"docs":[{"key":"validation-document:local:catalog-10-019","slug":"catalog-10-019","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('insertion', 1, 6, 3, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["insertion-1","insertion-2","insertion-3"],"docs":[{"key":"validation-document:insertion:Fiche partenariat insertion","slug":null,"first":true,"essential":false,"duty":null}]}'::jsonb),
  ('partenariats', 1, 6, 4, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["partenariats-1","partenariats-2","partenariats-3"],"docs":[{"key":"validation-document:partenariats:catalog-10-018","slug":"catalog-10-018","first":true,"essential":false,"duty":null},{"key":"validation-document:partenariats:Convention de partenariat","slug":null,"first":false,"essential":false,"duty":null}]}'::jsonb),
  ('mecenat', 1, 6, 5, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["mecenat-1","mecenat-2","mecenat-3"],"docs":[{"key":"validation-document:mecenat:catalog-10-015","slug":"catalog-10-015","first":true,"essential":false,"duty":null},{"key":"validation-document:mecenat:catalog-10-016","slug":"catalog-10-016","first":false,"essential":false,"duty":null},{"key":"validation-document:mecenat:catalog-10-017","slug":"catalog-10-017","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('contribution', 1, 6, 6, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["contribution-1","contribution-2","contribution-3"],"docs":[{"key":"validation-document:contribution:catalog-10-020","slug":"catalog-10-020","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('questionnaires', 1, 7, 1, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["questionnaires-1","questionnaires-2","questionnaires-3"],"docs":[{"key":"validation-document:questionnaires:csrd","slug":"csrd","first":true,"essential":false,"duty":null},{"key":"validation-document:questionnaires:/library/generateur/?modele=16","slug":null,"first":false,"essential":false,"duty":null},{"key":"validation-document:questionnaires:/library/generateur/?modele=17","slug":null,"first":false,"essential":false,"duty":null},{"key":"validation-document:questionnaires:Sommaire du dossier de preuves","slug":null,"first":false,"essential":false,"duty":null}]}'::jsonb),
  ('communiquer', 1, 7, 2, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["communiquer-1","communiquer-2","communiquer-3"],"docs":[{"key":"validation-document:communiquer:marketing-responsable","slug":"marketing-responsable","first":true,"essential":true,"duty":null},{"key":"validation-document:communiquer:catalog-10-011","slug":"catalog-10-011","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('satisfaction', 1, 7, 3, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["satisfaction-1","satisfaction-2","satisfaction-3"],"docs":[{"key":"validation-document:satisfaction:catalog-10-002","slug":"catalog-10-002","first":false,"essential":false,"duty":null},{"key":"validation-document:satisfaction:catalog-10-003","slug":"catalog-10-003","first":false,"essential":false,"duty":null},{"key":"validation-document:satisfaction:catalog-10-004","slug":"catalog-10-004","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('offre', 1, 7, 4, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["offre-1","offre-2","offre-3"],"docs":[{"key":"validation-document:offre:Fiche d’amélioration d’un produit ou service","slug":null,"first":true,"essential":false,"duty":null},{"key":"validation-document:offre:catalog-09-020","slug":"catalog-09-020","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('accessibilite', 1, 7, 5, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["accessibilite-1","accessibilite-2","accessibilite-3"],"docs":[{"key":"validation-document:accessibilite:catalog-10-013","slug":"catalog-10-013","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('donnees', 1, 7, 6, array[2,0,1]::smallint[], '{"pillar":true,"tasks":["donnees-1","donnees-2","donnees-3"],"docs":[{"key":"validation-document:donnees:catalog-11-004","slug":"catalog-11-004","first":true,"essential":false,"duty":1},{"key":"validation-document:donnees:catalog-11-001","slug":"catalog-11-001","first":false,"essential":false,"duty":null},{"key":"validation-document:donnees:catalog-11-005","slug":"catalog-11-005","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('cyber', 1, 7, 7, array[0,1,2]::smallint[], '{"pillar":true,"tasks":["cyber-1","cyber-2","cyber-3"],"docs":[{"key":"validation-document:cyber:catalog-11-020","slug":"catalog-11-020","first":true,"essential":true,"duty":null},{"key":"validation-document:cyber:catalog-11-009","slug":"catalog-11-009","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('numerique', 1, 7, 8, array[1,0,2]::smallint[], '{"pillar":true,"tasks":["numerique-1","numerique-2","numerique-3"],"docs":[{"key":"validation-document:numerique:catalog-11-012","slug":"catalog-11-012","first":false,"essential":false,"duty":null},{"key":"validation-document:numerique:catalog-11-014","slug":"catalog-11-014","first":false,"essential":false,"duty":null},{"key":"validation-document:numerique:catalog-11-015","slug":"catalog-11-015","first":true,"essential":false,"duty":null}]}'::jsonb),
  ('prouver', 1, 8, 1, array[2,0,1]::smallint[], '{"pillar":false,"tasks":["prouver-1","prouver-2","prouver-3"],"docs":[{"key":"validation-document:prouver:/library/generateur/?modele=06","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:prouver:catalog-12-029","slug":"catalog-12-029","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('mesurer', 1, 8, 2, array[0,1,2]::smallint[], '{"pillar":false,"tasks":["mesurer-1","mesurer-2","mesurer-3"],"docs":[{"key":"validation-document:mesurer:/library/generateur/?modele=05","slug":null,"first":true,"essential":true,"duty":null},{"key":"validation-document:mesurer:catalog-12-002","slug":"catalog-12-002","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('valoriser', 1, 8, 3, array[1,0,2]::smallint[], '{"pillar":false,"tasks":["valoriser-1","valoriser-2","valoriser-3"],"docs":[{"key":"validation-document:valoriser:reporting-rse","slug":"reporting-rse","first":true,"essential":true,"duty":null},{"key":"validation-document:valoriser:catalog-12-005","slug":"catalog-12-005","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('reconnaissance', 1, 8, 4, array[2,0,1]::smallint[], '{"pillar":false,"tasks":["reconnaissance-1","reconnaissance-2","reconnaissance-3"],"docs":[{"key":"validation-document:reconnaissance:vsme","slug":"vsme","first":true,"essential":false,"duty":null},{"key":"validation-document:reconnaissance:/library/generateur/?modele=18","slug":null,"first":false,"essential":false,"duty":null},{"key":"validation-document:reconnaissance:catalog-12-016","slug":"catalog-12-016","first":false,"essential":false,"duty":null}]}'::jsonb),
  ('suite', 1, 8, 5, array[0,1,2]::smallint[], '{"pillar":false,"tasks":["suite-1","suite-2","suite-3"],"docs":[{"key":"validation-document:suite:catalog-12-028","slug":"catalog-12-028","first":true,"essential":false,"duty":null}]}'::jsonb)
on conflict (theme_id, version) do update
set step_id = excluded.step_id, rank = excluded.rank, answers = excluded.answers, requirements = excluded.requirements;

create table if not exists fabrique_impact.program_quiz_passes (
  company_id uuid not null references fabrique_impact.companies(id) on delete cascade,
  theme_id text not null,
  version integer not null,
  passed_at timestamptz not null default now(),
  primary key (company_id, theme_id, version),
  foreign key (theme_id, version) references fabrique_impact_private.program_quiz_catalog(theme_id, version)
);

alter table fabrique_impact.program_quiz_passes enable row level security;
revoke all on fabrique_impact.program_quiz_passes from public, anon, authenticated;
grant select on fabrique_impact.program_quiz_passes to authenticated;
drop policy if exists company_read_quiz_passes on fabrique_impact.program_quiz_passes;
create policy company_read_quiz_passes on fabrique_impact.program_quiz_passes for select to authenticated
using (fabrique_impact_private.has_company_access(company_id));

create or replace function fabrique_impact_private.quiz_document_ready(p_company uuid, progress jsonb, document jsonb)
returns boolean language sql stable set search_path = ''
as $function$
  select coalesce(progress ->> (document->>'key'), '') <> ''
    or exists (
      select 1 from fabrique_impact.proofs p where p.company_id = p_company
        and p.journey_document_key = document->>'key' and p.storage_path is not null and p.validated_at is not null
    ) or exists (
      select 1 from fabrique_impact.template_workspaces w where w.company_id = p_company
        and w.resource_slug = document->>'slug' and w.status = 'completed'
    );
$function$;

create or replace function fabrique_impact_private.quiz_document_required(document jsonb, employees integer)
returns boolean language sql immutable set search_path = ''
as $function$
  select (document->>'essential')::boolean or
    (employees is distinct from 0 and coalesce((document->>'duty')::integer <= greatest(coalesce(employees, 1), 1), false));
$function$;

create or replace function fabrique_impact.submit_program_quiz(p_company uuid, p_theme text, p_version integer, p_answers integer[])
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  quiz fabrique_impact_private.program_quiz_catalog%rowtype;
  progress jsonb;
  employee_count integer;
  note record;
  cadrage_ready boolean := false;
  skipped boolean := false;
  marks boolean[];
  score integer;
  passed_at_value timestamptz;
begin
  if (select auth.uid()) is null or not fabrique_impact_private.has_company_access(p_company) then
    raise exception 'Cette démarche n’est pas accessible.' using errcode = '42501';
  end if;

  select * into quiz from fabrique_impact_private.program_quiz_catalog where theme_id = p_theme and version = p_version;
  if not found or p_version <> 1 then raise exception 'Rechargez le questionnaire avant de continuer.'; end if;
  if p_answers is null or cardinality(p_answers) <> cardinality(quiz.answers) or array_ndims(p_answers) <> 1
    or exists(select 1 from unnest(p_answers) answer where answer is null or answer not between 0 and 2) then
    raise exception 'Répondez à toutes les questions.' using errcode = '22023';
  end if;

  select w.values into progress from fabrique_impact.template_workspaces w
    where w.company_id = p_company and w.resource_slug = 'ma-demarche';
  progress := coalesce(progress, '{}'::jsonb);
  if exists(select 1 from generate_series(1,quiz.step_id-1) prior
    where coalesce(progress->>('etape-'||prior||'-validee'), '') = '') then
    raise exception 'Validez d’abord l’étape précédente.';
  end if;
  if coalesce(progress->>('etape-'||quiz.step_id||'-validee'), '') = '' and exists (
    select 1 from fabrique_impact_private.program_quiz_catalog earlier where earlier.version = p_version
      and earlier.step_id = quiz.step_id and earlier.rank < quiz.rank
      and not exists(select 1 from fabrique_impact.program_quiz_passes p where p.company_id = p_company
        and p.theme_id = earlier.theme_id and p.version = p_version)
  ) then raise exception 'Réussissez d’abord le QCM de la sous-étape précédente.'; end if;

  select c.employee_count into employee_count from fabrique_impact.companies c where c.id = p_company;
  skipped := coalesce(progress->>(p_theme||'-sans-objet'), '') <> '' and (
    p_theme = 'reconnaissance' or (quiz.step_id = 4 and employee_count = 0)
    or ((quiz.requirements->>'pillar')::boolean and not exists(
      select 1 from jsonb_array_elements(quiz.requirements->'docs') as doc
        where fabrique_impact_private.quiz_document_required(doc, employee_count)
    ))
  );
  if skipped is not true then
    if p_theme = 'comprendre' then
      select w.status, w.values into note from fabrique_impact.template_workspaces w
        where w.company_id = p_company and w.resource_slug = 'comprendre-rse';
      cadrage_ready := coalesce(note.status = 'completed', false)
        or not exists(select 1 from unnest(array['Motivations principales','Périmètre de la démarche','Référent RSE','Temps et moyens disponibles']) field
          where btrim(coalesce(note.values->>field,'')) = '')
        or fabrique_impact_private.quiz_document_ready(p_company, progress,
          '{"key":"validation-document:comprendre:comprendre-rse","slug":"comprendre-rse"}'::jsonb);
    end if;
    if exists(select 1 from jsonb_array_elements_text(quiz.requirements->'tasks') task
      where coalesce(progress->>task,'') = '' and not (cadrage_ready and task in ('comprendre-2','comprendre-3'))) then
      raise exception 'Terminez les tâches de cette sous-étape avant le QCM.';
    end if;
    if exists(select 1 from jsonb_array_elements(quiz.requirements->'docs') doc
      where ((doc->>'first')::boolean or fabrique_impact_private.quiz_document_required(doc, employee_count))
        and not fabrique_impact_private.quiz_document_ready(p_company, progress, doc)) then
      raise exception 'Validez les documents attendus avant le QCM.';
    end if;
  end if;

  select array_agg(actual = expected order by ordinality), count(*) filter (where actual = expected)::integer
    into marks, score from unnest(p_answers, quiz.answers) with ordinality as mark(actual, expected, ordinality);
  if score = cardinality(quiz.answers) then
    insert into fabrique_impact.program_quiz_passes (company_id, theme_id, version)
      values (p_company, p_theme, p_version) on conflict do nothing;
  end if;
  select passed_at into passed_at_value from fabrique_impact.program_quiz_passes
    where company_id = p_company and theme_id = p_theme and version = p_version;
  return jsonb_build_object('score', score, 'correct', marks, 'passedAt', passed_at_value);
end;
$function$;

create or replace function fabrique_impact_private.require_quizzes_for_program_step()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare
  step_number integer;
  step_key text;
  previous jsonb := '{}'::jsonb;
begin
  if new.resource_slug <> 'ma-demarche' then return new; end if;
  if tg_op = 'UPDATE' then previous := coalesce(old.values, '{}'::jsonb); end if;
  for step_number in 1..8 loop
    step_key := 'etape-' || step_number || '-validee';
    if coalesce(new.values->>step_key, '') <> '' and coalesce(previous->>step_key, '') = ''
      and exists (select 1 from fabrique_impact_private.program_quiz_catalog q
        where q.version = 1 and q.step_id = step_number and not exists (
          select 1 from fabrique_impact.program_quiz_passes p where p.company_id = new.company_id
            and p.version = q.version and p.theme_id = q.theme_id
        )) then
      raise exception 'Réussissez tous les QCM de cette étape avant de la valider.';
    end if;
  end loop;
  return new;
end;
$function$;

revoke all on function fabrique_impact_private.quiz_document_ready(uuid, jsonb, jsonb) from public, anon, authenticated;
revoke all on function fabrique_impact_private.quiz_document_required(jsonb, integer) from public, anon, authenticated;
revoke all on function fabrique_impact_private.require_quizzes_for_program_step() from public, anon, authenticated;
revoke all on function fabrique_impact.submit_program_quiz(uuid, text, integer, integer[]) from public, anon;
grant execute on function fabrique_impact.submit_program_quiz(uuid, text, integer, integer[]) to authenticated;

drop trigger if exists require_quizzes_for_program_step on fabrique_impact.template_workspaces;
create trigger require_quizzes_for_program_step before insert or update of values on fabrique_impact.template_workspaces
for each row execute function fabrique_impact_private.require_quizzes_for_program_step();

notify pgrst, 'reload schema';
commit;
