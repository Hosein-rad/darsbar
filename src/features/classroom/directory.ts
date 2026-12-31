import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { user, userRoles } from "../../db/schema/auth";
import { classes, memberships, organizations } from "../../db/schema/classroom";
import { withVerifiedIdentity, type Transaction } from "../auth/service";
import { policy } from "../auth/policy";

export type OrganizationInput = { name: string; kind: "school" | "institute" };
export type ClassInput = { name: string; period?: string } & (
  | { organizationId: null }
  | { organizationId: string; grade: number; section: string }
  | { organizationId: string; code: string }
);
export type Membership = { classId: string; studentId: string };

export class DirectoryError extends Error {
  constructor(
    readonly code:
      | "UNAUTHENTICATED"
      | "FORBIDDEN"
      | "INVALID_INPUT"
      | "NOT_FOUND"
      | "INACTIVE"
      | "NOT_STUDENT"
      | "NOT_TEACHER"
      | "CONFLICT"
      | "UNAVAILABLE",
  ) {
    super(code);
  }
}

export async function withClassroomRole<T>(
  headers: Headers,
  role: "admin" | "teacher" | "student",
  operation: (tx: Transaction, actorId: string) => Promise<T>,
) {
  try {
    const result = await withVerifiedIdentity(headers, (tx, actor) => {
      if (!actor.roles.includes(role)) throw new DirectoryError("FORBIDDEN");
      return operation(tx, actor.id);
    });
    if (result === null) throw new DirectoryError("UNAUTHENTICATED");
    return result;
  } catch (error) {
    if (error instanceof DirectoryError) throw error;
    throw new DirectoryError("UNAVAILABLE");
  }
}

function admin<T>(
  headers: Headers,
  operation: (tx: Transaction) => Promise<T>,
) {
  return withClassroomRole(headers, "admin", operation);
}

export function fields(input: object, allowed: string[]) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !allowed.includes(key))
  )
    throw new DirectoryError("INVALID_INPUT");
}
function text(value: string) {
  if (typeof value !== "string" || !value.trim() || /\p{Cc}/u.test(value))
    throw new DirectoryError("INVALID_INPUT");
  return value.trim().normalize("NFC");
}
export function uuid(value: string) {
  if (
    typeof value !== "string" ||
    !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value)
  )
    throw new DirectoryError("INVALID_INPUT");
  return value;
}
function active<T extends { active: boolean }>(row: T | undefined) {
  if (!row) throw new DirectoryError("NOT_FOUND");
  if (!row.active) throw new DirectoryError("INACTIVE");
  return row;
}

