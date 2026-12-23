import { randomBytes } from "node:crypto";
import { requireDisposable } from "../scripts/local";
import { provision } from "../src/features/auth/owner";
import { db } from "../src/db";

async function seed() {
  requireDisposable();
  if (!process.send) throw new Error();
  const username =
    "t.test" + randomBytes(8).toString("hex").replace(/\d/g, "x");
  const staff = process.argv[2] === "staff";
  const { secret } = await provision(
    username,
    staff ? ["teacher", "admin"] : ["student"],
  );
  if (!secret) throw new Error();
  process.send({ username, secret });
  await db().$client.end();
}
seed().catch(() => {
  process.exitCode = 1;
});
