import { test, after } from "node:test";
import { ok, rejects } from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { requireDisposable } from "../scripts/local";
import { db } from "../src/db";
import {
  account,
  session,
  userRoles,
  verification,
} from "../src/db/schema/auth";
import {
  assignAliases,
  upgradeIdentity,
  provision,
  generateCredential,
  manage,
} from "../src/features/auth/owner";
import {
  beginLogin,
  confirm,
  cancel,
  fingerprint,
  feedback,
  receipt,
  settings,
  currentIdentity,
  login,
  logout,
} from "../src/features/auth/service";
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

test("owner provisions full dotted names sharing one PIN and UUID", async () => {
  const name = "mohammad.azizi" + suffix;
  for (const invalid of ["mohammad azizi", "mohammad..azizi", name + "1"])
    await rejects(provision(invalid, ["student"]), /Invalid account/);
  const { id, secret } = await provision(name.toUpperCase(), ["student"]);
  ok(id && secret);
  ok((await provision(name, ["student"])).suggestion === name + "2");
  await rejects(assignAliases(name, "محمد عزیزی", "00127"), /Invalid aliases/);
  await assignAliases(name, "محمد.عزیزی", "00127");
  for (const key of [name, "محمد.عزیزی", "00127"]) {
    const headers = cookie(await login(key, secret, "192.0.2.80"));
    ok((await currentIdentity(headers))?.id === id);
    await logout(headers);
  }
});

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
  await logout(first);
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

test("atomic account upgrade, canonical and normalized collision handling", async () => {
  const names = ["a.", "b.", "c.", "d."].map((p) => p + "upgrade" + suffix);
  const records = await Promise.all(
    names.map((n, i) => provision(n, i === 3 ? ["teacher"] : ["student"])),
  );
  const ids = records.map((r) => r.id!);
  // Simulate pre-backfill accounts on schema 0001.
  await db().execute(
    sql`delete from login_identifiers where user_id in (${sql.join(
      ids.map((id) => sql`${id}`),
      sql`,`,
    )})`,
  );
  await db().execute(
    sql`insert into login_identifiers values (${names[0]},${ids[1]},'username')`,
  );
  await rejects(upgradeIdentity());
  await db().execute(
    sql`delete from login_identifiers where normalized_key=${names[0]}`,
  );
  for (const i of [1, 2, 3]) {
    for (const age of i === 1 ? [0, 31, 91] : [0, 0]) {
      await db()
        .insert(session)
        .values({
          id: randomUUID(),
          token: randomUUID(),
          userId: ids[i],
          createdAt: new Date(Date.now() - age * 86400000),
          updatedAt: new Date(Date.now() - (age === 31 ? age : 0) * 86400000),
          expiresAt: new Date(Date.now() + 3600000),
        });
    }
  }
  await Promise.all([upgradeIdentity(), upgradeIdentity()]);
  for (const [i, count] of [0, 3, 0, 2].entries())
    ok(
      (await db().select().from(session).where(eq(session.userId, ids[i])))
        .length === count,
    );
  ok(await login(names[2], records[2].secret!, ip));
  const race = await Promise.allSettled([
    assignAliases(names[0], "\u0643\u064a", "0012"),
    assignAliases(names[1], "\u06a9\u06cc", "0013"),
  ]);
  ok(race.filter((r) => r.status === "fulfilled").length === 1);
  await rejects(assignAliases(names[3], "\u0633", "009"));
  const duplicate = await Promise.all([
    provision("x.race" + suffix, ["student"]),
    provision("X.RACE" + suffix, ["student"]),
  ]);
  ok(duplicate.filter((r) => r.id).length === 1);
});