// The schema has no unique directory keys. Serialize the short check/insert
// sections across admin sessions, including classes with no parent row.
async function lockCreation(tx: Transaction) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtext('darsbar.directory.create'))`,
  );
}

const orgFields = {
  id: organizations.id,
  kind: organizations.kind,
  name: organizations.name,
  active: organizations.active,
};
export function createOrganization(headers: Headers, input: OrganizationInput) {
  return admin(headers, async (tx) => {
    fields(input, ["name", "kind"]);
    const { kind } = input;
    const name = text(input.name);
    if (kind !== "school" && kind !== "institute")
      throw new DirectoryError("INVALID_INPUT");
    await lockCreation(tx);
    const [existing] = await tx
      .select({ id: organizations.id })
      .from(organizations)
      .where(
        and(
          eq(organizations.active, true),
          eq(organizations.kind, kind),
          eq(organizations.name, name),
        ),
      )
      .limit(1);
    if (existing) throw new DirectoryError("CONFLICT");
    // Explicit insert lists keep generated IDs and lifecycle fields out of grants.
    const { rows } = await tx.execute<{ id: string }>(sql`
      insert into ${organizations} (kind,name) values (${kind},${name}) returning id`);
    return organization(tx, rows[0].id);
  });
}

async function organization(
  tx: Transaction,
  id: string,
  lock: "share" | "update" = "share",
) {
  const [row] = await tx
    .select(orgFields)
    .from(organizations)
    .where(eq(organizations.id, uuid(id)))
    .for(lock);
  if (!row) throw new DirectoryError("NOT_FOUND");
  return row;
}
export function getOrganization(headers: Headers, id: string) {
  return admin(headers, (tx) => organization(tx, id));
}
export function deactivateOrganization(headers: Headers, id: string) {
  return admin(headers, async (tx) => {
    active(await organization(tx, id, "update"));
    const [child] = await tx
      .select({ id: classes.id })
      .from(classes)
      .where(and(eq(classes.organizationId, id), eq(classes.active, true)))
      .limit(1);
    if (child) throw new DirectoryError("CONFLICT");
    await tx
      .update(organizations)
      .set({ active: false })
      .where(eq(organizations.id, id));
  });
}

export function createClass(headers: Headers, input: ClassInput) {
  return admin(headers, async (tx) => {
    const base = ["name", "organizationId", "period"];
    fields(input, [...base, "grade", "section", "code"]);
    const { organizationId } = input;
    const name = text(input.name);
    const period = input.period === undefined ? null : text(input.period);
    await lockCreation(tx);
    const kind =
      organizationId === null
        ? null
        : active(await organization(tx, organizationId)).kind;
    let grade: number | null = null,
      section: string | null = null,
      code: string | null = null;
    if (kind === "school") {
      fields(input, [...base, "grade", "section"]);
      if (
        !("grade" in input) ||
        !Number.isInteger(input.grade) ||
        input.grade < 1 ||
        input.grade > 2147483647
      )
        throw new DirectoryError("INVALID_INPUT");
      grade = input.grade;
      section = text(input.section);
    } else if (kind === "institute") {
      fields(input, [...base, "code"]);
      if (!("code" in input)) throw new DirectoryError("INVALID_INPUT");
      code = text(input.code);
    } else fields(input, base);
    const [existing] = await tx
      .select({ id: classes.id })
      .from(classes)
      .where(
        and(
          eq(classes.active, true),
          sql`${classes.organizationId} is not distinct from ${organizationId}`,
          sql`${classes.period} is not distinct from ${period}`,
          code !== null
            ? eq(classes.code, code)
            : grade !== null && section !== null
              ? and(eq(classes.grade, grade), eq(classes.section, section))
              : eq(classes.name, name),
        ),
      )
      .limit(1);
    if (existing) throw new DirectoryError("CONFLICT");
    const { rows } = await tx.execute<{ id: string }>(sql`
      insert into ${classes} (name,organization_id,period,grade,section,code)
      values (${name},${organizationId},${period},${grade},${section},${code}) returning id`);
    return classroom(tx, rows[0].id);
  });
}

async function classroom(
  tx: Transaction,
  id: string,
  lock: "share" | "update" = "share",
) {
  const [row] = await tx
    .select()
    .from(classes)
    .where(eq(classes.id, uuid(id)))
    .for(lock);
  if (!row) throw new DirectoryError("NOT_FOUND");
  return row;
}
export function getClass(headers: Headers, id: string) {
  return admin(headers, (tx) => classroom(tx, id));
}
export function deactivateClass(headers: Headers, id: string) {
  return admin(headers, async (tx) => {
    active(await classroom(tx, id, "update"));
    const [member] = await tx
      .select({ id: memberships.student })
      .from(memberships)
      .where(eq(memberships.classId, id))
      .limit(1);
    if (member) throw new DirectoryError("CONFLICT");
    await tx.update(classes).set({ active: false }).where(eq(classes.id, id));
  });
}

// User IDs are opaque text, including pre-upgrade identities.
export function userKey(id: string) {
  if (text(id) !== id) throw new DirectoryError("INVALID_INPUT");
  return id;
}
export function studentClassIds(headers: Headers, studentId: string) {
  return admin(headers, async (tx) => {
    const rows = await tx
      .select({ id: memberships.classId })
      .from(memberships)
      .where(eq(memberships.student, userKey(studentId)))
      .orderBy(memberships.classId);
    return rows.map((row) => row.id);
  });
}
export async function requireParticipant(
  tx: Transaction,
  id: string,
  role: "teacher" | "student",
) {
  const [person] = await tx
    .select({ active: user.active, staff: user.staffCredential })
    .from(user)
    .where(eq(user.id, id))
    .for("share");
  active(person);
  const roles = (
    await tx
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, id))
  ).map((row) => row.role);
  if (!roles.includes(role) || policy(roles).staff !== person.staff)
    throw new DirectoryError(
      role === "student" ? "NOT_STUDENT" : "NOT_TEACHER",
    );
}
export async function requireActiveClass(tx: Transaction, id: string) {
  const group = active(await classroom(tx, id));
  if (group.organizationId)
    active(await organization(tx, group.organizationId));
  return group;
}
export function addMembership(headers: Headers, input: Membership) {
  return admin(headers, async (tx) => {
    fields(input, ["classId", "studentId"]);
    const student = userKey(input.studentId);
    const group = await requireActiveClass(tx, input.classId);
    await requireParticipant(tx, student, "student");
    const result = await tx.execute(sql`
      insert into ${memberships} (class_id,student_id) values (${group.id},${student})
      on conflict do nothing`);
    if (!result.rowCount) throw new DirectoryError("CONFLICT");
  });
}
export function removeMembership(headers: Headers, input: Membership) {
  return admin(headers, async (tx) => {
    fields(input, ["classId", "studentId"]);
    const [removed] = await tx
      .delete(memberships)
      .where(
        and(
          eq(memberships.classId, uuid(input.classId)),
          eq(memberships.student, userKey(input.studentId)),
        ),
      )
      .returning({ id: memberships.classId });
    if (!removed) throw new DirectoryError("NOT_FOUND");
  });
}
