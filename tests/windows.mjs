// Opt-in only, against the configured fictional Windows checkout.
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

function run(action, env = {}) {
  const result = spawnSync(
    process.execPath,
    [
      "--conditions=react-server",
      "--import",
      "tsx",
      "scripts/windows.mjs",
      action,
    ],
    { encoding: "utf8", env: { ...process.env, ...env } },
  );
  assert.equal(result.status, Object.keys(env).length ? 1 : 0, result.stderr);
  if (Object.keys(env).length)
    assert.match(result.stderr, /stopped during environment/);
}
function snapshot() {
  const tag = readFileSync(".darsbar-desk", "utf8");
  const state = JSON.parse(
    readFileSync(join(homedir(), ".darsbar-desk.json"), "utf8"),
  );
  assert.ok(state.tag === tag);
  const result = spawnSync(
    "docker",
    [
      "--context",
      "desktop-linux",
      "exec",
      "darsbar-desk16",
      "psql",
      "-XAtq",
      "-U",
      "postgres",
      "-d",
      "darsbar_desk",
      "-c",
      "select id,username from users order by id; select id,hash,created_at from drizzle.__drizzle_migrations order by id; select * from class_memberships order by 1,2; select * from teacher_class_grants order by 1,2",
    ],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0);
  return result.stdout;
}
test(
  "Windows desk guards and repeatability",
  { skip: process.platform !== "win32" || process.env.RUN_DESK_TEST !== "1" },
  () => {
    run("verify");
    const before = snapshot();
    for (const key of [
      "DATABASE_URL",
      "PGHOST",
      "BETTER_AUTH_URL",
      "DEVELOPMENT_MIGRATION_URL",
      "DOCKER_HOST",
      "DARSBAR_DISPOSABLE",
    ])
      run("migrate", { [key]: "invalid" });
    for (const action of ["migrate", "seed", "stop", "start", "verify"])
      run(action);
    assert.ok(snapshot() === before, "Fictional records or journal changed");
  },
);
