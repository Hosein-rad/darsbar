import { randomBytes, randomUUID } from "node:crypto";
import { sql, TransactionRollbackError } from "drizzle-orm";
import { expect, test, vi } from "vitest";
import { requireDisposable } from "../scripts/local";
import * as database from "../src/db";
import type { Role } from "../src/db/schema/auth";
import { manage, provision } from "../src/features/auth/owner";
import { login, logout } from "../src/features/auth/service";
import {
  getOwnAssignment,
  getOwnAttempt,
  getStudentSelf,
} from "../src/features/classroom/student";

vi.mock("server-only", () => ({}));

// The classroom harness already seeded an official result and private practice
// for s1 and revoked the teacher grants. Never create or grade attempts here.
test.skipIf(!process.env.TEST_RUNTIME_URL)(
  "student reads require the current session and the exact recipient or attempt owner",
  async () => {
    requireDisposable();
    const owner = database.db();
    const role = sql.identifier("self_" + randomBytes(8).toString("hex"));
    const denied = (request: Promise<unknown>, code: string) =>
      expect(request).rejects.toMatchObject({ code });
    try {
      await owner.transaction(async (tx) => {
        vi.spyOn(database, "db").mockReturnValue(
          Object.assign(tx, { $client: owner.$client }),
        );
        const seed = async (name: string, roles: Role[]) => {
          const { id, secret } = await provision(name, roles);
          if (!id || !secret) throw new Error("Fixture provisioning failed");
          return { id, name, secret };
        };
        const peer = await seed("p.self", ["student"]);
        const teacher = await seed("t.self", ["teacher"]);
        const staff = await seed("a.self", ["admin", "teacher"]);
        const mixed = await seed("m.self", ["student", "teacher"]);
        const {
          rows: [official],
        } = await tx.execute<{
          id: string;
          assignment_id: string;
          exercise_version_id: string;
        }>(sql`select id,assignment_id,exercise_version_id from exercise_attempts
          where student_id='s1' and mode='official' and received_at is not null`);
        const {
          rows: [practice],
        } = await tx.execute<{ id: string }>(sql`
          select id from exercise_attempts where student_id='s1' and mode='practice'
          and exercise_version_id=${official.exercise_version_id} limit 1`);
        // Same exercise version, different assignment and recipients.
        const {
          rows: [other],
        } = await tx.execute<{ assignment_id: string }>(sql`
          insert into assignment_recipients (assignment_id,exercise_version_id,student_id)
          select id,exercise_version_id,s from assignments
          cross join unnest(array[${peer.id},${mixed.id}]::text[]) as s
          where teacher_id='t2' and exercise_version_id=${official.exercise_version_id}
          returning assignment_id`);
        expect(other.assignment_id).not.toBe(official.assignment_id);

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
          sql`grant select(student_id,assignment_id,exercise_version_id) on assignment_recipients to ${role}`,
        );
        await tx.execute(
          sql`grant select(id,student_id,assignment_id,exercise_version_id) on exercise_attempts to ${role}`,
        );

        // Replace the synthetic placeholder hash inside this rollback only.
        const name = "s.fixture1";
        const secret = await manage(name, "reset");
        if (!secret) throw new Error("Fixture reset failed");
        const restricted = () => tx.execute(sql`set local role ${role}`);
        await restricted();
        for (const query of [
          sql`select teacher_id from assignments`,
          sql`select score from exercise_attempts`,
          sql`select correct_choice from question_versions`,
          sql`select * from attempt_answers`,
          sql`select * from teacher_student_grants`,
          sql`select * from class_memberships`,
          sql`delete from assignment_recipients where false`,
          sql`update exercise_attempts set score=0 where false`,
        ])
          await expect(
            tx.transaction((t) => t.execute(query)),
          ).rejects.toMatchObject({ cause: { code: "42501" } });

        const signIn = async (person: { name: string; secret: string }) => {
          const cookies = await login(
            person.name,
            person.secret,
            "192.0.2.199",
          );
          if (!cookies?.length) throw new Error("Fixture login failed");
          return new Headers({
            cookie: cookies.map((v) => v.split(";")[0]).join("; "),
          });
        };
        const student = await signIn({ name, secret });
        const another = await signIn(peer);
        const dual = await signIn(mixed);
        const assignment = {
          assignmentId: official.assignment_id,
          exerciseVersionId: official.exercise_version_id,
        };
        expect(await getStudentSelf(student)).toStrictEqual({
          studentId: "s1",
        });
        expect(
          await getOwnAssignment(student, official.assignment_id),
        ).toStrictEqual(assignment);
        expect(await getOwnAttempt(student, official.id)).toStrictEqual({
          ...assignment,
          attemptId: official.id,
          mode: "official",
        });
        expect(await getOwnAttempt(student, practice.id)).toStrictEqual({
          attemptId: practice.id,
          exerciseVersionId: official.exercise_version_id,
          assignmentId: null,
          mode: "practice",
        });
        const rejectAll = async (headers: Headers, code: string) => {
          await denied(getStudentSelf(headers), code);
          await denied(getOwnAssignment(headers, official.assignment_id), code);
          await denied(getOwnAttempt(headers, official.id), code);
          await denied(getOwnAttempt(headers, practice.id), code);
        };
        await rejectAll(
          new Headers({ "x-student-id": "s1" }),
          "UNAUTHENTICATED",
        );
        await rejectAll(await signIn(teacher), "FORBIDDEN");
        await rejectAll(await signIn(staff), "FORBIDDEN");
        for (const [session, id] of [
          [another, peer.id],
          [dual, mixed.id],
        ] as const) {
          session.set("x-student-id", "s1");
          expect(await getStudentSelf(session)).toStrictEqual({
            studentId: id,
          });
          expect(
            await getOwnAssignment(session, other.assignment_id),
          ).toStrictEqual({ ...assignment, assignmentId: other.assignment_id });
          await denied(
            getOwnAssignment(session, official.assignment_id),
            "NOT_FOUND",
          );
          await denied(getOwnAttempt(session, official.id), "NOT_FOUND");
          await denied(getOwnAttempt(session, practice.id), "NOT_FOUND");
        }
        await denied(
          getOwnAssignment(student, other.assignment_id),
          "NOT_FOUND",
        );
        for (const read of [getOwnAssignment, getOwnAttempt]) {
          await denied(read(student, randomUUID()), "NOT_FOUND");
          for (const bad of ["", "not-a-uuid", null, { studentId: "s1" }])
            await denied(read(student, bad as string), "INVALID_INPUT");
        }
        await tx.execute(sql`reset role`);
        await tx.execute(
          sql`delete from user_roles where user_id=${mixed.id} and role='student'`,
        );
        await tx.execute(
          sql`update sessions set expires_at=now()-interval '1 minute' where user_id=${peer.id}`,
        );
        await restricted();
        await rejectAll(dual, "FORBIDDEN");
        await rejectAll(another, "UNAUTHENTICATED");
        await logout(student);
        await rejectAll(student, "UNAUTHENTICATED");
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
