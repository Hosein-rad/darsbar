import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { stripVTControlCharacters } from "node:util";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { verifyDevelopment } from "../tests/development.mjs";
import { checkClassroom } from "../tests/classroom.mjs";

const image =
  "postgres@sha256:8c56a5f8982cf54400049fdfa1887ac6c3894f9a3c2e1c96646a69a7b9751084";
for (const key of Object.keys(process.env))
  if (/^(PG|DATABASE_|BETTER_AUTH_)/i.test(key)) delete process.env[key];
const secret = () => randomBytes(32).toString("hex");
const read = (file) => readFileSync(file, "utf8");
const env = Object.fromEntries(
  Object.entries(process.env).filter(
    ([k]) =>
      !/^(PG|DEVELOPMENT_MIGRATION_URL|DARSBAR_|TEST_RUNTIME_URL|DATABASE_|DOCKER_|BETTER_AUTH_|NODE_OPTIONS)/i.test(
        k,
      ),
  ),
);
const linux = process.platform === "linux";
const context = linux ? "default" : "desktop-linux";
const docker = (args, input) =>
  execFileSync("docker", ["--context", context, ...args], {
    env,
    input,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    timeout: args[0] === "pull" ? 180000 : 60000,
  }).trim();
const journal = JSON.parse(read("drizzle/meta/_journal.json"));
async function verify(upgrade, simulation = false) {
  const marker =
    (simulation ? "review_" : "darsbar_disposable_") + secret().slice(0, 40);
  const passwords = {
    postgres: secret(),
    migrator: secret(),
    runtime_test: secret(),
    pilot_owner: secret(),
    fixture: secret(),
  };
  const clients = [];
  const url = (user) =>
    "postgresql://" +
    user +
    ":" +
    passwords[user] +
    "@127.0.0.1:55432/darsbar_test";
  async function connect(user) {
    const c = new pg.Client({
      connectionString: url(user),
      connectionTimeoutMillis: 5000,
      statement_timeout: 10000,
    });
    await c.connect();
    clients.push(c);
    const {
      rows: [row],
    } = await c.query(
      "select current_database() db,current_user as who,session_user as login,pg_catalog.current_setting('cluster_name') marker,pg_catalog.current_setting('server_version') v",
    );
    assert(
      row.marker === marker &&
        row.login === user &&
        row.db === "darsbar_test" &&
        row.who === user &&
        row.v.startsWith("16."),
    );
    if (user === "postgres") console.log(row.v);
    return c;
  }
  function npm(command, user) {
    console.log(command);
    const output = execFileSync(
      process.platform === "win32" ? "cmd.exe" : "npm",
      process.platform === "win32"
        ? ["/d", "/c", "npm " + command]
        : command.split(" "),
      {
        env: {
          ...env,
          DARSBAR_DISPOSABLE: marker,
          DATABASE_URL: url(user),
          ...(command === "test" || command.includes("test:e2e")
            ? { TEST_RUNTIME_URL: url("runtime_test") }
            : {}),
          BETTER_AUTH_URL: "http://127.0.0.1:3108",
          BETTER_AUTH_SECRET: signing,
          NEXT_TELEMETRY_DISABLED: "1",
        },
        encoding: "utf8",
        stdio: "pipe",
        timeout: 480000,
      },
    );
    console.log(
      output
        .split("\n")
        .filter((l) =>
          /passed|skipped|pass [0-9]|# pass|migration.*complete/i.test(l),
        )
        .join("\n"),
    );
  }
  const signing = secret();
  console.log(
    simulation ? "development simulation" : upgrade ? "upgrade" : "fresh",
  );
  const id = docker([
    "run",
    "--pull=never",
    "--rm",
    "-d",
    "--name",
    "darsbar-18-test",
    "-p",
    "127.0.0.1:55432:5432",
    "--tmpfs",
    "/var/lib/postgresql/data",
    "--tmpfs",
    "/run/private",
    "-e",
    "POSTGRES_DB=darsbar_test",
    "-e",
    "POSTGRES_PASSWORD_FILE=/run/private/key",
    "--entrypoint",
    "sh",
    image,
    "-c",
    "until test -s /run/private/key; do sleep .1; done; exec docker-entrypoint.sh postgres -c log_min_error_statement=panic -c cluster_name=" +
      marker,
  ]);
  assert.match(id, /^[a-f0-9]{64}$/);
  try {
    docker(
      [
        "exec",
        "-i",
        id,
        "sh",
        "-c",
        "umask 077; cat >/run/private/tmp && mv /run/private/tmp /run/private/key",
      ],
      passwords.postgres,
    );
    for (let i = 0; ; i++) {
      try {
        docker([
          "exec",
          id,
          "pg_isready",
          "-h",
          "127.0.0.1",
          "-U",
          "postgres",
          "-d",
          "darsbar_test",
        ]);
        break;
      } catch {
        assert(i < 60);
        await wait(500);
      }
    }
    const root = await connect("postgres");
    for (const u of simulation
      ? ["pilot_owner", "runtime_test", "migrator", "fixture"]
      : ["migrator", "runtime_test", "fixture"])
      await root.query(
        "create role " +
          u +
          " login " +
          (u === "fixture" ? "createrole" : "nocreaterole") +
          " password '" +
          passwords[u] +
          "'",
      );
    if (simulation) {
      await root.query(
        "alter database darsbar_test owner to pilot_owner; revoke create on schema public from public",
      );
      await verifyDevelopment(root, connect, url);
      return;
    }
    await root.query(
      "alter database darsbar_test owner to migrator; revoke all on database darsbar_test from public; grant connect on database darsbar_test to fixture,runtime_test; revoke create on schema public from public",
    );
    const owner = await connect("migrator");
    async function seed() {
      await owner.query(`insert into users(id,name,username,email,staff_credential) select n,n,left(n,1)||'.fixture'||right(n,1),n||'@example.invalid',n like 't%' from unnest(array['s1','s2','t1','t2']) n;
 insert into user_roles select id,case when staff_credential then 'teacher' else 'student' end from users;
 insert into accounts(id,user_id,account_id,provider_id,password) values ('a','s1','s1','credential',gen_random_uuid()::text);
 insert into sessions(id,user_id,token,expires_at) values ('b','s1',gen_random_uuid()::text,now()+interval '1 hour');
 grant usage on schema public to runtime_test;
 grant select on users,accounts,roles,user_roles to runtime_test;
 grant select,insert,update,delete on sessions,login_limits to runtime_test`);
    }
    const snapshot = async () =>
      (
        await owner.query(
          "select u.*,a.password,s.token,s.expires_at,r.role from users u join user_roles r on r.user_id=u.id left join accounts a on a.user_id=u.id left join sessions s on s.user_id=u.id order by u.id",
        )
      ).rows;
    const classroomSnapshot = async () =>
      (
        await owner.query(`select
(select jsonb_agg(g order by teacher_id) from teacher_student_grants g) grants,
(select jsonb_agg(m order by class_id) from class_memberships m) memberships,
(select jsonb_agg(r order by assignment_id) from assignment_recipients r) recipients`)
      ).rows;
    let previous;
    let before;
    if (upgrade) {
      const dir = mkdtempSync(join(tmpdir(), "darsbar18-"));
      try {
        mkdirSync(join(dir, "meta"));
        writeFileSync(
          join(dir, "meta/_journal.json"),
          JSON.stringify({ ...journal, entries: journal.entries.slice(0, 1) }),
        );
        copyFileSync(
          "drizzle/0000_identity.sql",
          join(dir, "0000_identity.sql"),
        );
        await migrate(drizzle(owner), { migrationsFolder: dir });
        assert.equal(
          (
            await owner.query(
              "select count(*) from pg_tables where schemaname='public'",
            )
          ).rows[0].count,
          "7",
        );
        await seed();
        before = await snapshot();
        copyFileSync(
          "drizzle/0001_classroom.sql",
          join(dir, "0001_classroom.sql"),
        );
        writeFileSync(
          join(dir, "meta/_journal.json"),
          JSON.stringify({ ...journal, entries: journal.entries.slice(0, 2) }),
        );
        await migrate(drizzle(owner), { migrationsFolder: dir });
        await owner.query(read("tests/classroom.sql"));
        previous = await classroomSnapshot();
      } finally {
        rmSync(dir, { recursive: true });
      }
    }
    for (let i = 0; i < 2; i++) {
      npm("run db:migrate", "migrator");
      const history = (
        await owner.query(
          "select hash from drizzle.__drizzle_migrations order by id",
        )
      ).rows;
      assert.deepEqual(
        history,
        journal.entries.map((e) => ({
          hash: createHash("sha256")
            .update(read("drizzle/" + e.tag + ".sql"))
            .digest("hex"),
        })),
      );
    }
    if (upgrade) assert.deepEqual(await snapshot(), before);
    if (upgrade) assert.deepEqual(await classroomSnapshot(), previous);
    else {
      await seed();
      await owner.query(read("tests/classroom.sql"));
    }
    await checkClassroom(
      owner,
      await connect("runtime_test"),
      await connect("runtime_test"),
    );
    await owner.query(`revoke all on subjects,courses,lessons,assignment_recipients,exercise_items,exercise_attempts,attempt_answers from runtime_test;
 revoke insert(student_id,exercise_version_id,assignment_id,mode),update(received_at,score) on exercise_attempts from runtime_test;
 grant select on login_identifiers to runtime_test;
 grant select,insert,delete on verifications to runtime_test`);
    const restricted = await connect("runtime_test");
    assert.equal(
      (await restricted.query("select current_user")).rows[0].current_user,
      "runtime_test",
    );
    await restricted.query("select * from login_identifiers");
    for (const stmt of [
      "delete from login_identifiers where false",
      "select * from lessons",
      "select * from exercise_attempts",
      "insert into exercise_attempts(student_id) values ('s1')",
      "update users set active=false where false",
      "update accounts set password=password where false",
      "set role migrator",
    ]) {
      await assert.rejects(restricted.query(stmt), { code: "42501" });
    }
    npm("run owner -- upgrade", "migrator");
    npm("run owner -- upgrade", "migrator");
    npm("run db:check", "runtime_test");
    if (upgrade) {
      await root.query("grant migrator to fixture with set true, inherit true");
      // PostgreSQL 16 needs explicit SET membership for the transaction's new role.
      await root.query("alter role fixture set createrole_self_grant = 'set'");
      await connect("fixture");
      // Only the directory integration test needs these additional privileges.
      await owner.query(`grant select(id,kind,name,active),insert(kind,name),update(active) on organizations to runtime_test;
        grant select,insert(organization_id,name,grade,section,code,period),update(active) on classes to runtime_test;
        grant select(class_id,student_id),insert(class_id,student_id),delete on class_memberships to runtime_test`);
      npm("test", "fixture");
      await owner.query(`revoke select(id,kind,name,active),insert(kind,name),update(active) on organizations from runtime_test;
        revoke select,insert(organization_id,name,grade,section,code,period),update(active) on classes from runtime_test;
        revoke select(class_id,student_id),insert(class_id,student_id),delete on class_memberships from runtime_test`);
      await root.query(
        "alter role fixture reset createrole_self_grant; alter role fixture nocreaterole",
      );
      npm("run test:auth", "fixture");
      if (process.argv.includes("--browser"))
        npm("run test:e2e -- --workers=1", "fixture");
    }
    console.log("Verified");
  } finally {
    await Promise.allSettled(clients.map((c) => c.end()));
    docker(["stop", id]);
    for (
      let i = 0;
      i < 20 && docker(["ps", "-aq", "--filter", "id=" + id]);
      i++
    )
      await new Promise((r) => setTimeout(r, 250));
    assert(!docker(["ps", "-aq", "--filter", "id=" + id]));
    console.log("Removed disposable container");
  }
}
try {
  assert.equal(
    docker([
      "context",
      "inspect",
      context,
      "--format",
      "{{.Endpoints.docker.Host}}",
    ]),
    linux
      ? "unix:///var/run/docker.sock"
      : "npipe:////./pipe/dockerDesktopLinuxEngine",
  );
  assert(
    !readdirSync(".").some(
      (f) => /^\.env($|\.)/.test(f) && f !== ".env.example",
    ),
  );
  if (process.argv.includes("--pull")) docker(["pull", image]);
  await verify(false, true);
  await verify(false);
  await verify(true);
} catch (e) {
  const diagnostics = stripVTControlCharacters([e.stdout, e.stderr].join("\n"));
  for (const match of diagnostics.matchAll(
    /(?:tests\/[\w./-]+\.(?:tsx?|mjs)(?::\d+)*|[0-9]+ (?:failed|passed|skipped)|[A-Za-z]+Error:|permission denied for [a-z]+ \w+|timed out in \d+ms|code: '[0-9A-Z]{5}')/g,
  ))
    console.error(match[0]);
  console.error(
    "Verification failed",
    e.code,
    e.status,
    e.stack
      ?.split("\n")
      .filter((l) => l.trim().startsWith("at file:"))
      .join("\n"),
  );
  process.exitCode = 1;
}
