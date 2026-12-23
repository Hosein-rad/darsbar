import "server-only";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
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
) {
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
  return db().transaction(async (tx) => {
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
