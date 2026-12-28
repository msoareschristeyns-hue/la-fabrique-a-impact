/** Run against an isolated embedded PostgreSQL instance; never connects to a server. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const { PGlite } = await import(
  process.env.PGLITE_PACKAGE ? pathToFileURL(process.env.PGLITE_PACKAGE).href : "@electric-sql/pglite"
);
const db = new PGlite();
const migrationDir = new URL("../supabase/self-hosted/", import.meta.url);
const base = "20261207140736_fabrique_impact_self_hosted.sql";
const addition = "20261219082950_action_indicators.sql";

const id = (n) => `8ab0213d-7a8a-4a43-9012-${String(n).padStart(12, "0")}`;
const [uA, uB, uBoth, uOther, cA, cB, aA, aA2, aB, pA, pA2, pB, pLoose] =
  Array.from({ length: 13 }, (_, i) => id(i + 1));
const [config, logs] = ["fabrique_impact.action_indicator_configs", "fabrique_impact.action_measurements"];

async function query(sql, params = []) {
  return (await db.query(sql, params)).rows;
}

async function who(role, user = null) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user ?? ""]);
  if (role) {
    assert(["authenticated", "anon"].includes(role));
    await db.exec(`set role ${role}`);
  }
}

async function denied(code, execute) {
  await assert.rejects(execute, (error) => error.code === code, `expected SQLSTATE ${code}`);
}

async function migrate(path) {
  await db.exec(await readFile(new URL(path, migrationDir), "utf8"));
}

try {
  await db.exec(`
    create role anon noinherit nologin;
    create role authenticated noinherit nologin;
    create role service_role noinherit nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable set search_path = ''
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean not null);
    create table storage.objects (id uuid primary key, bucket_id text, name text);
    alter table storage.objects enable row level security;
  `);
  await migrate(base);
  await query("insert into auth.users (id) values ($1), ($2), ($3), ($4)", [uA, uB, uBoth, uOther]);
  await query("insert into fabrique_impact.companies (id, name) values ($1, 'A'), ($2, 'B')", [cA, cB]);
  await query(`insert into fabrique_impact.company_members values
    ($1, $3, 'member'), ($2, $4, 'owner'), ($1, $5, 'admin'), ($2, $5, 'member')`,
  [cA, cB, uA, uB, uBoth]);
  await query(`insert into fabrique_impact.actions (id, company_id, title) values
    ($1, $4, 'A1'), ($2, $4, 'A2'), ($3, $5, 'B1')`, [aA, aA2, aB, cA, cB]);
  await query(`insert into fabrique_impact.proofs (id, company_id, action_id, title, proof_type)
    values ($1, $5, $7, 'A1', 'document'), ($2, $5, $8, 'A2', 'file'),
      ($3, $6, $9, 'B1', 'document'), ($4, $5, null, 'A libre', 'document')`,
  [pA, pA2, pB, pLoose, cA, cB, aA, aA2, aB]);
  await query(`insert into fabrique_impact.template_workspaces (company_id, resource_slug, template_title)
    values ($1, 'politique-rse', 'A'), ($2, 'exclusif-b', 'B')`, [cA, cB]);

  await who("authenticated", uA);
  assert.equal((await query("select id from fabrique_impact.actions")).length, 2);
  assert.equal((await query("select id from fabrique_impact.proofs")).length, 3);

  await who(null);
  await migrate(addition);
  await who("authenticated", uA);
  assert.equal((await query("select id from fabrique_impact.actions")).length, 2);
  assert.equal((await query("select id from fabrique_impact.proofs")).length, 3);
  assert.equal((await query(`select * from ${config}`)).length, 0);

  const upsert = `insert into ${config} (company_id, action_id, policy_slug, indicator, unit, baseline, target, direction)
    values ($1,$2,$3,$4,$5,$6,$7,$8)
    on conflict (company_id,action_id) do update set company_id=excluded.company_id, action_id=excluded.action_id,
      policy_slug=excluded.policy_slug, indicator=excluded.indicator, unit=excluded.unit,
      baseline=excluded.baseline, target=excluded.target, direction=excluded.direction returning *`;
  const measure = `insert into ${logs} (company_id, action_id, value, measured_on, proof_id, note)
    values ($1,$2,$3,$4,$5,$6) returning *`;
  const measured = [cA, aA, 42, "2026-12-19", pA, "Premier relevé"];
  await denied("23503", () => query(measure, measured));

  const configInput = [cA, aA, "politique-rse", "Déchets évités", "kg", 20, 50, "up"];
  const [initial] = await query(upsert, configInput);
  assert.equal(initial.created_by, uA);
  assert.equal(initial.updated_by, uA);
  assert.equal(initial.policy_slug, "politique-rse");
  await denied("42501", () => query(`update ${config} set created_by = $1`, [uBoth]));
  await denied("23514", () => query(upsert, [...configInput.slice(0, 7), "sideways"]));
  await denied("23514", () => query(upsert, [...configInput.slice(0, 6), "NaN", "up"]));
  await denied("23503", () => query(upsert, [cA, aB, ...configInput.slice(2)]));
  await denied("23503", () => query(upsert, [cA, aA, "exclusif-b", ...configInput.slice(3)]));

  const [first] = await query(measure, measured);
  assert.equal(first.created_by, uA);
  assert.equal(first.indicator_snapshot, "Déchets évités");
  assert.equal(first.unit_snapshot, "kg");
  assert.equal(first.direction_snapshot, "up");
  assert.equal(Number(first.baseline_snapshot), 20);
  assert.equal(Number(first.target_snapshot), 50);
  await denied("23503", () => query(measure, [...measured.slice(0, 4), pA2, "wrong action"]));
  await denied("23503", () => query(measure, [...measured.slice(0, 4), pB, "wrong tenant"]));
  await denied("23503", () => query(measure, [...measured.slice(0, 4), pLoose, "proof not linked"]));
  await denied("23514", () => query(measure, [cA, aA, "Infinity", measured[3], pA, null]));
  await denied("42501", () => query(`insert into ${logs}
    (company_id,action_id,value,measured_on,proof_id,target_snapshot)
    values ($1,$2,42,'2026-12-19',$3,0)`, [cA, aA, pA]));
  await denied("42501", () => query(`update ${logs} set note='edited'`));
  await denied("42501", () => query(`delete from ${logs}`));
  await denied("42501", () => query(`delete from ${config}`));
  await denied("23503", () => query("delete from fabrique_impact.proofs where id=$1", [pA]));
  await denied("23503", () => query("delete from fabrique_impact.actions where id=$1", [aA]));
  assert.equal((await query("delete from fabrique_impact.proofs where id=$1 returning id", [pLoose])).length, 1);

  await who("authenticated", uBoth);
  const updatedInput = [cA, aA, null, "Déchets résiduels", "tonnes", null, 0.1, "down"];
  const [updated] = await query(upsert, updatedInput);
  assert.equal(updated.created_by, uA);
  assert.equal(updated.updated_by, uBoth);
  assert.equal((await query(`select * from ${config} where company_id=$1`, [cA]))[0].policy_slug, null);
  const [second] = await query(measure, [cA, aA, 0.09, "2026-12-20", pA, null]);
  assert.equal(second.created_by, uBoth);
  assert.equal(second.direction_snapshot, "down");
  assert.equal(Number(second.target_snapshot), 0.1);
  assert.equal(second.baseline_snapshot, null);
  assert.equal(Number((await query(`select target_snapshot from ${logs} where id=$1`, [first.id]))[0].target_snapshot), 50);
  // A member of both companies still cannot move an existing config or mix tenant references.
  await denied("23514", () => query(`update ${config} set company_id=$1, action_id=$2`, [cB, aB]));
  await denied("23503", () => query(measure, [...measured.slice(0, 4), pB, "member of both"]));
  await denied("23503", () => query(upsert, [cA, aA, "exclusif-b", ...configInput.slice(3)]));

  await query(upsert, [cB, aB, "exclusif-b", "Usage", "L", null, 5, "down"]);
  await query(measure, [cB, aB, 4, "2026-12-19", pB, null]);
  await query(upsert, [cA, aA2, null, "A supprimer", "kg", null, 8, "down"]);
  assert.equal((await query("delete from fabrique_impact.actions where id=$1 returning id", [aA2])).length, 1);
  assert.equal((await query(`select * from ${config} where action_id=$1`, [aA2])).length, 0);

  await who("authenticated", uB);
  assert.deepEqual((await query(`select distinct company_id from ${logs}`)).map((r) => r.company_id), [cB]);
  assert.deepEqual((await query(`select distinct company_id from ${config}`)).map((r) => r.company_id), [cB]);
  await denied("42501", () => query(upsert, configInput));
  await denied("23503", () => query(measure, measured));
  assert.equal((await query(`update ${config} set target=9 where company_id=$1 returning *`, [cA])).length, 0);

  await who("authenticated", uOther);
  assert.equal((await query(`select * from ${logs}`)).length, 0);
  assert.equal((await query(`select * from ${config}`)).length, 0);
  await who("anon");
  await denied("42501", () => query(`select * from ${config}`));
  await denied("42501", () => query(measure, measured));

  const v = (await query("select current_setting('server_version') as version"))[0].version;
  console.log(`OK PostgreSQL ${v} / PGlite: legacy actions, grants, tenants, policy linkage, evidence linkage, historical snapshots, append-only`);
} finally {
  await db.close();
}
