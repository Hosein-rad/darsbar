import { execFileSync, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { check, reviewedFiles, structure } from "./reviewed-migrations.mjs";

const image =
  "postgres@sha256:8c56a5f8982cf54400049fdfa1887ac6c3894f9a3c2e1c96646a69a7b9751084";
const name = "darsbar-desk16",
  volume = name + "-data",
  database = "darsbar_desk";
const file = join(homedir(), ".darsbar-desk.json"),
  marker = ".darsbar-desk";
const secret = () => randomBytes(32).toString("hex");
const [action, ...extra] = process.argv.slice(2);
let stage = "environment";
function docker(args, input, env = process.env) {
  return execFileSync("docker", ["--context", "desktop-linux", ...args], {
    encoding: "utf8",
    stdio: "pipe",
    input,
    env,
    timeout: 30000,
  }).trim();
}
const sql = (statement) =>
  docker(
    [
      "exec",
      "-i",
      name,
      "psql",
      "-XAtq",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
      "-d",
      database,
    ],
    statement,
  );
function inspect(state) {
  const info = JSON.parse(docker(["inspect", "--type", "container", name]))[0];
  const ports = info.HostConfig.PortBindings;
  check(
    info.Config.Image === image &&
      info.Mounts.length === 1 &&
      info.Mounts[0].Name === volume &&
      info.Mounts[0].Destination === "/var/lib/postgresql/data" &&
      JSON.stringify(ports) ===
        JSON.stringify({
          "5432/tcp": [{ HostIp: "127.0.0.1", HostPort: "55466" }],
        }) &&
      info.Config.Labels.desk === state.tag,
  );
  return info.State.Running;
}
async function start(state, setup) {
  stage = "volume";
  if (setup) {
    check(!docker(["volume", "ls", "-q", "--filter", "name=^" + volume + "$"]));
    docker(["volume", "create", "--label", "desk=" + state.tag, volume]);
  }
  check(
    JSON.parse(docker(["volume", "inspect", volume]))[0].Labels.desk ===
      state.tag,
  );
  stage = "container";
  if (!docker(["ps", "-aq", "--filter", "name=^/" + name + "$"])) {
    docker(
      [
        "create",
        "--pull=never",
        "--name",
        name,
        "--label",
        "desk=" + state.tag,
        "-p",
        "127.0.0.1:55466:5432",
        "-v",
        volume + ":/var/lib/postgresql/data",
        "-e",
        "POSTGRES_DB=" + database,
        "-e",
        "POSTGRES_PASSWORD",
        image,
        "-c",
        "cluster_name=" + state.tag,
      ],
      undefined,
      { ...process.env, POSTGRES_PASSWORD: secret() },
    );
  }
  if (!inspect(state)) docker(["start", name]);
  stage = "local identity";
  for (let i = 0; i < 60; i++) {
    try {
      docker([
        "exec",
        name,
        "pg_isready",
        "-h",
        "127.0.0.1",
        "-d",
        database,
        "-U",
        "postgres",
      ]);
      break;
    } catch {
      await wait(500);
    }
  }
  const id = sql(
    "select system_identifier from pg_control_system() where current_setting('cluster_name')='" +
      state.tag +
      "' and current_setting('server_version_num')::int/10000=16 and current_database()='darsbar_desk';",
  );
  check(/^\d+$/.test(id));
  if (setup) {
    state.id = id;
    stage = "private settings";
    writeFileSync(file, JSON.stringify(state, null, 2), {
      flag: "wx",
      mode: 0o600,
    });
    stage = "role setup";
    sql(`begin;
 create role desk_owner login password '${state.owner}';
 create role desk_web login password '${state.web}';
 alter database darsbar_desk owner to desk_owner;
 revoke all on database darsbar_desk from public;
 grant connect on database darsbar_desk to desk_web;
 grant execute on function pg_control_system() to desk_owner;
 commit;`);
    writeFileSync(marker, state.tag, { flag: "wx" });
  }
  check(state.id === id);
}
const url = (s, web) =>
  "postgresql://" +
  (web ? "desk_web:" + s.web : "desk_owner:" + s.owner) +
  "@127.0.0.1:55466/" +
  database;
async function connect(s, web) {
  const client = new pg.Client({
    connectionString: url(s, web),
    connectionTimeoutMillis: 4000,
  });
  await client.connect();
  const {
    rows: [r],
  } = await client.query(
    `select current_user as role,current_database() as db,current_setting('cluster_name') as tag, ${web ? "null" : "(select system_identifier from pg_control_system())"} as id from pg_roles where rolname=current_user and not (rolsuper or rolcreatedb or rolcreaterole or rolreplication or rolbypassrls) and not exists(select from pg_auth_members where member=pg_roles.oid)`,
  );
  check(
    r.db === database &&
      r.role === (web ? "desk_web" : "desk_owner") &&
      r.tag === s.tag &&
      (web || r.id === s.id),
  );
  return client;
}
async function migrate(c, apply) {
  stage = "history";
  const files = reviewedFiles();
  await c.query(
    "begin; set local search_path=public,pg_temp; set local lock_timeout='5s'; select pg_advisory_xact_lock(660016)",
  );
  if (
    apply &&
    !(await c.query("select to_regnamespace('drizzle') as n")).rows[0].n
  ) {
    check(
      !(
        await c.query(
          "select from pg_class where relnamespace='public'::regnamespace",
        )
      ).rowCount,
    );
    await c.query(
      "create schema drizzle; create table drizzle.__drizzle_migrations(id serial primary key,hash text not null,created_at bigint)",
    );
    for (const f of files) {
      await c.query(f.sql);
      await c.query(
        "insert into drizzle.__drizzle_migrations(hash,created_at) values($1,$2)",
        [f.hash, f.when],
      );
    }
  }
  const { rows } = await c.query(
    "select * from drizzle.__drizzle_migrations order by id",
  );
  check(
    rows.length === 3 &&
      rows.every(
        (r, i) =>
          r.id === i + 1 &&
          r.hash === files[i].hash &&
          Number(r.created_at) === files[i].when,
      ),
  );
  stage = "schema";
  check(
    (await structure(c)) ===
      "76615a4156b145986c21d4e9d2f4b1ee1ffcf9d995852ef40ca475aa51d7b6a8",
  );
  if (apply)
    await c.query(
      readFileSync(new URL("./windows-grants.sql", import.meta.url), "utf8"),
    );
  await c.query("commit");
}
async function seed(c, s) {
  stage = "fictional accounts";
  const { provision } = await import("../src/features/auth/owner.ts");
  const ids = {};
  for (const role of ["student", "teacher", "admin"]) {
    const user = "desk." + role;
    const { rows } = await c.query(
      "select id,role from users join user_roles on user_id=id where username=$1",
      [user],
    );
    if (rows.length) {
      check(rows.length === 1 && rows[0].role === role);
      ids[role] = rows[0].id;
    } else ids[role] = (await provision(user, [role], s[role], drizzle(c))).id;
    check(ids[role]);
  }
  await c.query(
    "insert into classes(id,name) values($1,'Desk English') on conflict do nothing",
    [classroom],
  );
  return ids;
}
const classroom = "66666666-6666-4666-8666-666666666666";
async function verify(c, ids) {
  stage = "runtime permissions";
  if (ids) {
    await c.query("begin");
    await c.query(
      "insert into class_memberships(class_id,student_id) values($1,$2) on conflict do nothing",
      [classroom, ids.student],
    );
    await c.query(
      "insert into teacher_class_grants(class_id,teacher_id) values($1,$2) on conflict do nothing",
      [classroom, ids.teacher],
    );
    await c.query("commit");
  }
  check(
    (
      await c.query(
        `select from classes c
         join class_memberships m on m.class_id=c.id
         join teacher_class_grants g on g.class_id=c.id
         join users student on student.id=m.student_id
         join users teacher on teacher.id=g.teacher_id
         where c.id=$1 and student.username='desk.student'
         and teacher.username='desk.teacher'`,
        [classroom],
      )
    ).rowCount === 1,
  );
  for (const q of [
    "delete from users where false",
    "delete from classes where false",
    "select * from drizzle.__drizzle_migrations",
    "update exercise_attempts set score=0 where false",
  ]) {
    await c.query(q).then(
      () => check(false),
      (e) => check(e.code === "42501"),
    );
  }
}
function dev(env, args) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", ...args],
    {
      env: { ...process.env, ...env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: "inherit",
    },
  );
  process.exitCode = result.status ?? 1;
}
async function main() {
  if (action === "dev" && !existsSync(marker)) return dev({}, extra);
  check(
    process.platform === "win32" &&
      !extra.length &&
      ["setup", "start", "stop", "migrate", "seed", "verify", "dev"].includes(
        action,
      ),
  );
  check(
    !Object.keys(process.env).some((k) =>
      /^(PG|DATABASE_|DEVELOPMENT_MIGRATION|DARSBAR_|TEST_RUNTIME|BETTER_AUTH_|DOCKER_|POSTGRES_)/i.test(
        k,
      ),
    ) && process.env.NODE_ENV !== "production",
  );
  check(
    !readdirSync(".").some(
      (k) => /^\.env($|\.)/i.test(k) && k !== ".env.example",
    ),
  );
  check(
    docker([
      "context",
      "inspect",
      "desktop-linux",
      "--format",
      "{{.Endpoints.docker.Host}}",
    ]) === "npipe:////./pipe/dockerDesktopLinuxEngine",
  );
  if (action === "setup") {
    check(!existsSync(file) && !existsSync(marker));
    const { generateCredential } =
      await import("../src/features/auth/owner.ts");
    await start(
      {
        tag: secret().slice(0, 32),
        owner: secret(),
        web: secret(),
        auth: secret(),
        student: generateCredential(false),
        teacher: generateCredential(true),
        admin: generateCredential(true),
      },
      true,
    );
  } else {
    const s = JSON.parse(readFileSync(file, "utf8"));
    check(
      /^[a-f0-9]{32}$/.test(s.tag) &&
        readFileSync(marker, "utf8") === s.tag &&
        [s.owner, s.web, s.auth].every((v) => /^[a-f0-9]{64}$/.test(v)),
    );
    if (action === "stop") {
      if (inspect(s)) docker(["stop", name]);
      return;
    }
    await start(s, false);
    let ids;
    if (["seed", "migrate"].includes(action)) {
      const c = await connect(s, false);
      try {
        await migrate(c, action === "migrate");
        if (action === "seed") ids = await seed(c, s);
      } finally {
        await c.end();
      }
    }
    const c = await connect(s, true);
    try {
      if (ids || action === "verify") await verify(c, ids);
    } finally {
      await c.end();
    }
    if (action === "dev")
      return dev(
        {
          DATABASE_URL: url(s, true),
          DARSBAR_DESK: "1",
          BETTER_AUTH_URL: "http://127.0.0.1:3000",
          BETTER_AUTH_SECRET: s.auth,
        },
        ["--hostname", "127.0.0.1", "--port", "3000"],
      );
  }
  console.log("Windows local", action, "complete");
}
main().catch((e) => {
  console.error(
    "Windows local stopped during",
    stage,
    /^[0-9A-Z]{5}$/.test(e.code) ? e.code : "",
  );
  process.exitCode = 1;
});
