import "server-only";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { identifiers } from "../../db/schema/classroom";
import { eq, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  user,
  account,
  userRoles,
  session,
  roleNames,
  type Role,
} from "../../db/schema/auth";
import {
  policy,
  identifier,
  studentPattern,
  usernamePattern,
  validCredential,
} from "./policy";

export function generateCredential(staff: boolean): string {
  if (!staff) return randomInt(1000000).toString().padStart(6, "0");
  const password = randomBytes(24).toString("base64url");
  return validCredential(password, true) ? password : generateCredential(true);
}

async function digest(secret: string, staff: boolean) {
  if (!validCredential(secret, staff)) throw new Error("Invalid credential");
  return hashPassword(secret);
}

export async function provision(
  username: string,
  roles: Role[],
  secret = generateCredential(policy(roles).staff),
  database = db(),
) {
  username = identifier(username)?.key ?? "";
  const { staff } = policy(roles);
  if (
    !usernamePattern.test(username) ||
    (!staff && !studentPattern.test(username)) ||
    roles.some((r) => !roleNames.includes(r)) ||
    new Set(roles).size !== roles.length
  )
    throw new Error("Invalid account");
  const id = randomUUID();
  const password = await digest(secret, staff);
  return database.transaction(async (tx) => {
    const [created] = await tx
      .insert(user)
      .values({
        id,
        username,
        name: username,
        displayUsername: username,
        email: id + "@darsbar.invalid",
        staffCredential: staff,
      })
      .onConflictDoNothing()
      .returning();
    if (!created) {
      const base = username.replace(/\d+$/, "");
      for (let i = 2; i < 10000; i++) {
        const suggestion = base + i;
        if (!usernamePattern.test(suggestion)) break;
        const [taken] = await tx
          .select({ id: user.id })
          .from(user)
          .where(eq(user.username, suggestion));
        if (!taken) return { suggestion };
      }
      throw new Error("Choose another username");
    }
    await tx
      .insert(identifiers)
      .values({ key: username, userId: id, kind: "username" });
    await tx.insert(account).values({
      id: randomUUID(),
      userId: id,
      accountId: id,
      providerId: "credential",
      password,
    });
    await tx
      .insert(userRoles)
      .values(roles.map((role) => ({ userId: id, role })));
    return { id, secret };
  });
}

export async function manage(
  username: string,
  action: "reset" | "disable",
  replacement?: string,
) {
  username = identifier(username)?.key ?? "";
  return db().transaction(async (tx) => {
    const [person] = await tx
      .select()
      .from(user)
      .where(eq(user.username, username))
      .for("update");
    if (!person?.active) throw new Error("Unknown or inactive user");
    let secret: string | undefined;
    if (action === "disable") {
      await tx
        .update(user)
        .set({ active: false, updatedAt: new Date() })
        .where(eq(user.id, person.id));
    } else {
      const assigned = await tx
        .select()
        .from(userRoles)
        .where(eq(userRoles.userId, person.id));
      const { staff } = policy(assigned.map((r) => r.role));
      secret = replacement ?? generateCredential(staff);
      const password = await digest(secret, staff);
      await tx
        .update(account)
        .set({ password, updatedAt: new Date() })
        .where(eq(account.userId, person.id));
      await tx
        .update(user)
        .set({ staffCredential: staff, updatedAt: new Date() })
        .where(eq(user.id, person.id));
    }
    await tx.delete(session).where(eq(session.userId, person.id));
    return secret;
  });
}

export async function assignAliases(
  name: string,
  persian: string,
  code: string,
) {
  const a = identifier(persian),
    b = identifier(code);
  if (a?.kind !== "persian" || b?.kind !== "student_number")
    throw new Error("Invalid aliases");
  await db().transaction(async (tx) => {
    const [person] = await tx
      .select()
      .from(user)
      .where(eq(user.username, identifier(name)?.key ?? ""))
      .for("update");
    if (!person?.active || person.staffCredential)
      throw new Error("Student required");
    const roles = await tx
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, person.id));
    if (roles.length !== 1 || roles[0].role !== "student")
      throw new Error("Student required");
    await tx
      .insert(identifiers)
      .values([a, b].map((alias) => ({ ...alias, userId: person.id })));
  });
}

// Run with legacy writers stopped. Serialize with provisioning and login.
export async function upgradeIdentity() {
  await db().transaction(async (tx) => {
    await tx.execute(
      sql`LOCK TABLE users, user_roles, login_identifiers, sessions IN SHARE ROW EXCLUSIVE MODE`,
    );
    const people = await tx
      .select({ id: user.id, username: user.username })
      .from(user);
    for (const person of people) {
      const canonical = identifier(person.username);
      if (canonical?.kind !== "username" || canonical.key !== person.username)
        throw new Error("Canonical username needs owner review");
      await tx
        .insert(identifiers)
        .values({ ...canonical, userId: person.id })
        .onConflictDoNothing();
      const [saved] = await tx
        .select()
        .from(identifiers)
        .where(eq(identifiers.key, canonical.key));
      if (saved?.userId !== person.id || saved.kind !== canonical.kind)
        throw new Error("Identifier collision");
    }
    for (const row of await tx.select().from(identifiers)) {
      const parsed = identifier(row.key);
      if (parsed?.key !== row.key || parsed.kind !== row.kind)
        throw new Error("Identifier needs owner review");
    }
    await tx.execute(sql`WITH cutoff AS (SELECT statement_timestamp() AS at_time),
 multiple AS (SELECT s.user_id FROM sessions s JOIN users u ON u.id=s.user_id CROSS JOIN cutoff
 WHERE u.active AND NOT u.staff_credential
 AND (SELECT array_agg(role) FROM user_roles WHERE user_id=u.id)=ARRAY['student']::text[]
 AND s.expires_at>at_time AND s.updated_at>at_time-interval '720 hours'
 AND s.created_at>at_time-interval '2160 hours'
 GROUP BY s.user_id HAVING count(*)>1)
 DELETE FROM sessions WHERE user_id IN (SELECT user_id FROM multiple)`);
  });
}
