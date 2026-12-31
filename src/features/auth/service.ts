import "server-only";
import { identifiers } from "../../db/schema/classroom";
import {
  createHmac,
  randomBytes,
  createHash,
  timingSafeEqual,
} from "node:crypto";
import { isIP } from "node:net";
import { betterAuth } from "better-auth/minimal";
import { username } from "better-auth/plugins";
import { hashPassword } from "better-auth/crypto";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq, and, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  user,
  session,
  userRoles,
  attempts,
  account,
  verification,
} from "../../db/schema/auth";
import {
  normalizePin,
  policy,
  identifier,
  validCredential,
  failureLimit,
  countdownStart,
} from "./policy";

export type Transaction = Parameters<
  Parameters<ReturnType<typeof db>["transaction"]>[0]
>[0];

export function settings() {
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  if (!secret || secret.length < 32 || !baseURL)
    throw new Error("Missing auth configuration");
  if (!URL.canParse(baseURL)) throw new Error("Invalid auth origin");
  const url = new URL(baseURL);
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (
    url.origin !== baseURL ||
    !(url.protocol === "https:" || (local && url.protocol === "http:"))
  )
    throw new Error("Invalid auth origin");
  return { secret, baseURL, local };
}

// No Better Auth catch-all handler. Only the guarded server operations below are reachable.
function auth(database: Transaction | ReturnType<typeof db>) {
  const { secret, baseURL } = settings();
  return betterAuth({
    baseURL,
    secret,
    telemetry: { enabled: false },
    logger: { disabled: true },
    user: {
      additionalFields: {
        staffCredential: {
          type: "boolean",
          required: true,
          input: false,
          returned: false,
          defaultValue: false,
        },
      },
    },
    database: drizzleAdapter(database, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    plugins: [username({ immutableUsername: true })],
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 15,
    },
    disabledPaths: [
      "/sign-in/email",
      "/sign-up/email",
      "/request-password-reset",
      "/reset-password",
      "/change-password",
      "/update-user",
    ],
    session: {
      expiresIn: 90 * 86400,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },
    advanced: {
      useSecureCookies: baseURL.startsWith("https:"),
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    },
  });
}

async function privileges(tx: Transaction, person: typeof user.$inferSelect) {
  const rows = await tx
    .select()
    .from(userRoles)
    .where(eq(userRoles.userId, person.id));
  const roles = rows.map((r) => r.role);
  if (!person.active || !roles.length) return null;
  const limits = policy(roles);
  // A role assignment alone must never upgrade a PIN or its existing sessions.
  return limits.staff === person.staffCredential ? { roles, ...limits } : null;
}

function digest(scope: string) {
  return createHmac("sha256", settings().secret).update(scope).digest("hex");
}
// Reserve the IP attempt before verification and release it on success.
async function reserve(scope: string, limit: number) {
  const key = digest(scope);
  const [row] = await db()
    .insert(attempts)
    .values({
      key,
      count: 1,
      until: sql`date_trunc('milliseconds',now())+interval '15 minutes'`,
    })
    .onConflictDoUpdate({
      target: attempts.key,
      set: {
        count: sql`case when ${attempts.until} <= now() then 1 else ${attempts.count}+1 end`,
        until: sql`case when ${attempts.until} <= now() then date_trunc('milliseconds',now())+interval '15 minutes' else ${attempts.until} end`,
      },
      setWhere: sql`${attempts.until} <= now() or ${attempts.count} < ${limit}`,
    })
    .returning();
  return row;
}

async function resolve(raw: string) {
  const alias = identifier(raw);
  const [mapping] = alias
    ? await db()
        .select()
        .from(identifiers)
        .where(
          and(eq(identifiers.key, alias.key), eq(identifiers.kind, alias.kind)),
        )
    : [];
  const key = digest(
    mapping
      ? "account:" + mapping.userId
      : "unknown:" + (alias?.key ?? raw.trim().normalize("NFC")),
  );
  return { alias, mapping, key };
}

