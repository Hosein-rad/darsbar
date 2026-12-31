import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { cpSync, mkdtempSync, appendFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { disposableGuard } from "../src/db/disposable.mjs";
import { reviewedFiles } from "../scripts/reviewed-migrations.mjs";
import {
  developmentConnection,
  runDevelopment,
} from "../scripts/development-migration.mjs";

function checkArtifacts() {
  const dir = mkdtempSync(join(tmpdir(), "review-64-"));
  const folder = pathToFileURL(dir + "/");
  try {
    cpSync("drizzle", dir, { recursive: true });
    reviewedFiles(folder);
    for (const name of [
      "0002_teacher_class_grants.sql",
      "0003_unknown.sql",
      "meta/_journal.json",
    ]) {
      const path = join(dir, name);
      appendFileSync(path, " ");
      assert.throws(() => reviewedFiles(folder));
      if (name === "0003_unknown.sql") rmSync(path);
      else cpSync(join("drizzle", name), path);
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
}

// Only called with the harness-owned reference container. Its endpoint and
// runtime login match the test URLs but it lacks the disposable marker.
export async function verifyDevelopment(root, connect, url) {
  checkArtifacts();
  const owner = await connect("pilot_owner");
  const peer = await connect("pilot_owner");
  const runtime = await connect("runtime_test");
  const config = { DEVELOPMENT_MIGRATION_URL: url("pilot_owner") };
  assert(developmentConnection(config) === config.DEVELOPMENT_MIGRATION_URL);
  for (const rejected of [
    {},
    { DATABASE_URL: url("runtime_test") },
    { ...config, DATABASE_URL: url("runtime_test") },
    { ...config, NODE_ENV: "production" },
    { ...config, PGOPTIONS: "-c role=pilot_owner" },
    { DEVELOPMENT_MIGRATION_URL: url("runtime_test") },
    { DEVELOPMENT_MIGRATION_URL: url("pilot_owner") + "?target=development" },
  ]) {
    assert.throws(() => developmentConnection(rejected));
  }
  for (const role of ["runtime_test", "fixture", "migrator"]) {
    const target = url(role);
    assert.throws(() => disposableGuard(target, undefined, role));
    const wrong = "darsbar_disposable_" + randomBytes(20).toString("hex");
    const pool = new pg.Pool({
      connectionString: target,
      onConnect: disposableGuard(target, wrong, role),
    });
    try {
      await assert.rejects(
        pool.query("create temporary table forbidden(id int)"),
        /Unverified disposable/,
      );
    } finally {
      await pool.end();
    }
  }
  const {
    rows: [{ pin }],
  } = await root.query(`
 select concat('development:',system_identifier,':',d.oid,':',r.oid) pin
 from pg_control_system(),pg_database d,pg_roles r
 where d.datname=current_database() and r.rolname='pilot_owner'`);
  const approved = async (phrase) => phrase === "APPLY 0002 " + pin;
  const preflight = () => runDevelopment(owner, pin);
  const apply = (c = owner) => runDevelopment(c, pin, approved);
  await owner.query(
    "create schema drizzle;create table drizzle.__drizzle_migrations(id serial primary key,hash text not null,created_at bigint)",
  );
  for (const m of reviewedFiles().slice(0, 2)) {
    await owner.query(m.sql);
    await owner.query(
      "insert into drizzle.__drizzle_migrations(hash,created_at) values($1,$2)",
      [m.hash, m.when],
    );
  }
  await owner.query(
    "grant select(id) on classes to runtime_test; insert into classes(name) values ('Synthetic')",
  );
  const history = async () =>
    (
      await owner.query(
        "select * from drizzle.__drizzle_migrations order by id",
      )
    ).rows;
  const before = await history();
  const unchanged = async () => {
    assert.deepEqual(await history(), before);
    assert.equal(
      (
        await owner.query(
          "select to_regclass('public.teacher_class_grants') as relation",
        )
      ).rows[0].relation,
      null,
    );
  };
  assert.equal(await preflight(), "pending");
  await unchanged();
  for (const bad of ["", pin.replace("development", "production"), pin + "0"]) {
    await assert.rejects(runDevelopment(owner, bad, approved));
  }
  await assert.rejects(apply(runtime));
  await assert.rejects(runDevelopment(owner, pin, async () => false));
  await unchanged();
  for (const [damage, repair, params] of [
    ["set search_path=drizzle", "reset search_path"],
    [
      "update drizzle.__drizzle_migrations set id=4 where id=2",
      "update drizzle.__drizzle_migrations set id=2 where id=4",
    ],
    [
      "update drizzle.__drizzle_migrations set hash='drift' where id=1",
      "update drizzle.__drizzle_migrations set hash=$1 where id=1",
      [before[0].hash],
    ],
    [
      "update drizzle.__drizzle_migrations set created_at=1 where id=2",
      "update drizzle.__drizzle_migrations set created_at=$1 where id=2",
      [before[1].created_at],
    ],
    [
      "insert into drizzle.__drizzle_migrations values(3,'unknown',3)",
      "delete from drizzle.__drizzle_migrations where id=3",
    ],
    [
      "alter table public.classes owner to postgres",
      "alter table public.classes owner to pilot_owner",
    ],
    [
      "alter table drizzle.__drizzle_migrations owner to postgres",
      "alter table drizzle.__drizzle_migrations owner to pilot_owner",
    ],
    [
      "create table public.teacher_class_grants(id int)",
      "drop table public.teacher_class_grants",
    ],
    [
      "alter table public.classes add column drift int",
      "alter table public.classes drop column drift",
    ],
  ]) {
    const actor = damage.startsWith("set ") ? owner : root;
    await actor.query(damage);
    await assert.rejects(apply());
    await actor.query(repair, params);
  }

  // Mutate after a valid preflight to prove the locked check is authoritative.
  await assert.rejects(
    runDevelopment(owner, pin, async () => {
      await peer.query(
        "update drizzle.__drizzle_migrations set hash='drift' where id=1",
      );
      return true;
    }),
  );
  await peer.query(
    "update drizzle.__drizzle_migrations set hash=$1 where id=1",
    [before[0].hash],
  );
  await unchanged();
  // Inject an unsafe default ACL. The postcondition fails after DDL, journal
  // insert and sequence restart, and must roll back all three.
  await owner.query(
    "alter default privileges grant select on tables to runtime_test",
  );
  await assert.rejects(apply());
  await unchanged();
  await owner.query(
    "alter default privileges revoke select on tables from runtime_test",
  );
  assert.equal(await preflight(), "pending");
  const results = await Promise.all([apply(), apply(peer)]);
  assert.deepEqual(results.sort(), ["applied", "created"]);
  assert.equal(await apply(), "applied");
  assert.equal((await history()).length, 3);
  assert.equal((await runtime.query("select id from classes")).rowCount, 1);
  for (const q of [
    "select * from teacher_class_grants",
    "update classes set active=false where false",
    "select name from classes",
  ]) {
    await assert.rejects(runtime.query(q), { code: "42501" });
  }
  await owner.query("drop index public.class_teachers");
  await assert.rejects(apply());
  console.log(
    "Development safety, drift, rollback, concurrent retry and restricted access passed",
  );
}
