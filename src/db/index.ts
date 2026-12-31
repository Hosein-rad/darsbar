import "server-only";
import { disposableGuard } from "./disposable.mjs";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

export function connectionString(value = process.env.DATABASE_URL) {
  try {
    const url = new URL(value ?? "");
    if (
      ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname &&
      url.username &&
      url.password &&
      /^\/[\w-]+$/.test(url.pathname) &&
      !url.search &&
      !url.hash &&
      url.password !== "PASSWORD"
    )
      return url.href;
  } catch {
    // URL errors can contain credentials.
  }
  throw new Error("Missing or invalid DATABASE_URL");
}

function connect(role?: string) {
  const url = connectionString();
  const proof = process.env.DARSBAR_DISPOSABLE;
  const expected =
    role ??
    (process.env.DARSBAR_BROWSER_TEST || proof ? "runtime_test" : undefined);
  const pool = new Pool({
    connectionString: url,
    onConnect: expected ? disposableGuard(url, proof, expected) : undefined,
    max: 5,
    connectionTimeoutMillis: 5000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.error("Database connection lost"));
  return drizzle(pool);
}
let instance: ReturnType<typeof connect> | undefined;
export function configureDisposableDatabase(role: "fixture" | "migrator") {
  if (instance) throw new Error("Database already initialized");
  instance = connect(role);
}
export function db() {
  return (instance ??= connect());
}