// Bind refreshes to a submitted name. Never send a UUID, counter key or
// canonical username to the browser, or accept arbitrary status lookups.
export function receipt(raw: string) {
  const body = Buffer.from(
    JSON.stringify([raw, Date.now() + 1800000]),
  ).toString("base64url");
  return body + "." + digest("feedback:" + body);
}
export async function feedback(token: string) {
  const [body, mac] = token.split(".");
  if (
    !/^[a-f0-9]{64}$/.test(mac ?? "") ||
    !timingSafeEqual(Buffer.from(mac), Buffer.from(digest("feedback:" + body)))
  )
    return;
  const [name, expires] = JSON.parse(Buffer.from(body, "base64url").toString());
  if (expires <= Date.now()) return;
  const { key } = await resolve(name);
  const [row] = await db()
    .select({
      count: attempts.count,
      ms: sql<number>`ceil(extract(epoch from (${attempts.until}-clock_timestamp()))*1000)::integer`,
    })
    .from(attempts)
    .where(eq(attempts.key, key));
  if (row?.count && row.ms > 0) return { name: String(name), ...row };
}
export const fingerprint = (ticket: string) =>
  createHash("sha256").update(ticket).digest("hex");
export async function cancel(ticket: string) {
  await db()
    .delete(verification)
    .where(eq(verification.id, fingerprint(ticket)));
}
export async function login(raw: string, password: string, ip: string) {
  const result = await beginLogin(raw, password, ip);
  return result?.cookies ?? null;
}
export async function confirm(ticket: string, password: string, ip: string) {
  const [proof] = await db()
    .select()
    .from(verification)
    .where(eq(verification.id, fingerprint(ticket)));
  if (!proof) return null;
  const result = await beginLogin(proof.identifier, password, ip, ticket);
  return result?.failed ? null : result;
}
export async function beginLogin(
  raw: string,
  password: string,
  ip: string,
  ticket?: string,
): Promise<{ failed?: true; cookies?: string[]; challenge?: string } | null> {
  if (!isIP(ip) || !password || password.length > 128) return null;
  // Normalize IPv6 representations before counting requests.
  const address = isIP(ip) === 6 ? new URL(`http://[${ip}]`).hostname : ip;
  const network = await reserve("ip:" + address, 50);
  if (!network) return null;
  const { alias, mapping, key } = await resolve(raw);
  // Bound retention of expired account and IP counters on the small pilot.
  await db()
    .delete(attempts)
    .where(sql`${attempts.until} <= now()`);
  return db().transaction(async (tx) => {
    // The upsert holds the account row lock through password verification.
    // Only a committed failure can start the third-attempt countdown.
    const [identity] = await tx
      .insert(attempts)
      .values({ key, count: 0, until: sql`clock_timestamp()` })
      .onConflictDoUpdate({
        target: attempts.key,
        set: {
          count: sql`case when ${attempts.until} <= clock_timestamp() then 0 else ${attempts.count} end`,
        },
      })
      .returning();
    const failed = { failed: true } as const;
    if (identity.count >= failureLimit) return failed;
    async function fail() {
      const count = identity.count + 1;
      await tx
        .update(attempts)
        .set({
          count,
          ...((count === 1 || count === countdownStart) && {
            until: sql`clock_timestamp()+interval '30 minutes'`,
          }),
        })
        .where(eq(attempts.key, key));
      return failed;
    }
    if (!mapping || !alias) {
      await hashPassword(password);
      return fail();
    }
    // Serialize with the owner's reset/deactivate transaction.
    const [person] = await tx
      .select()
      .from(user)
      .where(eq(user.id, mapping.userId))
      .for("update");
    const limits = person && (await privileges(tx, person));
    const value = limits?.staff ? password : normalizePin(password);
    if (
      !limits ||
      (limits.staff && (alias.kind !== "username" || ticket)) ||
      (alias.kind === "username" && person.username !== alias.key) ||
      !validCredential(value, limits.staff)
    ) {
      await hashPassword(password);
      return fail();
    }
    const previous = limits.staff
      ? []
      : await tx
          .select()
          .from(session)
          .where(eq(session.userId, person.id))
          .for("update");
    const result = await auth(tx)
      .api.signInUsername({
        body: { username: person.username, password: value, rememberMe: true },
        returnHeaders: true,
      })
      .catch((error) => {
        if (error?.status === "UNAUTHORIZED") return null;
        throw error;
      });
    if (!result) return fail();
    const [issued] = await tx
      .update(session)
      .set({ expiresAt: new Date(Date.now() + limits.idle) })
      .where(
        and(
          eq(session.token, result.response.token),
          eq(session.userId, person.id),
        ),
      )
      .returning({ id: session.id });
    if (!issued) throw new Error("Session creation failed");
    await tx
      .update(attempts)
      .set({ count: sql`${attempts.count}-1` })
      .where(
        and(eq(attempts.key, network.key), eq(attempts.until, network.until)),
      );
    if (!limits.staff) {
      const now = Date.now();
      const live = previous.filter((row) => isLive(row, limits, now));
      if (live.length > 1) throw new Error("Identity upgrade required");
      if (ticket) {
        const [proof] = await tx
          .delete(verification)
          .where(eq(verification.id, fingerprint(ticket)))
          .returning();
        if (
          !proof ||
          proof.identifier !== person.username ||
          proof.expiresAt.getTime() <= now ||
          proof.value !== live[0]?.id
        ) {
          await tx.delete(session).where(eq(session.id, issued.id));
          return null;
        }
      } else if (live.length) {
        // Never commit a provisional session or send its cookies to the browser.
        await tx.delete(session).where(eq(session.id, issued.id));
        const challenge = randomBytes(32).toString("hex");
        await tx
          .delete(verification)
          .where(sql`${verification.expiresAt} <= now()`);
        await tx.insert(verification).values({
          id: fingerprint(challenge),
          identifier: person.username,
          value: live[0].id,
          expiresAt: new Date(now + 120000),
        });
        return { challenge };
      }
      for (const row of previous)
        await tx.delete(session).where(eq(session.id, row.id));
    }
    return { cookies: result.headers.getSetCookie() };
  });
}

