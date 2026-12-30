import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export async function checkClassroom(owner, runtime, peer) {
  const sql = (q) => owner.query(q);
  const run = (q) => runtime.query(q);
  async function reject(client, q, code = "42501") {
    await client.query("begin");
    try {
      await assert.rejects(client.query(q), { code });
    } finally {
      await client.query("rollback");
    }
  }
  const tables = (
    await sql("select tableowner from pg_tables where schemaname='public'")
  ).rows;
  assert.equal(tables.length, 31);
  assert(tables.every((t) => t.tableowner === "migrator"));
  await sql(readFileSync("tests/classroom.sql", "utf8"));
  assert.equal((await sql("select count(*) from lessons")).rows[0].count, "21");
  const locks = [
    "select id from users where id='s1' for update",
    "select id from users where id='s1' for share",
  ];
  for (const q of [
    ...locks,
    "select * from exercise_attempts",
    "create schema forbidden",
    "create table public.forbidden(id int)",
    "alter table users add column forbidden int",
    "set role migrator",
    "set role fixture",
    "delete from user_roles",
    "update accounts set password=password",
    "update users set active=false",
  ])
    await reject(runtime, q);
  await sql(`grant update(updated_at) on users to runtime_test;
 grant select on subjects,courses,lessons,assignment_recipients,exercise_items,exercise_attempts,attempt_answers to runtime_test;
 grant insert(student_id,exercise_version_id,assignment_id,mode),update(received_at,score) on exercise_attempts to runtime_test;
 grant insert on attempt_answers to runtime_test`);
  for (const q of locks) assert.equal((await run(q)).rowCount, 1);
  for (const q of [
    "select correct_choice from question_versions",
    "select * from login_identifiers",
    "delete from class_memberships",
    "delete from teacher_student_grants",
    "update exercise_items set weight=1",
    "delete from exercise_attempts",
    "update exercise_attempts set student_id='s2'",
    "delete from attempt_answers",
    "insert into grade_corrections default values",
    "update users set active=false",
  ])
    await reject(runtime, q);
  await reject(
    owner,
    "insert into assignment_recipients select id,exercise_version_id,'s1' from assignments where teacher_id='t2'",
    "23505",
  );
  await reject(
    owner,
    "update assignments set start_closes_at=opens_at",
    "23514",
  );
  await reject(owner, "update question_versions set correct_choice=5", "23514");
  await reject(owner, "update question_versions set option_d=' '", "23514");
  await reject(
    owner,
    "insert into requirements(owner_version_id,position,required_version_id) select id,1,id from exercise_versions",
    "23514",
  );
  const start =
    "insert into exercise_attempts(student_id,exercise_version_id,assignment_id,mode) select student_id,exercise_version_id,assignment_id,'official' from assignment_recipients";
  await reject(
    runtime,
    start.replace("select student_id", "select 's2'"),
    "23503",
  );
  await reject(runtime, start.replace("'official'", "'practice'"), "23514");
  const results = await Promise.allSettled([run(start), peer.query(start)]);
  assert.deepEqual(
    results.map((r) => r.reason?.code ?? r.value.rowCount).sort(),
    [1, "23505"],
  );
  const answer =
    "insert into attempt_answers select id,exercise_version_id,1,1 from exercise_attempts";
  await reject(runtime, answer.replace(",1,1", ",3,1"), "23503");
  await run(answer);
  await reject(runtime, answer, "23505");
  await run(answer.replace(",1,1", ",2,null"));
  await reject(
    runtime,
    "update exercise_attempts set score=21,received_at=now()",
    "23514",
  );
  const finish =
    "update exercise_attempts set score=14,received_at=now() where received_at is null";
  assert.equal((await run(finish)).rowCount, 1);
  assert.equal((await run(finish)).rowCount, 0);
  await sql(`delete from teacher_student_grants;
 insert into question_versions(editor_id,question_id,lesson_id,skill,prompt,option_a,option_b,option_c,option_d,correct_choice)
 select editor_id,question_id,lesson_id,skill,'Edited',option_a,option_b,option_c,option_d,2 from question_versions;
 insert into exercise_versions(editor_id,exercise_id,title,subject_id) select editor_id,exercise_id,'Diagnostic',subject_id from exercise_versions`);
  await reject(
    owner,
    "delete from question_versions where prompt='Original'",
    "23503",
  );
  await run(
    "insert into exercise_attempts(student_id,exercise_version_id,mode) select student_id,exercise_version_id,'practice' from assignment_recipients,generate_series(1,2)",
  );
  const history =
    await sql(`select score,sum(case when choice=correct_choice then weight else 0 end) earned,count(*) items
 from exercise_attempts a join attempt_answers b on a.id=b.attempt_id
 join exercise_items i on i.exercise_version_id=b.exercise_version_id and i.position=b.position
 join question_versions q on q.id=i.question_version_id where mode='official' and prompt='Original' group by score`);
  assert.deepEqual(history.rows, [
    { score: "14.000", earned: "14.000", items: "2" },
  ]);
  console.log(
    "Constraints, history, concurrent duplicate and permission probes passed",
  );
}
