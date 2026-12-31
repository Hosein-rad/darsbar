import { lstatSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import pg from "pg";
import { check } from "./reviewed-migrations.mjs";
import {
  developmentConnection,
  runDevelopment,
  validatePin,
} from "./development-migration.mjs";

async function main() {
  const [mode, ...extra] = process.argv.slice(2);
  check(["preflight", "apply"].includes(mode) && !extra.length);
  check(process.platform === "linux");
  const connectionString = developmentConnection(process.env);
  const path = "/etc/darsbar/development-0002";
  for (const file of ["/etc/darsbar", path]) {
    const info = lstatSync(file);
    check(
      info.uid === 0 &&
        !(info.mode & 0o022) &&
        (file === path ? info.isFile() : info.isDirectory()),
    );
  }
  const pin = validatePin(readFileSync(path, "utf8").trim());
  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 5000,
    statement_timeout: 30000,
  });
  client.on("error", () => {
    process.exitCode = 1;
  });
  try {
    await client.connect();
    const confirm = async (expected) => {
      check(process.stdin.isTTY && process.stdout.isTTY);
      const terminal = createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      try {
        return (
          (await terminal.question(
            "Verified development darsbar_test/public as pilot_owner. Type " +
              expected +
              " to continue: ",
          )) === expected
        );
      } finally {
        terminal.close();
      }
    };
    const result = await runDevelopment(
      client,
      pin,
      mode === "apply" ? confirm : undefined,
    );
    console.log("Verified development migration 0002:", result);
  } finally {
    await client.end();
  }
}

main().catch(() => {
  console.error(
    "Development migration stopped. Verify trusted target, ownership, history and schema before retrying.",
  );
  process.exitCode = 1;
});
