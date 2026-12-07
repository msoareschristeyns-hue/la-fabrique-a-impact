-- New installation for La Fabrique à Impact on the shared MSDG instance.
-- The old Cloud migrations assume tables already exist in public.
begin;

create schema fabrique_impact;
create schema fabrique_impact_private;
revoke all on schema fabrique_impact, fabrique_impact_private from public;
grant usage on schema fabrique_impact to anon, authenticated, service_role;
grant usage on schema fabrique_impact_private to authenticated;

create table fabrique_impact.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 200),
  sector text,
  size_band text,
  logo_url text,
  brand_primary text,
  brand_secondary text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table fabrique_impact.company_members (
  company_id uuid references fabrique_impact.companies on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  primary key (company_id, user_id)
);
create index company_members_user_idx on fabrique_impact.company_members (user_id);

create table fabrique_impact.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table fabrique_impact.diagnostics (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  score numeric not null,
  sector text,
  size_band text,
  maturity text,
  pillar_scores jsonb not null default '{}',
  priority_scores jsonb not null default '{}',
  ranking_version text,
  created_at timestamptz not null default now(),
  unique (company_id, id)
);
create index diagnostics_latest_idx on fabrique_impact.diagnostics (company_id, created_at desc);

create table fabrique_impact.diagnostic_answers (
  diagnostic_id uuid references fabrique_impact.diagnostics on delete cascade,
  question_key text,
  pillar text not null,
  answer integer not null,
  primary key (diagnostic_id, question_key)
);

create table fabrique_impact.priorities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  diagnostic_id uuid not null,
  pillar text not null,
  rank integer not null,
  score numeric not null,
  title text not null,
  rationale text,
  unique (diagnostic_id, rank),
  unique (company_id, id),
  foreign key (company_id, diagnostic_id)
    references fabrique_impact.diagnostics (company_id, id) on delete cascade
);

create table fabrique_impact.actions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  priority_id uuid,
  title text not null,
  description text,
  pillar text,
  phase integer not null default 0,
  owner_name text,
  due_date date,
  expected_proof text,
  impact text,
  status text not null default 'todo',
  created_by uuid references auth.users(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, id),
  foreign key (company_id, priority_id)
    references fabrique_impact.priorities (company_id, id) on delete set null (priority_id)
);
create index actions_priority_idx on fabrique_impact.actions (priority_id);

create table fabrique_impact.proofs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  action_id uuid,
  title text not null,
  proof_type text not null,
  pillar text,
  note text,
  storage_path text check (split_part(storage_path, '/', 1) = company_id::text),
  file_name text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (company_id, action_id)
    references fabrique_impact.actions (company_id, id) on delete set null (action_id)
);
create index proofs_company_idx on fabrique_impact.proofs (company_id, created_at desc);
create index proofs_action_idx on fabrique_impact.proofs (action_id);

create table fabrique_impact.progress_snapshots (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  diagnostic_id uuid not null,
  score numeric not null,
  pillar_scores jsonb not null default '{}',
  actions_count integer not null default 0,
  proofs_count integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (company_id, diagnostic_id)
    references fabrique_impact.diagnostics (company_id, id) on delete cascade
);
create index progress_snapshots_company_idx
  on fabrique_impact.progress_snapshots (company_id, diagnostic_id, created_at desc);

create table fabrique_impact.template_workspaces (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references fabrique_impact.companies on delete cascade,
  resource_slug text not null,
  template_title text not null,
  "values" jsonb not null default '{}',
  status text not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, resource_slug)
);

create table fabrique_impact.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  resource_type text not null,
  theme text,
  duration_minutes integer,
  url text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  journey_step integer not null default 1,
  journey_block text not null default 'comprendre',
  is_required boolean not null default false,
  access_level text not null default 'free',
  updated_at timestamptz not null default now()
);

create table fabrique_impact.learning_progress (
  company_id uuid references fabrique_impact.companies on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  resource_id uuid references fabrique_impact.learning_resources on delete cascade,
  status text not null,
  progress_percent integer not null check (progress_percent between 0 and 100),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (company_id, user_id, resource_id)
);

create table fabrique_impact.platform_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  document_type text not null,
  pillar text,
  url text,
  storage_path text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create function fabrique_impact_private.has_company_access(target uuid, managers_only boolean default false)
returns boolean language sql stable set search_path = ''
as $$
  select exists (
    select 1 from fabrique_impact.company_members
    where company_id = target and user_id = (select auth.uid())
      and (not managers_only or role in ('owner', 'admin'))
  )
$$;

create function fabrique_impact_private.can_use_company_folder(path text, managers_only boolean default false)
returns boolean language sql stable set search_path = ''
as $$
  select exists (
    select 1 from fabrique_impact.company_members
    where company_id::text = pg_catalog.split_part(path, '/', 1)
      and user_id = (select auth.uid())
      and (not managers_only or role in ('owner', 'admin'))
  )
$$;

create function fabrique_impact_private.is_platform_admin()
returns boolean language sql stable set search_path = ''
as $$
  select exists (select 1 from fabrique_impact.platform_admins where user_id = (select auth.uid()))
$$;

create function fabrique_impact_private.provision_current_company()
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  company uuid;
  company_name text;
begin
  if current_user_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('fabrique:' || current_user_id, 0));
  select company_id into company from fabrique_impact.company_members
    where user_id = current_user_id order by company_id limit 1;
  if company is not null then
    return company;
  end if;
  select pg_catalog.btrim(raw_user_meta_data ->> 'fabrique_company_name') into company_name
    from auth.users where id = current_user_id and email_confirmed_at is not null;
  if company_name is null or length(company_name) not between 1 and 200 then
    raise exception 'company name missing';
  end if;
  insert into fabrique_impact.companies (name, created_by)
    values (company_name, current_user_id) returning id into company;
  insert into fabrique_impact.company_members (company_id, user_id, role)
    values (company, current_user_id, 'owner');
  return company;
