import "server-only";
import { and, eq } from "drizzle-orm";
import { recipients, work } from "../../db/schema/classroom";
import { DirectoryError, uuid, withClassroomRole } from "./directory";

export type StudentSelf = { studentId: string };
export type OwnAssignment = { assignmentId: string; exerciseVersionId: string };
export type OwnAttempt = { attemptId: string; exerciseVersionId: string } & (
  | { mode: "official"; assignmentId: string }
  | { mode: "practice"; assignmentId: null }
);

export function getStudentSelf(headers: Headers): Promise<StudentSelf> {
  return withClassroomRole(headers, "student", async (_tx, studentId) => ({
    studentId,
  }));
}

// Publication freezes the recipient. Changes to grants or membership must
// not remove historical access or give a new student access retroactively.
export function getOwnAssignment(
  headers: Headers,
  assignmentId: string,
): Promise<OwnAssignment> {
  return withClassroomRole(headers, "student", async (tx, studentId) => {
    const [row] = await tx
      .select({
        assignmentId: recipients.assignment,
        exerciseVersionId: recipients.version,
      })
      .from(recipients)
      .where(
        and(
          eq(recipients.student, studentId),
          eq(recipients.assignment, uuid(assignmentId)),
        ),
      );
    if (!row) throw new DirectoryError("NOT_FOUND");
    return row;
  });
}

export function getOwnAttempt(
  headers: Headers,
  attemptId: string,
): Promise<OwnAttempt> {
  return withClassroomRole<OwnAttempt>(
    headers,
    "student",
    async (tx, studentId) => {
      const [row] = await tx
        .select({
          attemptId: work.id,
          exerciseVersionId: work.version,
          assignmentId: work.assignment,
        })
        .from(work)
        .where(and(eq(work.student, studentId), eq(work.id, uuid(attemptId))));
      if (!row) throw new DirectoryError("NOT_FOUND");
      // The attempt_mode constraint binds mode to assignment nullability.
      // The composite FK binds an official attempt to this student's recipient.
      const { assignmentId } = row;
      return assignmentId === null
        ? { ...row, mode: "practice", assignmentId }
        : { ...row, mode: "official", assignmentId };
    },
  );
}
