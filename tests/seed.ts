import { randomBytes } from "node:crypto";
import { requireDisposable } from "../scripts/local";
import { assignAliases, provision } from "../src/features/auth/owner";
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
  const code = "00" + BigInt("0x" + randomBytes(8).toString("hex")).toString();
  if (!staff) await assignAliases(username, "\u06a9\u06cc\u0627" + code, code);
  process.send({ username, secret, code });
  await db().$client.end();
}
seed().catch(() => {
  process.exitCode = 1;
});