end
$$;

create function fabrique_impact.ensure_my_company_membership()
returns uuid language sql set search_path = ''
as $$ select fabrique_impact_private.provision_current_company() $$;

revoke all on all functions in schema fabrique_impact, fabrique_impact_private from public, anon, authenticated;
grant execute on all functions in schema fabrique_impact_private to authenticated;
grant execute on function fabrique_impact.ensure_my_company_membership() to authenticated;

revoke all on all tables in schema fabrique_impact from public, anon, authenticated;
grant select on all tables in schema fabrique_impact to authenticated;
grant all on all tables in schema fabrique_impact to service_role;
grant update (name, sector, size_band, logo_url, brand_primary, brand_secondary, updated_at)
  on fabrique_impact.companies to authenticated;
grant insert, delete on fabrique_impact.diagnostics, fabrique_impact.diagnostic_answers,
  fabrique_impact.priorities, fabrique_impact.proofs to authenticated;
grant insert on fabrique_impact.progress_snapshots to authenticated;
grant insert, update, delete on fabrique_impact.actions, fabrique_impact.learning_resources,
  fabrique_impact.platform_documents to authenticated;
grant insert, update on fabrique_impact.template_workspaces, fabrique_impact.learning_progress to authenticated;

alter table fabrique_impact.companies enable row level security;
alter table fabrique_impact.company_members enable row level security;
alter table fabrique_impact.platform_admins enable row level security;
alter table fabrique_impact.diagnostic_answers enable row level security;
alter table fabrique_impact.learning_progress enable row level security;
alter table fabrique_impact.learning_resources enable row level security;
alter table fabrique_impact.platform_documents enable row level security;

create policy own_membership on fabrique_impact.company_members
  for select to authenticated using (user_id = (select auth.uid()));
create policy own_admin_status on fabrique_impact.platform_admins
  for select to authenticated using (user_id = (select auth.uid()));
create policy company_read on fabrique_impact.companies
  for select to authenticated using (fabrique_impact_private.has_company_access(id));
create policy company_update on fabrique_impact.companies
  for update to authenticated using (fabrique_impact_private.has_company_access(id, true))
  with check (fabrique_impact_private.has_company_access(id, true));

do $$
declare
  relation text;
begin
  foreach relation in array array['diagnostics', 'priorities', 'actions', 'proofs', 'progress_snapshots', 'template_workspaces'] loop
    execute format('alter table fabrique_impact.%I enable row level security', relation);
    execute format('create policy company_access on fabrique_impact.%I for all to authenticated
      using (fabrique_impact_private.has_company_access(company_id))
      with check (fabrique_impact_private.has_company_access(company_id))', relation);
  end loop;
end
$$;

create policy diagnostic_company_access on fabrique_impact.diagnostic_answers
  for all to authenticated
  using (exists (select 1 from fabrique_impact.diagnostics where id = diagnostic_id))
  with check (exists (select 1 from fabrique_impact.diagnostics where id = diagnostic_id));
create policy own_learning_progress on fabrique_impact.learning_progress
  for all to authenticated
  using (user_id = (select auth.uid()) and fabrique_impact_private.has_company_access(company_id))
  with check (user_id = (select auth.uid()) and fabrique_impact_private.has_company_access(company_id));
create policy published_learning on fabrique_impact.learning_resources
  for select to authenticated using (is_published and exists (select 1 from fabrique_impact.company_members));
create policy manage_learning on fabrique_impact.learning_resources
  for all to authenticated using ((select fabrique_impact_private.is_platform_admin()))
  with check ((select fabrique_impact_private.is_platform_admin()));
create policy published_documents on fabrique_impact.platform_documents
  for select to authenticated using (is_published and exists (select 1 from fabrique_impact.company_members));
create policy manage_documents on fabrique_impact.platform_documents
  for all to authenticated using ((select fabrique_impact_private.is_platform_admin()))
  with check ((select fabrique_impact_private.is_platform_admin()));

insert into storage.buckets (id, name, public) values
  ('fabrique-rse-proofs', 'fabrique-rse-proofs', false),
  ('fabrique-company-branding', 'fabrique-company-branding', true),
  ('fabrique-platform-content', 'fabrique-platform-content', false);

create policy fabrique_proofs_read on storage.objects for select to authenticated
  using (bucket_id = 'fabrique-rse-proofs' and fabrique_impact_private.can_use_company_folder(name));
create policy fabrique_proofs_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'fabrique-rse-proofs' and fabrique_impact_private.can_use_company_folder(name));
create policy fabrique_proofs_delete on storage.objects for delete to authenticated
  using (bucket_id = 'fabrique-rse-proofs' and fabrique_impact_private.can_use_company_folder(name));
create policy fabrique_branding_manage on storage.objects for all to authenticated
  using (bucket_id = 'fabrique-company-branding' and fabrique_impact_private.can_use_company_folder(name, true))
  with check (bucket_id = 'fabrique-company-branding' and fabrique_impact_private.can_use_company_folder(name, true));
create policy fabrique_platform_files_manage on storage.objects for all to authenticated
  using (bucket_id = 'fabrique-platform-content' and (select fabrique_impact_private.is_platform_admin()))
  with check (bucket_id = 'fabrique-platform-content' and (select fabrique_impact_private.is_platform_admin()));

commit;
