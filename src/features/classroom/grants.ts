import "server-only";
import { and, eq, sql } from "drizzle-orm";
import type { Role } from "../../db/schema/auth";
import {
  classGrants,
  classes,
  grants,
  organizations,
} from "../../db/schema/classroom";
import { policy } from "../auth/policy";
import {
  DirectoryError,
  fields,
  requireActiveClass,
  uuid,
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

export type ClassGrant = { teacherId: string; classId: string };
function classPair(input: ClassGrant) {
  fields(input, ["teacherId", "classId"]);
  return { teacher: userKey(input.teacherId), classId: uuid(input.classId) };
}

export function grantClass(headers: Headers, input: ClassGrant) {
  return withClassroomRole(headers, "admin", async (tx) => {
    const targets = classPair(input);
    await requireParticipant(tx, targets.teacher, "teacher");
    await requireActiveClass(tx, targets.classId);
    const [created] = await tx
      .insert(classGrants)
      .values(targets)
      .onConflictDoNothing()
      .returning({ id: classGrants.classId });
    if (!created) throw new DirectoryError("CONFLICT");
  });
}

export function revokeClass(headers: Headers, input: ClassGrant) {
  return withClassroomRole(headers, "admin", async (tx) => {
    const { teacher, classId } = classPair(input);
    const [removed] = await tx
      .delete(classGrants)
      .where(
        and(eq(classGrants.teacher, teacher), eq(classGrants.classId, classId)),
      )
      .returning({ id: classGrants.classId });
    if (!removed) throw new DirectoryError("NOT_FOUND");
  });
}

function visibleClasses(teacher: string) {
  return and(
    eq(classGrants.teacher, teacher),
    eq(classes.active, true),
    sql`(${classes.organizationId} is null or ${organizations.active})`,
  );
}

export function teacherClasses(headers: Headers) {
  return withClassroomRole(headers, "teacher", (tx, teacher) =>
    tx
      .select({ id: classes.id, name: classes.name, period: classes.period })
      .from(classGrants)
      .innerJoin(classes, eq(classes.id, classGrants.classId))
      .leftJoin(organizations, eq(organizations.id, classes.organizationId))
      .where(visibleClasses(teacher))
      .orderBy(classes.id),
  );
}

export type StudentSelection = {
  classIds?: readonly string[];
  studentIds?: readonly string[];
  excludeStudentIds?: readonly string[];
};

function ids(values: readonly string[]) {
  if (!Array.isArray(values)) throw new DirectoryError("INVALID_INPUT");
  return new Set(Array.from(values, userKey));
}

// Keep empty authorized classes in the same snapshot as their roster.
export function eligibleStudentIds(
  headers: Headers,
  input: StudentSelection = {},
) {
  return withClassroomRole(headers, "teacher", async (tx, teacherId) => {
    fields(input, ["classIds", "studentIds", "excludeStudentIds"]);
    const selected =
      input.studentIds === undefined ? undefined : ids(input.studentIds);
    const excluded = ids(
      input.excludeStudentIds === undefined ? [] : input.excludeStudentIds,
    );
    const filter =
      input.classIds === undefined
        ? undefined
        : new Set([...ids(input.classIds)].map((id) => uuid(id).toLowerCase()));
    const visible = tx
      .select({ id: classes.id })
      .from(classGrants)
      .innerJoin(classes, eq(classes.id, classGrants.classId))
      .leftJoin(organizations, eq(organizations.id, classes.organizationId))
      .where(visibleClasses(teacherId));
    const { rows } = await tx.execute<{
      id: string | null;
      class_id: string | null;
      staff: boolean;
      roles: Role[];
    }>(sql`
with visible as (${visible}), paths as (
select visible.id as class_id,m.student_id from visible
left join class_memberships m on m.class_id=visible.id
union all
select null,student_id from teacher_student_grants where teacher_id=${teacherId}
)
select p.class_id,u.id,u.staff_credential as staff,json_agg(r.role) as roles
from paths p left join users u on u.id=p.student_id and u.active
left join user_roles r on r.user_id=u.id
group by p.class_id,u.id,u.staff_credential order by u.id`);
    const authorized = new Set(rows.map((row) => row.class_id));
    for (const id of filter ?? [])
      if (!authorized.has(id)) throw new DirectoryError("FORBIDDEN");
    const allowed = new Set<string>();
    for (const row of rows) {
      if (filter && (!row.class_id || !filter.has(row.class_id))) continue;
      if (
        row.id &&
        row.id !== teacherId &&
        row.roles.includes("student") &&
        policy(row.roles).staff === row.staff
      )
        allowed.add(row.id);
    }
    for (const id of [...(selected ?? []), ...excluded])
      if (!allowed.has(id)) throw new DirectoryError("FORBIDDEN");
    return [...allowed].filter(
      (id) => (!selected || selected.has(id)) && !excluded.has(id),
    );
  });
}
