import { check, reviewedFiles, structure } from "./reviewed-migrations.mjs";

// Generated from the pinned SQL on a clean PostgreSQL 16 reference cluster.
// Includes every public table, the Drizzle journal, keys and index definitions.
const schemas = [
  "ba3a70f36c0794747aac7f652c0bae889fcf12b9ff4615e387dcbea61885eba8",
  "76615a4156b145986c21d4e9d2f4b1ee1ffcf9d995852ef40ca475aa51d7b6a8",
];

export function developmentConnection(env) {
  check(
    env.NODE_ENV !== "production" &&
      !Object.keys(env).some((k) =>
        /^(PG|DATABASE_URL$|TEST_RUNTIME_URL$|DARSBAR_)/i.test(k),
      ),
  );
  let url;
  try {
    url = new URL(env.DEVELOPMENT_MIGRATION_URL);
  } catch {
    throw new Error("Missing or invalid dedicated migration connection");
  }
  check(
    ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname === "127.0.0.1" &&
      url.port === "55432" &&
      url.pathname === "/darsbar_test" &&
      url.username === "pilot_owner" &&
      url.password &&
      !url.search &&
      !url.hash,
  );
  return url.href;
}

export function validatePin(pin) {
  check(/^development:[1-9]\d{15,19}:[1-9]\d{0,9}:[1-9]\d{0,9}$/.test(pin));
  return pin;
}

async function identity(client, pin) {
  validatePin(pin);
  const {
    rows: [row],
  } = await client.query(`
 select concat('development:',system_identifier,':',d.oid,':',r.oid) as pin,
 current_database()='darsbar_test' and current_schema()='public' and (current_schemas(true))[1]='pg_catalog'
 and current_user='pilot_owner' and session_user=current_user
 and not (r.rolsuper or r.rolcreatedb or r.rolcreaterole or r.rolreplication or r.rolbypassrls)
 and current_setting('server_version_num')::int between 160000 and 169999
 and current_setting('cluster_name') !~* '(prod|disposable)'
 and not pg_is_in_recovery()
 and has_schema_privilege('public','USAGE') and has_schema_privilege('public','CREATE')
 and has_schema_privilege('drizzle','USAGE') and has_schema_privilege('drizzle','CREATE')
 as ok
 from pg_catalog.pg_control_system(),pg_catalog.pg_database d,pg_catalog.pg_roles r
 where d.datname=current_database() and r.rolname=current_user`);
  check(row?.ok && row.pin === pin);
}

async function inspect(client, files) {
  const { rows } = await client.query(
    "select id,hash,created_at from drizzle.__drizzle_migrations order by id",
  );
  check(rows.length === 2 || rows.length === 3);
  for (const [i, row] of rows.entries()) {
    check(
      row.id === i + 1 &&
        row.hash === files[i].hash &&
        row.created_at === String(files[i].when),
    );
  }
  check((await structure(client)) === schemas[rows.length - 2]);
  const {
    rows: [sequence],
  } = await client.query(
    "select last_value,is_called from drizzle.__drizzle_migrations_id_seq",
  );
  check(
    Number(sequence.last_value) ===
      (sequence.is_called ? rows.length : rows.length + 1),
  );
  return rows.length === 2 ? "pending" : "applied";
}

async function transaction(client, pin, write) {
  await client.query(
    write
      ? "begin isolation level read committed"
      : "begin isolation level repeatable read read only",
  );
  try {
    await client.query(
      "set local lock_timeout='10s';set local statement_timeout='30s'",
    );
    await identity(client, pin);
    await client.query("set local search_path=public,pg_temp");
    if (write) {
      await client.query("select pg_advisory_xact_lock(640002,2)");
      await identity(client, pin);
      await client.query(
        "lock table drizzle.__drizzle_migrations in access exclusive mode",
      );
    }
    const files = reviewedFiles();
    let state = await inspect(client, files);
    if (write && state === "pending") {
      const migration = files[2];
      await client.query(migration.sql);
      // A normal nextval would survive rollback. Restart transactionally.
      await client.query(
        "insert into drizzle.__drizzle_migrations(id,hash,created_at) values(3,$1,$2)",
        [migration.hash, migration.when],
      );
      await client.query(
        "alter sequence drizzle.__drizzle_migrations_id_seq restart with 4",
      );
      check((await inspect(client, files)) === "applied");
      const { rowCount } =
        await client.query(`select 1 from pg_class c, lateral aclexplode(c.relacl) a
       where c.oid='public.teacher_class_grants'::regclass and a.grantee<>c.relowner`);
      check(rowCount === 0);
      state = "created";
    }
    await client.query("commit");
    return state;
  } catch (error) {
    await client.query("rollback");
    throw error;
  }
}

export async function runDevelopment(client, pin, confirm) {
  const state = await transaction(client, pin, false);
  if (!confirm || state === "applied") return state;
  check(await confirm("APPLY 0002 " + pin));
  return transaction(client, pin, true);
}