function isLive(
  row: typeof session.$inferSelect,
  limits: ReturnType<typeof policy>,
  now: number,
) {
  return (
    row.expiresAt.getTime() > now &&
    row.updatedAt.getTime() + limits.idle > now &&
    row.createdAt.getTime() + limits.absolute > now
  );
}
export function currentIdentity(headers: Headers) {
  return withVerifiedIdentity(headers, async (_tx, actor) => actor);
}

// Keep session and user locks until the protected operation commits.
export async function withVerifiedIdentity<T>(
  headers: Headers,
  operation: (
    tx: Transaction,
    actor: {
      id: string;
      username: string;
      roles: (typeof userRoles.$inferSelect.role)[];
    },
  ) => Promise<T>,
) {
  const active = await auth(db()).api.getSession({
    headers,
    query: { disableCookieCache: true, disableRefresh: true },
  });
  if (!active) return null;
  return db().transaction(async (tx) => {
    const [person] = await tx
      .select()
      .from(user)
      .where(eq(user.id, active.user.id))
      .for("share");
    const limits = person && (await privileges(tx, person));
    const [row] = await tx
      .select()
      .from(session)
      .where(eq(session.id, active.session.id))
      .for("update");
    if (!row || row.userId !== active.user.id) return null;
    const now = Date.now();
    if (!limits || !isLive(row, limits, now)) {
      await tx.delete(session).where(eq(session.id, row.id));
      return null;
    }
    const expiresAt = new Date(
      Math.min(now + limits.idle, row.createdAt.getTime() + limits.absolute),
    );
    await tx
      .update(session)
      .set({ updatedAt: new Date(now), expiresAt })
      .where(eq(session.id, row.id));
    return operation(tx, {
      id: person.id,
      username: person.username,
      roles: limits.roles,
    });
  });
}

export async function logout(headers: Headers) {
  const api = auth(db()).api;
  const active = await api.getSession({ headers });
  if (active)
    await db().delete(session).where(eq(session.id, active.session.id));
  const result = await api.signOut({ headers, returnHeaders: true });
  return result.headers.getSetCookie();
}
