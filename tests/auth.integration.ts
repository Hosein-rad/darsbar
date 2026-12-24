import { test, after } from "node:test";
import { ok } from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { requireDisposable } from "../scripts/local";
import { db } from "../src/db";
import { account, session, userRoles } from "../src/db/schema/auth";
import {
  provision,
  generateCredential,
  manage,
} from "../src/features/auth/owner";
import { currentIdentity, login, logout } from "../src/features/auth/service";
import { policy } from "../src/features/auth/policy";

requireDisposable();
after(async () => {
  await db().$client.end();
});
const suffix = randomUUID()
  .replace(/[^a-z]/g, "")
  .slice(0, 8);
const student = "m.azizi" + suffix;
const staff = "teacher" + suffix;
const ip = "192.0.2.1";
function cookie(values: string[] | null) {
  ok(values?.length);
  return new Headers({ cookie: values.map((v) => v.split(";")[0]).join("; ") });
}

test("dotted PIN login, uniqueness, privilege changes and revocation", async () => {
  let pin = generateCredential(false);
  while (!pin.startsWith("0")) pin = generateCredential(false);
  const person = await provision(student, ["student"], pin);
  ok(person.id);
  ok((await provision(student, ["student"])).suggestion === student + "2");
  const [saved] = await db()
    .select()
    .from(account)
    .where(eq(account.userId, person.id));
  ok(saved.password !== pin);
  const persian = pin.replace(/\d/g, (d) =>
    String.fromCharCode(1776 + Number(d)),
  );
  const signed = await login(student, persian, ip);
  ok(signed?.some((v) => /httponly/i.test(v) && /samesite=lax/i.test(v)));
  const first = cookie(signed);
  ok((await currentIdentity(first))?.id === person.id);
  const arabic = pin.replace(/\d/g, (d) =>
    String.fromCharCode(1632 + Number(d)),
  );
  const second = cookie(await login(student, arabic, ip));
  await logout(first);
  ok(!(await currentIdentity(first)));
  ok(await currentIdentity(second));
  const next = await manage(student, "reset");
  ok(next && !(await currentIdentity(second)));
  const third = cookie(await login(student, next, ip));
  await db().insert(userRoles).values({ userId: person.id, role: "teacher" });
  ok(!(await currentIdentity(third)));
  ok(!(await login(student, next, ip)));
});

test("staff PIN rejection, most privileged expiry, disable", async () => {
  const pin = generateCredential(false);
  let rejected = false;
  try {
    await provision(staff, ["teacher"], pin);
  } catch {
    rejected = true;
  }
  ok(rejected);
  const roles = ["teacher", "admin"] as const;
  const person = await provision(staff, [...roles]);
  ok(person.secret && person.id && person.secret.length >= 15);
  rejected = false;
  try {
    await manage(staff, "reset", pin);
  } catch {
    rejected = true;
  }
  ok(rejected);
  ok(!(await login(staff, pin, ip)));
  const first = cookie(await login(staff, person.secret, ip));
  ok((await currentIdentity(first))?.roles.length === 2);
  await db()
    .update(session)
    .set({ updatedAt: sql`now()-interval '13 hours'` })
    .where(eq(session.userId, person.id));
  ok(!(await currentIdentity(first)));
  const second = cookie(await login(staff, person.secret, ip));
  await db()
    .update(session)
    .set({ createdAt: sql`now()-interval '8 days'` })
    .where(eq(session.userId, person.id));
  ok(!(await currentIdentity(second)));
  const third = cookie(await login(staff, person.secret, ip));
  await manage(staff, "disable");
  ok(!(await currentIdentity(third)));
  ok(!(await login(staff, person.secret, ip)));
  ok(
    policy(["teacher"]).idle === 7 * 86400000 &&
      policy(["teacher"]).absolute === 30 * 86400000,
  );
  ok(
    policy(["student"]).idle === 30 * 86400000 &&
      policy(["student"]).absolute === 90 * 86400000,
  );
});

test("failed attempts throttle the normalized account across IPs and the IP across names", async () => {
  const name = "z.test" + suffix;
  const network = "2001:db8::" + randomUUID().slice(0, 4);
  const { secret } = await provision(name, ["student"]);
  ok(secret);
  const wrong = String((Number(secret) + 1) % 1000000).padStart(6, "0");
  for (let i = 0; i < 5; i++) {
    let rejected = false;
    try {
      rejected = !(await login(name.toUpperCase(), wrong, network));
    } catch (error) {
      rejected =
        error instanceof Error &&
        "status" in error &&
        error.status === "UNAUTHORIZED";
    }
    ok(rejected);
  }
  ok(!(await login(name, secret, "192.0.2.4")));
  // Further calls to a locked account still count against this IP.
  for (let i = 0; i < 45; i++) ok(!(await login(name, secret, network)));
  const other = "y.test" + suffix;
  const backup = await provision(other, ["student"]);
  ok(backup.secret);
  ok(!(await login(other, backup.secret, network)));
  ok(await login(other, backup.secret, "192.0.2.4"));
});

test("secure HTTPS session cookie, credential reset revokes every active session", async () => {
  const original = process.env.BETTER_AUTH_URL;
  process.env.BETTER_AUTH_URL = "https://pilot.invalid";
  try {
    const name = "x.test" + suffix;
    const { secret } = await provision(name, ["teacher"]);
    ok(secret);
    const signed = await login(name, secret, ip);
    ok(
      signed?.some(
        (value) =>
          /; Secure/i.test(value) &&
          /HttpOnly/i.test(value) &&
          /SameSite=Lax/i.test(value),
      ),
    );
    const first = cookie(signed);
    const second = cookie(await login(name, secret, ip));
    ok(await currentIdentity(first));
    await manage(name, "reset");
    ok(!(await currentIdentity(first)) && !(await currentIdentity(second)));
  } finally {
    process.env.BETTER_AUTH_URL = original;
  }
});
