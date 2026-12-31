import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "../src/db";
import { requireDisposable } from "./local";
async function run() {
  requireDisposable("migrator");
  await migrate(db(), { migrationsFolder: "drizzle" });
  console.log("Local database migrations complete");
}
run().catch(() => {
  console.error("Local migration failed. Check disposable database settings.");
  process.exitCode = 1;
});
