import { randomBytes, randomUUID } from "node:crypto";
import { sql, TransactionRollbackError } from "drizzle-orm";
import { expect, test, vi } from "vitest";
import { requireDisposable } from "../scripts/local";
import * as database from "../src/db";
import type { Role } from "../src/db/schema/auth";
import { provision, manage } from "../src/features/auth/owner";
import { login, logout } from "../src/features/auth/service";
import {
  eligibleStudentIds,
  grantStudent,
  revokeStudent,
  type StudentSelection,
} from "../src/features/classroom/grants";

vi.mock("server-only", () => ({}));

// The disposable classroom harness seeds the historical assignment and score.
test.skipIf(!process.env.TEST_RUNTIME_URL)(
  "explicit teacher grants without affiliation or result access",
  async () => {
    requireDisposable();
    const owner = database.db();
    const role = sql.identifier("grants_" + randomBytes(8).toString("hex"));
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
        const admin = await seed("a.grants", ["admin"]);
        const first = await seed("f.grants", ["teacher"]);
        const second = await seed("b.grants", ["teacher", "admin"]);
        const shared = await seed("s.grants", ["student"]);
        const other = await seed("o.grants", ["student"]);
        const inactive = await seed("i.grants", ["student"]);
        await manage(inactive.name, "disable");
        const history = async () =>
          (
            await tx.execute(sql`
        select r.assignment_id,r.student_id,a.score from assignment_recipients r
        join exercise_attempts a on a.assignment_id=r.assignment_id and a.student_id=r.student_id
        where r.student_id='s1'`)
          ).rows;
        const before = await history();
        expect(before).toHaveLength(1);
        const left = randomUUID(),
          right = randomUUID();
        await tx.execute(
          sql`insert into classes(id,name) values (${left},'Same'),(${right},'Same')`,
        );
        await tx.execute(sql`insert into class_memberships(class_id,student_id) values
        (${left},${shared.id}),(${right},${shared.id}),(${right},${other.id})`);

        // Match the existing auth permissions, adding only the current grant pair.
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
          sql`grant select,insert,delete on teacher_student_grants to ${role}`,
        );
        const restricted = () => tx.execute(sql`set local role ${role}`);
        await restricted();
        for (const query of [
          sql`select * from classes`,
          sql`select * from organizations`,
          sql`select * from class_memberships`,
          sql`select * from assignment_recipients`,
          sql`select * from exercise_attempts`,
          sql`update teacher_student_grants set student_id=student_id where false`,
          sql`delete from user_roles where false`,
        ])
          await expect(
            tx.transaction((t) => t.execute(query)),
          ).rejects.toMatchObject({ cause: { code: "42501" } });
        const signIn = async (person: typeof admin) => {
          const cookies = await login(
            person.name,
            person.secret,
            "192.0.2.198",
          );
          if (!cookies?.length) throw new Error("Fixture login failed");
          return new Headers({
            cookie: cookies.map((v) => v.split(";")[0]).join("; "),
          });
        };
        const ownerSession = await signIn(admin);
        const teacher = await signIn(first);
        const mixed = await signIn(second);
        const student = await signIn(shared);
        const pair = { teacherId: first.id, studentId: shared.id };
        const alternate = { teacherId: second.id, studentId: other.id };
        const anonymous = new Headers({ "x-actor-id": admin.id });
        for (const actor of [anonymous, student, teacher]) {
          const code = actor === anonymous ? "UNAUTHENTICATED" : "FORBIDDEN";
          await denied(grantStudent(actor, pair), code);
          await denied(revokeStudent(actor, pair), code);
        }
        await denied(eligibleStudentIds(anonymous), "UNAUTHENTICATED");
        for (const actor of [student, ownerSession])
          await denied(eligibleStudentIds(actor), "FORBIDDEN");
        expect(await eligibleStudentIds(teacher)).toEqual([]);
        await denied(
          grantStudent(ownerSession, { ...pair, teacherId: admin.id }),
          "NOT_TEACHER",
        );
        await denied(
          grantStudent(ownerSession, { ...pair, studentId: second.id }),
          "NOT_STUDENT",
        );
        await denied(
          grantStudent(ownerSession, { ...pair, studentId: inactive.id }),
          "INACTIVE",
        );
        await denied(
          grantStudent(ownerSession, { ...pair, studentId: randomUUID() }),
          "NOT_FOUND",
        );
        await denied(
          grantStudent(ownerSession, { ...pair, studentId: first.id }),
          "INVALID_INPUT",
        );
        await denied(
          grantStudent(ownerSession, { ...pair, studentId: " " }),
          "INVALID_INPUT",
        );
        await grantStudent(ownerSession, pair);
        await denied(grantStudent(ownerSession, pair), "CONFLICT");
        await grantStudent(mixed, { ...pair, teacherId: second.id });
        await grantStudent(ownerSession, alternate);
        await denied(revokeStudent(teacher, pair), "FORBIDDEN");
        expect(await eligibleStudentIds(teacher)).toEqual([shared.id]);
        expect(await eligibleStudentIds(mixed)).toEqual(
          [shared.id, other.id].sort(),
        );
        expect(
          await eligibleStudentIds(mixed, {
            studentIds: [shared.id, shared.id, other.id],
            excludeStudentIds: [other.id],
          }),
        ).toEqual([shared.id]);
        expect(await eligibleStudentIds(mixed, { studentIds: [] })).toEqual([]);
        for (const id of [other.id, randomUUID()]) {
          await denied(
            eligibleStudentIds(teacher, { studentIds: [shared.id, id] }),
            "FORBIDDEN",
          );
          await denied(
            eligibleStudentIds(teacher, { excludeStudentIds: [id] }),
            "FORBIDDEN",
          );
        }
        for (const filter of [
          { teacherId: second.id },
          { classId: left },
          { classId: randomUUID() },
          { className: "Same" },
          { grade: 7 },
          { organizationId: left },
          { studentIds: "bad" },
        ])
          await denied(
            eligibleStudentIds(teacher, filter as StudentSelection),
            "INVALID_INPUT",
          );

        await revokeStudent(ownerSession, pair);
        await denied(revokeStudent(ownerSession, pair), "NOT_FOUND");
        expect(await eligibleStudentIds(teacher)).toEqual([]);
        await denied(
          eligibleStudentIds(teacher, { studentIds: [shared.id] }),
          "FORBIDDEN",
        );
        expect(await eligibleStudentIds(mixed)).toContain(shared.id);
        const historic = { teacherId: "t1", studentId: "s1" };
        await grantStudent(ownerSession, historic);
        await revokeStudent(ownerSession, historic);
        await tx.execute(sql`reset role`);
        expect(await history()).toEqual(before);
        await manage(other.name, "disable");
        await tx.execute(
          sql`delete from user_roles where user_id=${shared.id} and role='student'`,
        );
        await restricted();
        expect(await eligibleStudentIds(mixed)).toEqual([]);
        await revokeStudent(ownerSession, alternate);
        await tx.execute(sql`reset role`);
        await tx.execute(
          sql`delete from user_roles where user_id=${second.id} and role='teacher'`,
        );
        await restricted();
        await denied(eligibleStudentIds(mixed), "FORBIDDEN");
        await logout(ownerSession);
        await denied(grantStudent(ownerSession, pair), "UNAUTHENTICATED");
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
