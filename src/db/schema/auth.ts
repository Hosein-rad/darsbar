import {
  boolean,
  check,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const id = () => text("id").primaryKey();
const date = (name: string) => timestamp(name, { withTimezone: true });
const audit = () => ({
  createdAt: date("created_at").notNull().defaultNow(),
  updatedAt: date("updated_at").notNull().defaultNow(),
});

export const user = pgTable(
  "users",
  {
    id: id(),
    name: text("name").notNull(),
    username: text("username").unique().notNull(),
    displayUsername: text("display_username"),
    email: text("email").unique().notNull(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    active: boolean("active").notNull().default(true),
    staffCredential: boolean("staff_credential").notNull(),
    ...audit(),
  },
  (t) => [
    check("normalized_username", sql`${t.username} = lower(${t.username})`),
  ],
);

const owner = () =>
  text("user_id")
    .notNull()
    .references(() => user.id);
export const account = pgTable(
  "accounts",
  {
    id: id(),
    userId: owner(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    password: text("password").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: date("access_token_expires_at"),
    refreshTokenExpiresAt: date("refresh_token_expires_at"),
    scope: text("scope"),
    ...audit(),
  },
  (t) => [
    uniqueIndex("one_credential").on(t.userId),
    check("credential_only", sql`${t.providerId} = 'credential'`),
  ],
);
export const session = pgTable(
  "sessions",
  {
    id: id(),
    userId: owner(),
    token: text("token").unique().notNull(),
    expiresAt: date("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    ...audit(),
  },
  (t) => [index("session_owner").on(t.userId)],
);
export const verification = pgTable("verifications", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: date("expires_at").notNull(),
  ...audit(),
});
export const roleNames = ["student", "teacher", "admin"] as const;
export type Role = (typeof roleNames)[number];
export const roles = pgTable(
  "roles",
  { name: text("name", { enum: roleNames }).primaryKey() },
  (t) => [check("pilot_role", sql`${t.name} in ('student','teacher','admin')`)],
);
export const userRoles = pgTable(
  "user_roles",
  {
    userId: owner(),
    role: text("role", { enum: roleNames })
      .notNull()
      .references(() => roles.name),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
);
export const attempts = pgTable("login_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  until: date("until").notNull(),
});
