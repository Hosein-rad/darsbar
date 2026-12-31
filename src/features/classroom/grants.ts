import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { user, userRoles, type Role } from "../../db/schema/auth";
import { grants } from "../../db/schema/classroom";
import { policy } from "../auth/policy";
import {
  DirectoryError,
  fields,
  requireParticipant,
  userKey,
  withClassroomRole,
} from "./directory";

export type StudentGrant = { teacherId: string; studentId: string };

function pair(input: StudentGrant) {
  fields(input, ["teacherId", "studentId"]);
  const teacher = userKey(input.teacherId);
  const student = userKey(input.studentId);
  if (teacher === student) throw new DirectoryError("INVALID_INPUT");
  return { teacher, student };
}

export function grantStudent(headers: Headers, input: StudentGrant) {
  return withClassroomRole(headers, "admin", async (tx) => {
    const targets = pair(input);
    await requireParticipant(tx, targets.teacher, "teacher");
    await requireParticipant(tx, targets.student, "student");
    const [created] = await tx
      .insert(grants)
      .values(targets)
      .onConflictDoNothing()
      .returning({ student: grants.student });
    if (!created) throw new DirectoryError("CONFLICT");
  });
}

export function revokeStudent(headers: Headers, input: StudentGrant) {
  return withClassroomRole(headers, "admin", async (tx) => {
    // Allow cleanup even if a participant was disabled or lost their role.
    const { teacher, student } = pair(input);
    const [removed] = await tx
      .delete(grants)
      .where(and(eq(grants.teacher, teacher), eq(grants.student, student)))
      .returning({ student: grants.student });
    if (!removed) throw new DirectoryError("NOT_FOUND");
  });
}

export type StudentSelection = {
  studentIds?: readonly string[];
  excludeStudentIds?: readonly string[];
};

function ids(values: readonly string[]) {
  if (!Array.isArray(values)) throw new DirectoryError("INVALID_INPUT");
  return new Set(Array.from(values, userKey));
}

// No teacher-class relation exists. Neither discovery nor selection reads
// memberships. An explicit selection must still be eligible in its entirety.
export function eligibleStudentIds(
  headers: Headers,
  input: StudentSelection = {},
) {
  return withClassroomRole(headers, "teacher", async (tx, teacherId) => {
    fields(input, ["studentIds", "excludeStudentIds"]);
    const selected =
      input.studentIds === undefined ? undefined : ids(input.studentIds);
    const excluded = ids(
      input.excludeStudentIds === undefined ? [] : input.excludeStudentIds,
    );
    const rows = await tx
      .select({
        id: user.id,
        staff: user.staffCredential,
        roles: sql<Role[]>`json_agg(${userRoles.role})`,
      })
      .from(grants)
      .innerJoin(user, eq(user.id, grants.student))
      .innerJoin(userRoles, eq(userRoles.userId, user.id))
      .where(and(eq(grants.teacher, teacherId), eq(user.active, true)))
      .groupBy(user.id, user.staffCredential)
      .orderBy(user.id);
    const eligible = rows
      .filter(
        (row) =>
          row.roles.includes("student") &&
          policy(row.roles).staff === row.staff,
      )
      .map((row) => row.id);
    const allowed = new Set(eligible);
    for (const id of [...(selected ?? []), ...excluded]) {
      if (!allowed.has(id)) throw new DirectoryError("FORBIDDEN");
    }
    return eligible.filter(
      (id) => (!selected || selected.has(id)) && !excluded.has(id),
    );
  });
}
