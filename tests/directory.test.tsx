import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { expect, test, vi } from "vitest";
import { requireDisposable } from "../scripts/local";
import * as database from "../src/db";
import type { Role } from "../src/db/schema/auth";
import { manage, provision } from "../src/features/auth/owner";
import { login, logout } from "../src/features/auth/service";
import {
  createOrganization,
  getOrganization,
  deactivateOrganization,
  createClass,
  getClass,
  deactivateClass,
  addMembership,
  removeMembership,
  studentClassIds,
  type ClassInput,
} from "../src/features/classroom/directory";

vi.mock("server-only", () => ({}));

test.skipIf(!process.env.TEST_RUNTIME_URL)(
  "admin directory on isolated runtime_test",
  async () => {
    requireDisposable();
    const url = new URL(
      database.connectionString(process.env.TEST_RUNTIME_URL),
    );
    if (
      url.hostname !== "127.0.0.1" ||
      url.port !== "55432" ||
      url.pathname !== "/darsbar_test" ||
      url.username !== "runtime_test"
    )
      throw new Error("Expected disposable runtime");
    const fixture = database.db().$client;
    const pool = new Pool({ connectionString: url.href });
    const seed = async (name: string, roles: Role[]) => {
      const { id, secret } = await provision(name, roles);
      if (!id || !secret) throw new Error("Fixture creation failed");
      return { id, name, secret };
    };
    const denied = (request: Promise<unknown>, code: string) =>
      expect(request).rejects.toMatchObject({ code });
    try {
      const owner = await seed("o.directory", ["admin"]);
      const both = await seed("b.directory", ["teacher", "admin"]);
      const teacher = await seed("t.directory", ["teacher"]);
      const student = await seed("s.directory", ["student"]);
      const inactive = await seed("i.directory", ["student"]);
      await manage(inactive.name, "disable");
      const history = async () =>
        (
          await fixture.query(
            "select * from assignment_recipients where student_id='s1' order by assignment_id",
          )
        ).rows;
      const before = await history();
      expect(before.length).toBeGreaterThan(0);

      // Only the fixture connection can provision, revoke roles or inspect history.
      vi.spyOn(database, "db").mockReturnValue(drizzle(pool));
      expect(
        (await pool.query("select current_user")).rows[0].current_user,
      ).toBe("runtime_test");
      for (const query of [
        "delete from classes where false",
        "delete from organizations where false",
        "update classes set name=name where false",
        "update class_memberships set joined_at=now() where false",
        "select * from assignment_recipients",
        "select * from teacher_student_grants",
        "delete from user_roles where false",
        "update users set active=false where false",
      ])
        await denied(pool.query(query), "42501");
      const signIn = async (person: typeof owner) => {
        const cookies = await login(person.name, person.secret, "192.0.2.191");
        if (!cookies?.length) throw new Error("Fixture login failed");
        return new Headers({
          cookie: cookies.map((v) => v.split(";")[0]).join("; "),
        });
      };
      const admin = await signIn(owner),
        mixed = await signIn(both);
      const schoolInput = { name: " School ", kind: "school" } as const;
      const school = await createOrganization(admin, schoolInput);
      expect(school.name).toBe("School");
      await denied(createOrganization(admin, schoolInput), "CONFLICT");
      const institute = await createOrganization(mixed, {
        name: "Institute",
        kind: "institute",
      });
      const schoolClass = {
        name: "Shared",
        organizationId: school.id,
        grade: 7,
        section: "A",
      };
      const first = await createClass(admin, schoolClass);
      const sameNameSchool = await createClass(mixed, {
        ...schoolClass,
        section: "B",
      });
      expect(sameNameSchool.id).not.toBe(first.id);
      expect(sameNameSchool.name).toBe(first.name);
      const course = {
        name: "Shared",
        organizationId: institute.id,
        code: "01",
      };
      const second = await createClass(mixed, course);
      expect(second.id).not.toBe(first.id);
      const third = await createClass(admin, {
        ...course,
        code: "02",
      });
      expect(third.id).not.toBe(second.id);
      expect(third.name).toBe(second.name);
      const independent = { name: "Independent", organizationId: null };
      const race = await Promise.allSettled([
        createClass(admin, independent),
        createClass(mixed, independent),
      ]);
      expect(race.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(race.find((r) => r.status === "rejected")?.reason).toMatchObject({
        code: "CONFLICT",
      });
      const winner = race.find((r) => r.status === "fulfilled")!.value;
      expect((await getClass(admin, winner.id)).organizationId).toBeNull();
      const pair = { classId: first.id, studentId: student.id };
      for (const actor of [
        new Headers({ "x-actor-id": owner.id }),
        await signIn(student),
        await signIn(teacher),
      ]) {
        const code = actor.has("cookie") ? "FORBIDDEN" : "UNAUTHENTICATED";
        await denied(createOrganization(actor, schoolInput), code);
        await denied(getOrganization(actor, school.id), code);
        await denied(getClass(actor, first.id), code);
        await denied(createClass(actor, schoolClass), code);
        await denied(deactivateClass(actor, first.id), code);
        await denied(deactivateOrganization(actor, school.id), code);
        await denied(studentClassIds(actor, student.id), code);
        await denied(addMembership(actor, pair), code);
        await denied(removeMembership(actor, pair), code);
      }
      for (const input of [
        { ...schoolClass, grade: 0 },
        { ...schoolClass, section: " " },
        { ...schoolClass, grade: 1.5 },
        { ...course, name: " " },
        { ...course, code: "" },
        { ...course, organizationId: school.id },
        { ...schoolClass, organizationId: institute.id },
        { ...independent, grade: 7 },
        { ...independent, actorId: owner.id },
        null,
      ])
        await denied(createClass(admin, input as ClassInput), "INVALID_INPUT");
      await denied(getClass(admin, "bad"), "INVALID_INPUT");
      await denied(
        createClass(admin, { ...course, organizationId: randomUUID() }),
        "NOT_FOUND",
      );
      await denied(
        createClass(admin, { ...course, name: "Another" }),
        "CONFLICT",
      );
      await denied(
        createClass(admin, { ...schoolClass, name: "Another" }),
        "CONFLICT",
      );
      await denied(deactivateOrganization(admin, school.id), "CONFLICT");
      await denied(
        addMembership(admin, { ...pair, studentId: teacher.id }),
        "NOT_STUDENT",
      );
      await denied(
        addMembership(admin, { ...pair, studentId: inactive.id }),
        "INACTIVE",
      );
      await denied(
        addMembership(admin, { ...pair, studentId: randomUUID() }),
        "NOT_FOUND",
      );
      expect(await studentClassIds(admin, student.id)).toEqual([]);
      for (const group of [first, second, third, winner])
        await addMembership(admin, { ...pair, classId: group.id });
      expect(await studentClassIds(mixed, student.id)).toEqual(
        [first.id, second.id, third.id, winner.id].sort(),
      );
      await denied(addMembership(admin, pair), "CONFLICT");
      await denied(deactivateClass(admin, first.id), "CONFLICT");
      await removeMembership(mixed, pair);
      await denied(removeMembership(admin, pair), "NOT_FOUND");
      await deactivateClass(admin, first.id);
      expect(await getClass(admin, first.id)).toMatchObject({
        id: first.id,
        active: false,
      });
      await denied(addMembership(admin, pair), "INACTIVE");
      await deactivateClass(admin, sameNameSchool.id);
      await deactivateOrganization(admin, school.id);
      expect(await getOrganization(admin, school.id)).toMatchObject({
        id: school.id,
        active: false,
      });
      await denied(createClass(admin, schoolClass), "INACTIVE");
      const seeded = await studentClassIds(admin, "s1");
      expect(seeded).toHaveLength(2);
      for (const classId of seeded)
        await removeMembership(admin, { studentId: "s1", classId });
      expect(await studentClassIds(admin, "s1")).toEqual([]);
      expect(await history()).toEqual(before);
      await fixture.query(
        "delete from user_roles where user_id=$1 and role='admin'",
        [both.id],
      );
      await denied(getClass(mixed, second.id), "FORBIDDEN");
      await logout(admin);
      await denied(getClass(admin, second.id), "UNAUTHENTICATED");
    } finally {
      vi.restoreAllMocks();
      await Promise.all([pool.end(), fixture.end()]);
    }
  },
  60000,
);
