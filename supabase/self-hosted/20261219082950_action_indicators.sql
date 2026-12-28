-- Additive migration for the self-hosted fabrique_impact schema only.
-- Run on a staging copy after the self-hosted base migration, not the legacy public schema.
begin;

-- Required by the proof FK below. The third key is already globally unique.
alter table fabrique_impact.proofs
  add constraint proofs_company_action_id_key unique (company_id, action_id, id);

create table fabrique_impact.action_indicator_configs (
  company_id uuid not null,
  action_id uuid not null,
  policy_slug text,
  indicator text not null check (char_length(btrim(indicator)) between 1 and 200),
  unit text not null check (char_length(btrim(unit)) between 1 and 40),
  baseline numeric check (baseline not in ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)),
  target numeric not null check (target not in ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)),
  direction text not null check (direction in ('up', 'down')),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (company_id, action_id),
  foreign key (company_id, action_id)
    references fabrique_impact.actions (company_id, id) on delete cascade,
  foreign key (company_id, policy_slug)
    references fabrique_impact.template_workspaces (company_id, resource_slug)
    on delete set null (policy_slug)
);

create index action_indicator_configs_policy_idx
  on fabrique_impact.action_indicator_configs (company_id, policy_slug)
  where policy_slug is not null;

create table fabrique_impact.action_measurements (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  action_id uuid not null,
  value numeric not null check (value not in ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)),
  measured_on date not null check (isfinite(measured_on)),
  note text check (char_length(note) <= 2000),
  proof_id uuid not null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  indicator_snapshot text not null,
  unit_snapshot text not null,
  baseline_snapshot numeric,
  target_snapshot numeric not null,
  direction_snapshot text not null check (direction_snapshot in ('up', 'down')),
  foreign key (company_id, action_id)
    references fabrique_impact.action_indicator_configs (company_id, action_id),
  foreign key (company_id, action_id, proof_id)
    references fabrique_impact.proofs (company_id, action_id, id)
);

create index action_measurements_action_date_idx
  on fabrique_impact.action_measurements (company_id, action_id, measured_on desc, created_at desc);

create index action_measurements_proof_idx
  on fabrique_impact.action_measurements (company_id, action_id, proof_id);

-- Keep historical targets trustworthy without allowing callers to set audit fields.
create function fabrique_impact_private.stamp_action_indicator_config()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    new.created_by := (select auth.uid());
  elsif new.company_id is distinct from old.company_id
      or new.action_id is distinct from old.action_id then
    raise exception 'An indicator cannot be moved to another action' using errcode = '23514';
  end if;
  new.updated_at := pg_catalog.statement_timestamp();
  new.updated_by := (select auth.uid());
  return new;
end
$$;

create function fabrique_impact_private.capture_action_measurement_indicators()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  select cfg.indicator, cfg.unit, cfg.baseline, cfg.target, cfg.direction
    into new.indicator_snapshot, new.unit_snapshot, new.baseline_snapshot,
      new.target_snapshot, new.direction_snapshot
    from fabrique_impact.action_indicator_configs as cfg
    where cfg.company_id = new.company_id and cfg.action_id = new.action_id;
  if not found then
    -- Same error for missing and invisible configurations.
    raise exception 'No indicator configuration for this action' using errcode = '23503';
  end if;
  new.created_by := (select auth.uid());
  return new;
end
$$;

revoke all on function fabrique_impact_private.stamp_action_indicator_config(),
  fabrique_impact_private.capture_action_measurement_indicators()
  from public, anon, authenticated, service_role;

create trigger stamp_action_indicator_config
  before insert or update on fabrique_impact.action_indicator_configs
  for each row execute function fabrique_impact_private.stamp_action_indicator_config();

create trigger capture_action_measurement_indicators
  before insert on fabrique_impact.action_measurements
  for each row execute function fabrique_impact_private.capture_action_measurement_indicators();

alter table fabrique_impact.action_indicator_configs enable row level security;
alter table fabrique_impact.action_measurements enable row level security;

create policy action_indicator_read on fabrique_impact.action_indicator_configs
  for select to authenticated using (fabrique_impact_private.has_company_access(company_id));
create policy action_indicator_insert on fabrique_impact.action_indicator_configs
  for insert to authenticated with check (fabrique_impact_private.has_company_access(company_id));
create policy action_indicator_update on fabrique_impact.action_indicator_configs
  for update to authenticated using (fabrique_impact_private.has_company_access(company_id))
  with check (fabrique_impact_private.has_company_access(company_id));
create policy action_measurement_read on fabrique_impact.action_measurements
  for select to authenticated using (fabrique_impact_private.has_company_access(company_id));
create policy action_measurement_insert on fabrique_impact.action_measurements
  for insert to authenticated with check (fabrique_impact_private.has_company_access(company_id));

revoke all on fabrique_impact.action_indicator_configs, fabrique_impact.action_measurements
  from public, anon, authenticated, service_role;
grant select on fabrique_impact.action_indicator_configs, fabrique_impact.action_measurements
  to authenticated;
grant insert (company_id, action_id, policy_slug, indicator, unit, baseline, target, direction),
  update (company_id, action_id, policy_slug, indicator, unit, baseline, target, direction)
  on fabrique_impact.action_indicator_configs to authenticated;
grant insert (company_id, action_id, value, measured_on, note, proof_id)
  on fabrique_impact.action_measurements to authenticated;

notify pgrst, 'reload schema';
commit;
