import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { assignments, recipients, work } from "../../db/schema/classroom";
import { DirectoryError, userKey, uuid, withClassroomRole } from "./directory";

export type TeacherRecipient = {
  studentId: string;
  resultId: string | null;
};
export type TeacherAssignment = {
  assignmentId: string;
  exerciseVersionId: string;
  recipients: TeacherRecipient[];
};
export type TeacherResult = {
  assignmentId: string;
  exerciseVersionId: string;
  studentId: string;
  attemptId: string;
  score: string;
};

// A frozen recipient is specific to one assignment, even when teachers
// share a student and use the same exercise version in their classes.
const recipientOfAssignment = and(
  eq(recipients.assignment, assignments.id),
  eq(recipients.version, assignments.version),
);
const confirmedResult = and(
  eq(work.assignment, recipients.assignment),
  eq(work.version, recipients.version),
  eq(work.student, recipients.student),
  eq(work.mode, "official"),
  isNotNull(work.received),
);

// Keep the assignment visible with an empty roster, and keep recipients
// visible even when no confirmed result exists. Never consult live grants.
export function getTeacherAssignment(
  headers: Headers,
  assignmentId: string,
): Promise<TeacherAssignment> {
  return withClassroomRole(headers, "teacher", async (tx, teacherId) => {
    const rows = await tx
      .select({
        assignmentId: assignments.id,
        exerciseVersionId: assignments.version,
        studentId: recipients.student,
        resultId: work.id,
      })
      .from(assignments)
      .leftJoin(recipients, recipientOfAssignment)
      .leftJoin(work, confirmedResult)
      .where(
        and(
          eq(assignments.teacher, teacherId),
          eq(assignments.id, uuid(assignmentId)),
        ),
      )
      .orderBy(recipients.student);
    if (!rows.length) throw new DirectoryError("NOT_FOUND");
    return {
      assignmentId: rows[0].assignmentId,
      exerciseVersionId: rows[0].exerciseVersionId,
      recipients: rows.flatMap(({ studentId, resultId }) =>
        studentId === null ? [] : [{ studentId, resultId }],
      ),
    };
  });
}

export function getTeacherRecipient(
  headers: Headers,
  assignmentId: string,
  studentId: string,
): Promise<TeacherRecipient> {
  return withClassroomRole(headers, "teacher", async (tx, teacherId) => {
    const [row] = await tx
      .select({ studentId: recipients.student, resultId: work.id })
      .from(assignments)
      .innerJoin(recipients, recipientOfAssignment)
      .leftJoin(work, confirmedResult)
      .where(
        and(
          eq(assignments.teacher, teacherId),
          eq(assignments.id, uuid(assignmentId)),
          eq(recipients.student, userKey(studentId)),
        ),
      );
    if (!row) throw new DirectoryError("NOT_FOUND");
    return row;
  });
}

export function getTeacherResult(
  headers: Headers,
  attemptId: string,
): Promise<TeacherResult> {
  return withClassroomRole(headers, "teacher", async (tx, teacherId) => {
    const [row] = await tx
      .select({
        assignmentId: assignments.id,
        exerciseVersionId: assignments.version,
        studentId: recipients.student,
        attemptId: work.id,
        score: work.score,
      })
      .from(assignments)
      .innerJoin(recipients, recipientOfAssignment)
      .innerJoin(work, confirmedResult)
      .where(
        and(eq(assignments.teacher, teacherId), eq(work.id, uuid(attemptId))),
      );
    if (!row || row.score === null) throw new DirectoryError("NOT_FOUND");
    return { ...row, score: row.score };
  });
}