test("parallel aliases, expired, cancelled and competing replacements", async () => {
  const name = "k.student" + suffix;
  const { id, secret } = await provision(name, ["student"]);
  ok(secret && id);
  await assignAliases(name, " \u0643\u064a\u0627 ", "00\u06f1\u0667");
  const attempts = await Promise.all(
    [name, "\u06a9\u06cc\u0627", "0017"].map((n) => beginLogin(n, secret, ip)),
  );
  const issued = attempts.filter((r) => r?.cookies);
  ok(issued.length === 1);
  const first = cookie(issued[0]!.cookies!);
  const tickets = attempts.flatMap((r) => (r?.challenge ? [r.challenge] : []));
  ok(tickets.length === 2);
  ok(!(await confirm(tickets[0], "x", ip)));
  ok(await currentIdentity(first));
  await cancel(tickets[0]);
  ok(!(await confirm(tickets[0], secret, ip)));
  await db()
    .update(verification)
    .set({ expiresAt: new Date(0) })
    .where(eq(verification.id, fingerprint(tickets[1])));
  ok(!(await confirm(tickets[1], secret, ip)));
  ok(!(await confirm("invalid", secret, ip)));
  ok((await currentIdentity(first))?.id === id);
  const rivals = await Promise.all(
    [name, "0017"].map((n) => beginLogin(n, secret, ip)),
  );
  const results = await Promise.all(
    rivals.map((r) => confirm(r!.challenge!, secret, ip)),
  );
  ok(results.filter((r) => r?.cookies).length === 1);
  ok(!(await currentIdentity(first)));
  const next = cookie(results.find((r) => r?.cookies)!.cookies!);
  ok((await currentIdentity(next))?.id === id);
  const pending = await beginLogin(name, secret, ip);
  await manage(name, "disable");
  ok(!(await confirm(pending!.challenge!, secret, ip)));
  ok(!(await currentIdentity(next)));
  ok(!(await login("0017", secret, ip)));
});

test("shared concurrent alias limit and unknown identifier protection", async () => {
  const name = "zara.rate" + suffix;
  const { secret } = await provision(name, ["student"]);
  ok(secret);
  await assignAliases(name, "زهرا.رضایی", "0008");
  const variants = [
    name.toUpperCase(),
    "زهرا.رضایی",
    "0008",
    "\u06f0\u06f0\u06f0\u0668",
    " " + name,
  ];
  await Promise.all(
    [...variants, ...variants].map((v, i) =>
      login(v, "x", "192.0.2." + (40 + i)),
    ),
  );
  for (const variant of variants)
    ok((await feedback(receipt(variant)))?.count === 5);
  ok(!(await login(name, secret, ip)));
  ok(!(await login("0008", secret, ip)));
  ok(!(await login("unknown" + suffix, secret, ip)));
});

test("third failure starts a fixed window for known and unknown names", async () => {
  const name = "window.test" + suffix;
  const { id, secret } = await provision(name, ["student"]);
  ok(id && secret);
  const wrong = secret === "123456" ? "654321" : "123456";
  for (const raw of [name, "missing." + suffix + "test"]) {
    const token = receipt(raw);
    const key = createHmac("sha256", settings().secret)
      .update(raw === name ? "account:" + id : "unknown:" + raw)
      .digest("hex");
    const shorten = () =>
      db().execute(
        sql`update login_limits set until=now()+interval '5 minutes' where key=${key}`,
      );
    for (let count = 1; count <= 5; count++) {
      ok((await beginLogin(raw, wrong, "192.0.2.110"))?.failed);
      const state = await feedback(token);
      ok(state?.count === count);
      if (count === 3) ok(state.ms > 1790000 && state.ms <= 1800000);
      if (count === 2 || count === 3) await shorten();
      if (count >= 4) ok(state.ms <= 300000);
    }
    ok(!(await feedback(token + "a")));
    ok(!(await login(raw, secret, "192.0.2.111")));
    await db().execute(
      sql`update login_limits set until=now()-interval '1 second' where key=${key}`,
    );
    ok(!(await feedback(token)));
    if (raw === name) ok(await login(raw, secret, "192.0.2.111"));
    else {
      await login(raw, wrong, "192.0.2.111");
      ok((await feedback(token))?.count === 1);
    }
  }
});

test("student and teacher idle and absolute expiry", async () => {
  for (const role of ["teacher", "student"] as const) {
    const name = "e." + role + suffix;
    const { secret, id } = await provision(name, [role]);
    ok(secret && id);
    for (const field of ["updatedAt", "createdAt"] as const) {
      const headers = cookie(await login(name, secret, ip));
      const limits = policy([role]);
      await db()
        .update(session)
        .set({
          [field]: new Date(
            Date.now() -
              (field === "updatedAt" ? limits.idle : limits.absolute) -
              1000,
          ),
        })
        .where(eq(session.userId, id));
      ok(!(await currentIdentity(headers)));
    }
  }
});
