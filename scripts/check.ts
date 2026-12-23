import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function check() {
  const database = db();
  try {
    const result = await database.execute(sql`select 1 as ok`);
    if (result.rows[0]?.ok !== 1) throw new Error();
    console.log("PostgreSQL read check passed");
  } finally {
    await database.$client.end();
  }
}
check().catch(() => {
  console.error(
    "Database check failed. Verify DATABASE_URL and local PostgreSQL.",
  );
  process.exitCode = 1;
});
