import "server-only";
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

function connect() {
  const pool = new Pool({
    connectionString: connectionString(),
    max: 5,
    connectionTimeoutMillis: 5000,
    allowExitOnIdle: true,
  });
  pool.on("error", () => console.error("Database connection lost"));
  return drizzle(pool);
}
let instance: ReturnType<typeof connect> | undefined;
export function db() {
  return (instance ??= connect());
}
