import { randomBytes, randomUUID } from "node:crypto";
import { sql, TransactionRollbackError } from "drizzle-orm";
import { expect, test, vi } from "vitest";
import { requireDisposable } from "../scripts/local";
import * as database from "../src/db";
import { manage, provision } from "../src/features/auth/owner";
import { login, logout } from "../src/features/auth/service";
import {
  getTeacherAssignment,
  getTeacherRecipient,
  getTeacherResult,
} from "../src/features/classroom/teacher";

import {
  addMembership,
  removeMembership,
  type DirectoryError,
} from "../src/features/classroom/directory";
import {
  grantClass,
  revokeClass,
  revokeStudent,
  eligibleStudentIds,
  teacherClasses,
} from "../src/features/classroom/grants";
import {
  getOwnAssignment,
  getOwnAttempt,
} from "../src/features/classroom/student";

vi.mock("server-only", () => ({}));

test.skipIf(!process.env.TEST_RUNTIME_URL)(
  "teacher review follows ownership and frozen recipients after roster and grant changes",
  async () => {
    requireDisposable();
    const owner = database.db();
    const role = sql.identifier("review_" + randomBytes(8).toString("hex"));
    const denied = (
      request: Promise<unknown>,
      code: DirectoryError["code"] = "NOT_FOUND",
    ) => expect(request).rejects.toMatchObject({ code });
    try {
      await owner.transaction(async (tx) => {
        vi.spyOn(database, "db").mockReturnValue(
          Object.assign(tx, { $client: owner.$client }),
        );
        await tx.execute(
          sql`create role ${role} nologin nosuperuser noinherit nocreatedb nocreaterole nobypassrls`,
        );
        await tx.execute(sql`grant usage on schema public to ${role}`);
        await tx.execute(
          sql`grant select on users,user_roles,roles,accounts,login_identifiers to ${role}`,
        );
        await tx.execute(sql`grant update(updated_at) on users to ${role}`);
        await tx.execute(
          sql`grant select,insert,update,delete on sessions,login_limits to ${role}`,
        );
        await tx.execute(
          sql`grant select(id,teacher_id,exercise_version_id) on assignments to ${role}`,
        );
        await tx.execute(
          sql`grant select(assignment_id,exercise_version_id,student_id) on assignment_recipients to ${role}`,
        );
        await tx.execute(
          sql`grant select(id,assignment_id,exercise_version_id,student_id,mode,received_at,score) on exercise_attempts to ${role}`,
        );

        // Give the harness teachers real sessions inside the rollback only.
        await tx.execute(sql`insert into accounts(id,user_id,account_id,provider_id,password)
          select gen_random_uuid()::text,id,id,'credential',gen_random_uuid()::text
          from users where id in ('t1','t2')`);
        await tx.execute(sql`insert into user_roles values ('t2','admin')`);
        const first = await manage("t.fixture1", "reset");
        const second = await manage("t.fixture2", "reset");
        const recipientSecret = await manage("s.fixture1", "reset");
        const student = await provision("s.review", ["student"]);
        if (!student.id) throw new Error("Missing peer");
        const admin = await provision("a.review", ["admin"]);
        const {
          rows: [official],
        } = await tx.execute<{
          id: string;
          assignment_id: string;
          exercise_version_id: string;
        }>(sql`
          select id,assignment_id,exercise_version_id from exercise_attempts
          where student_id='s1' and mode='official'`);
        const {
          rows: [practice],
        } = await tx.execute<{ id: string }>(sql`
          insert into exercise_attempts(student_id,exercise_version_id,mode,received_at,score)
          values ('s1',${official.exercise_version_id},'practice',now(),17) returning id`);
        const {
          rows: [overlap],
        } = await tx.execute<{ id: string }>(sql`
          select id from assignments where teacher_id='t2' and exercise_version_id=${official.exercise_version_id}`);
        const {
          rows: [version],
        } = await tx.execute<{ id: string }>(sql`
          select id from exercise_versions where title='Diagnostic'`);
        const other = randomUUID(),
          zero = randomUUID(),
          pending = randomUUID(),
          group = randomUUID();
        await tx.execute(
          sql`insert into teacher_student_grants values ('t1','s1'),('t2','s1')`,
        );
        await tx.execute(
          sql`insert into classes(id,name) values (${group},'Review')`,
        );
        await tx.execute(
          sql`insert into class_memberships(class_id,student_id) values (${group},'s1')`,
        );
        // Same student on another version, same version with another recipient.
        await tx.execute(sql`insert into assignments(id,teacher_id,exercise_version_id,opens_at,start_closes_at,receipt_closes_at)
          values (${other},'t2',${version.id},now()-interval '5 days',now()-interval '4 days',now()-interval '1 day')`);
        await tx.execute(
          sql`insert into assignment_recipients values (${other},${version.id},'s1')`,
        );
        await tx.execute(sql`insert into exercise_attempts(id,student_id,exercise_version_id,assignment_id,mode,started_at,received_at,score)
          values (${zero},'s1',${version.id},${other},'official',now()-interval '5 days',now()-interval '4 days',0)`);

        const restricted = () => tx.execute(sql`set local role ${role}`);
        await restricted();
        for (const query of [
          sql`select * from class_memberships`,
          sql`select * from classes`,
          sql`select * from teacher_student_grants`,
          sql`select * from attempt_answers`,
          sql`select correct_choice from question_versions`,
          sql`select started_at from exercise_attempts`,
          sql`delete from assignment_recipients where false`,
          sql`update exercise_attempts set score=0 where false`,
          sql`update assignments set teacher_id='t1' where false`,
        ])
          await expect(
            tx.transaction((t) => t.execute(query)),
          ).rejects.toMatchObject({ cause: { code: "42501" } });
        const signIn = async (name: string, secret?: string) => {
          if (!secret) throw new Error("Missing fixture credential");
          const cookies = await login(name, secret, "192.0.2.201");
          if (!cookies?.length) throw new Error("Fixture login failed");
          return new Headers({
            cookie: cookies.map((v) => v.split(";")[0]).join("; "),
          });
        };
        const teacher = await signIn("t.fixture1", first);
        const mixed = await signIn("t.fixture2", second);
        const assignment = official.assignment_id;
        const rejectReview = async (
          headers: Headers,
          code: DirectoryError["code"],
        ) => {
          await denied(getTeacherAssignment(headers, assignment), code);
          await denied(getTeacherRecipient(headers, assignment, "s1"), code);
          await denied(getTeacherResult(headers, official.id), code);
        };
        await rejectReview(
          new Headers({ "x-teacher-id": "t1" }),
          "UNAUTHENTICATED",
        );
        const peer = await signIn("s.review", student.secret);
        const recipientSession = await signIn("s.fixture1", recipientSecret);
        await rejectReview(peer, "FORBIDDEN");
        await rejectReview(await signIn("a.review", admin.secret), "FORBIDDEN");
        mixed.set("x-teacher-id", "t1");
        await rejectReview(mixed, "NOT_FOUND");
        await denied(getTeacherAssignment(teacher, other));
        await denied(getTeacherRecipient(teacher, other, "s1"));
        await denied(getTeacherResult(teacher, zero));
        await denied(getTeacherAssignment(teacher, overlap.id));
        await denied(getTeacherResult(teacher, randomUUID()));
        await denied(getTeacherAssignment(teacher, "bad"), "INVALID_INPUT");
        await denied(
          getTeacherRecipient(teacher, assignment, " "),
          "INVALID_INPUT",
        );
        await denied(getTeacherResult(teacher, "bad"), "INVALID_INPUT");
        for (const actor of [teacher, mixed])
          await denied(getTeacherResult(actor, practice.id));
        expect(await getTeacherResult(mixed, zero)).toStrictEqual({
          assignmentId: other,
          exerciseVersionId: version.id,
          studentId: "s1",
          attemptId: zero,
          score: "0.000",
        });
        expect(
          (await getTeacherAssignment(mixed, overlap.id)).recipients,
        ).toEqual([]);
        const review = async () => {
          const recipient = { studentId: "s1", resultId: official.id };
          expect(await getTeacherAssignment(teacher, assignment)).toStrictEqual(
            {
              assignmentId: assignment,
              exerciseVersionId: official.exercise_version_id,
              recipients: [recipient],
            },
          );
          expect(
            await getTeacherRecipient(teacher, assignment, "s1"),
          ).toStrictEqual(recipient);
          await denied(getTeacherRecipient(teacher, assignment, "s2"));
          expect(await getTeacherResult(teacher, official.id)).toStrictEqual({
            assignmentId: assignment,
            exerciseVersionId: official.exercise_version_id,
            studentId: "s1",
            attemptId: official.id,
            score: "14.000",
          });
        };
        await review();
        await tx.execute(sql`reset role`);
        // Switch from login + historical review to the combined classroom services.
        // Keep credential reads and provisioning out of this phase.
        await tx.execute(
          sql`revoke select on accounts,login_identifiers,roles from ${role}`,
        );
        await tx.execute(
          sql`revoke select,insert,update,delete on login_limits from ${role}`,
        );
        await tx.execute(sql`revoke insert,update on sessions from ${role}`);
        await tx.execute(
          sql`grant update(updated_at,expires_at) on sessions to ${role}`,
        );
        await tx.execute(
          sql`grant select,update(active) on classes to ${role}`,
        );
        await tx.execute(
          sql`grant select(id,kind,name,active),update(active) on organizations to ${role}`,
        );
        await tx.execute(
          sql`grant select(class_id,student_id),insert(class_id,student_id),delete on class_memberships to ${role}`,
        );
        await tx.execute(
          sql`grant select,insert,delete on teacher_class_grants to ${role}`,
        );
        await tx.execute(
          sql`grant select,delete on teacher_student_grants to ${role}`,
        );
        await restricted();
        for (const query of [
          sql`select password from accounts where false`,
          sql`select * from login_identifiers where false`,
          sql`update sessions set token=token where false`,
          sql`update users set active=false where false`,
          sql`delete from user_roles where false`,
          sql`select correct_choice from question_versions where false`,
          sql`update exercise_attempts set score=0 where false`,
          sql`delete from assignment_recipients where false`,
          sql`update teacher_class_grants set teacher_id='t2' where false`,
          sql`delete from classes where false`,
        ])
          await expect(
            tx.transaction((t) => t.execute(query)),
          ).rejects.toMatchObject({ cause: { code: "42501" } });
        const access = { teacherId: "t1", classId: group };
        const member = { classId: group, studentId: "s1" };
        const roster = () => eligibleStudentIds(teacher, { classIds: [group] });
        const verifyHistory = async () => {
          await review();
          await rejectReview(mixed, "NOT_FOUND");
          await denied(getTeacherResult(teacher, practice.id));
          expect(
            await getOwnAssignment(recipientSession, assignment),
          ).toStrictEqual({
            assignmentId: assignment,
            exerciseVersionId: official.exercise_version_id,
          });
          expect(
            await getOwnAttempt(recipientSession, official.id),
          ).toStrictEqual({
            attemptId: official.id,
            assignmentId: assignment,
            exerciseVersionId: official.exercise_version_id,
            mode: "official",
          });
          await denied(getOwnAssignment(peer, assignment));
          await denied(getOwnAttempt(peer, official.id));
        };
        peer.set("x-student-id", "s1");
        expect(await eligibleStudentIds(teacher)).toEqual(["s1"]);
        await denied(roster(), "FORBIDDEN");
        await denied(grantClass(teacher, access), "FORBIDDEN");
        await grantClass(mixed, access);
        expect(await roster()).toEqual(["s1"]);
        expect(await eligibleStudentIds(teacher)).toEqual(["s1"]);
        expect(await teacherClasses(mixed)).toEqual([]);
        await denied(
          eligibleStudentIds(mixed, { classIds: [group] }),
          "FORBIDDEN",
        );
        await revokeStudent(mixed, { teacherId: "t1", studentId: "s1" });
        expect(await eligibleStudentIds(teacher)).toEqual(["s1"]);
        await verifyHistory();
        await removeMembership(mixed, member);
        expect(await roster()).toEqual([]);
        await addMembership(mixed, { ...member, studentId: student.id });
        expect(await roster()).toEqual([student.id]);
        await denied(
          eligibleStudentIds(teacher, { studentIds: ["s1"] }),
          "FORBIDDEN",
        );
        await verifyHistory();
        await revokeClass(mixed, access);
        await denied(roster(), "FORBIDDEN");
        expect(await eligibleStudentIds(teacher)).toEqual([]);
        await verifyHistory();
        await tx.execute(sql`reset role`);
        await tx.execute(
          sql`insert into assignment_recipients values (${overlap.id},${official.exercise_version_id},'s2')`,
        );
        await tx.execute(sql`insert into exercise_attempts(id,student_id,exercise_version_id,assignment_id,mode)
          values (${pending},'s2',${official.exercise_version_id},${overlap.id},'official')`);
        await restricted();
        await review();
        await rejectReview(mixed, "NOT_FOUND");
        await denied(getTeacherRecipient(mixed, overlap.id, "s1"));
        expect(
          await getTeacherRecipient(mixed, overlap.id, "s2"),
        ).toStrictEqual({ studentId: "s2", resultId: null });
        await denied(getTeacherResult(mixed, pending));
        await tx.execute(sql`reset role`);
        await tx.execute(
          sql`delete from user_roles where user_id='t2' and role='teacher'`,
        );
        await restricted();
        await denied(getTeacherResult(mixed, zero), "FORBIDDEN");
        await logout(teacher);
        await rejectReview(teacher, "UNAUTHENTICATED");
        tx.rollback();
      });
    } catch (error) {
      if (!(error instanceof TransactionRollbackError)) throw error;
    } finally {
      vi.restoreAllMocks();
      await owner.$client.end();
    }
  },
  60000,
);
