/**
 * Darsbar · #5 design, #18 classroom migration.
 * Approved amendments to 009/012: login aliases, optional class organization,
 * no pilot course enrollments, optional primary course per published version.
 * Authorization and transaction notes below are requirements, not executable guards.
 * All history references default to NO ACTION. Archive identities and content.
 */
import { sql } from "drizzle-orm";
import {
  pgTable as table,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  numeric,
  primaryKey,
  unique,
  index,
  uniqueIndex,
  check,
  foreignKey,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
const id = () => uuid("id").defaultRandom().primaryKey();
const person = (n: string) =>
  text(n)
    .notNull()
    .references(() => user.id);
const time = (n: string) => timestamp(n, { withTimezone: true });
const active = () => boolean("active").notNull().default(true);
const score = () => numeric("score", { precision: 5, scale: 3 });

// Reserve ALL normalized usernames, Persian aliases and student numbers in one
// namespace. Owner transaction: seed existing usernames first, resolve collisions,
// then maintain users.username and its canonical alias together. Preserve zeros.
// Normalize digits, Persian letters, spacing and case before lookup. Resolve to
// existing credentials. Rate-limit by resolved account across all aliases and IP.
// Never recycle student numbers. Never use a display name as an identity key.
export const identifiers = table(
  "login_identifiers",
  {
    key: text("normalized_key").primaryKey(),
    userId: person("user_id"),
    kind: text("kind").notNull(),
  },
  (t) => [
    unique().on(t.userId, t.kind),
    check(
      "identifier_kind",
      sql`${t.kind} in ('username','persian','student_number') and btrim(${t.key}) <> ''`,
    ),
  ],
);
export const organizations = table(
  "organizations",
  {
    id: id(),
    name: text("name").notNull(),
    kind: text("kind").notNull(),
    active: active(),
    createdAt: time("created_at").defaultNow().notNull(),
  },
  (t) => [check("org_kind", sql`${t.kind} in ('school','institute')`)],
);
// New class per term. Owner validates grade + section for schools and code for institutes.
export const classes = table(
  "classes",
  {
    id: id(),
    organizationId: uuid("organization_id").references(() => organizations.id),
    name: text("name").notNull(),
    grade: integer("grade"),
    section: text("section"),
    code: text("code"),
    period: text("period"),
    active: active(),
  },
  (t) => [index("classes_org").on(t.organizationId, t.grade, t.section)],
);
export const memberships = table(
  "class_memberships",
  {
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id),
    student: person("student_id"),
    joinedAt: time("joined_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.classId, t.student] }),
    index("student_classes").on(t.student),
  ],
);
// Current grants only. Revocation removes this pair. No cascading historical changes.
export const classGrants = table(
  "teacher_class_grants",
  {
    teacher: person("teacher_id"),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id),
  },
  (t) => [
    primaryKey({ columns: [t.teacher, t.classId] }),
    index("class_teachers").on(t.classId),
  ],
);

export const grants = table(
  "teacher_student_grants",
  { teacher: person("teacher_id"), student: person("student_id") },
  (t) => [
    primaryKey({ columns: [t.teacher, t.student] }),
    check("distinct_people", sql`${t.teacher} <> ${t.student}`),
  ],
);
export const subjects = table("subjects", {
  id: id(),
  name: text("name").unique().notNull(),
});
export const courses = table(
  "courses",
  {
    id: id(),
    subject: uuid("subject_id")
      .notNull()
      .references(() => subjects.id),
    name: text("name").notNull(),
    grade: integer("grade"),
  },
  (t) => [unique().on(t.subject, t.name), unique().on(t.id, t.subject)],
);
export const lessons = table(
  "lessons",
  {
    id: id(),
    course: uuid("course_id")
      .notNull()
      .references(() => courses.id),
    position: integer("position").notNull(),
    name: text("name").notNull(),
  },
  (t) => [
    unique().on(t.course, t.position),
    check("lesson_position", sql`${t.position}>0`),
  ],
);
// Insert immutable versions at publication. Keep the lesson's parent course stable.
// Only server grading reads correctChoice. Options numbered 1 through 4.
const origin = () => ({ id: id(), creator: person("creator_id") });
const revision = () => ({
  id: id(),
  editor: person("editor_id"),
  reason: text("change_reason"),
  published: time("published_at").notNull().defaultNow(),
});
export const questions = table("questions", origin());
export const questionVersions = table(
  "question_versions",
  {
    ...revision(),
    question: uuid("question_id")
      .notNull()
      .references(() => questions.id),
    lesson: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id),
    skill: text("skill").notNull(),
    difficulty: text("difficulty"),
    prompt: text("prompt").notNull(),
    a: text("option_a").notNull(),
    b: text("option_b").notNull(),
    c: text("option_c").notNull(),
    d: text("option_d").notNull(),
    correctChoice: integer("correct_choice").notNull(),
  },
  (t) => [
    index("question_history").on(t.question, t.published),
    index("bank_filter").on(t.lesson, t.skill),
    check(
      "four_options",
      sql`${t.correctChoice} between 1 and 4 and btrim(${t.a})<>'' and btrim(${t.b})<>'' and btrim(${t.c})<>'' and btrim(${t.d})<>''`,
    ),
    check(
      "question_skill",
      sql`${t.skill} in ('grammar','vocabulary','reading','writing','speaking','listening')`,
    ),
  ],
);
const questionRef = () =>
  uuid("question_version_id")
    .notNull()
    .references(() => questionVersions.id);
export const invalidations = table("question_invalidations", {
  question: questionRef().primaryKey(),
  admin: person("admin_id"),
  reason: text("reason").notNull(),
  at: time("invalidated_at").notNull().defaultNow(),
});
export const exercises = table("exercises", origin());
export const versions = table(
  "exercise_versions",
  {
    ...revision(),
    exercise: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id),
    title: text("title").notNull(),
    subject: uuid("subject_id")
      .notNull()
      .references(() => subjects.id),
    course: uuid("primary_course_id").references(() => courses.id),
  },
  (t) => [
    foreignKey({
      columns: [t.course, t.subject],
      foreignColumns: [courses.id, courses.subject],
    }),
    index("exercise_history").on(t.exercise, t.published),
    index("course_versions").on(t.course),
  ],
);
const version = () =>
  uuid("exercise_version_id")
    .notNull()
    .references(() => versions.id);
export const items = table(
  "exercise_items",
  {
    version: version(),
    position: integer("position").notNull(),
    question: questionRef(),
    weight: numeric("weight", { precision: 9, scale: 3 }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.version, t.position] }),
    unique().on(t.version, t.question),
    index("affected_items").on(t.question),
    check(
      "valid_item",
      sql`${t.position}>0 and ${t.weight}>0 and ${t.weight}<=20`,
    ),
  ],
);
// Publish all items together. Require nonempty, distinct options, no repeated
// underlying question, no invalid versions and total weight exactly 20.
// One scheduling row per version. Lock version before scheduling or release.
// Missing row = unscheduled. Before extending, evaluate OLD release time under
// lock even if no one has practiced. Once reached, never move it or schedule again.
export const releases = table("practice_release", {
  version: version().primaryKey(),
  opens: time("opens_at").notNull(),
});
export const assignments = table(
  "assignments",
  {
    id: id(),
    teacher: person("teacher_id"),
    version: version(),
    opens: time("opens_at").notNull(),
    close: time("start_closes_at").notNull(),
    receipt: time("receipt_closes_at").notNull(),
  },
  (t) => [
    unique().on(t.id, t.version),
    index("teacher_work").on(t.teacher, t.opens),
    index("version_windows").on(t.version, t.close),
    check(
      "ordered_window",
      sql`${t.opens}<${t.close} and ${t.close}<${t.receipt}`,
    ),
  ],
);
export const resources = table("resources", {
  id: id(),
  title: text("title").notNull(),
  localKey: text("local_key").notNull(),
});
const resource = () =>
  uuid("resource_id")
    .notNull()
    .references(() => resources.id);
export const acknowledgments = table(
  "resource_acknowledgments",
  {
    student: person("student_id"),
    resource: resource(),
    at: time("acknowledged_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.student, t.resource] })],
);
// One owner and one target. Serialize graph publication, reject cycles and
// unreachable requirements. Confirm prior completion even for earned zero.
export const requirements = table(
  "requirements",
  {
    id: id(),
    version: uuid("owner_version_id").references(() => versions.id),
    assignment: uuid("assignment_id").references(() => assignments.id),
    position: integer("position").notNull(),
    required: boolean("required").notNull().default(true),
    target: uuid("required_version_id").references(() => versions.id),
    resource: uuid("resource_id").references(() => resources.id),
  },
  (t) => [
    unique().on(t.version, t.position),
    unique().on(t.assignment, t.position),
    check(
      "requirement_shape",
      sql`num_nonnulls(${t.version},${t.assignment})=1 and num_nonnulls(${t.target},${t.resource})=1 and ${t.position}>0 and (${t.version} is null or ${t.target} is distinct from ${t.version})`,
    ),
  ],
);
// Publish atomically: verify active actor, lock grants in stable order, dedupe
// selected students, report conflicts privately, reject empty assignment.
// Release assigned versions at the latest completion cutoff (decision 013).
// Default close = opening +24h, receipt = close +72h. Freeze recipients.
const assignment = () => uuid("assignment_id").notNull();
export const recipients = table(
  "assignment_recipients",
  {
    assignment: assignment(),
    version: version(),
    student: person("student_id"),
  },
  (t) => [
    primaryKey({ columns: [t.student, t.version] }),
    unique().on(t.assignment, t.student, t.version),
    foreignKey({
      columns: [t.assignment, t.version],
      foreignColumns: [assignments.id, assignments.version],
    }),
  ],
);
// Start online under recipient lock. Require matching student, prerequisites,
// opens <= server time < close. Reuse an existing official attempt. Practice
// requires permanent release. A new session never changes the attempt owner.
export const work = table(
  "exercise_attempts",
  {
    id: id(),
    student: person("student_id"),
    version: version(),
    assignment: uuid("assignment_id"),
    mode: text("mode").notNull(),
    started: time("started_at").notNull().defaultNow(),
    received: time("received_at"),
    score: score(),
  },
  (t) => [
    unique().on(t.id, t.version),
    foreignKey({
      columns: [t.assignment, t.student, t.version],
      foreignColumns: [
        recipients.assignment,
        recipients.student,
        recipients.version,
      ],
    }),
    uniqueIndex("one_official")
      .on(t.student, t.version)
      .where(sql`${t.assignment} is not null`),
    index("student_history").on(t.student, t.version, t.started),
    check(
      "attempt_mode",
      sql`(${t.mode}='official' and ${t.assignment} is not null) or (${t.mode}='practice' and ${t.assignment} is null)`,
    ),
    check(
      "confirmed_grade",
      sql`(${t.received} is null and ${t.score} is null) or (${t.received} is not null and ${t.received}>=${t.started} and ${t.score} is not null and ${t.score} between 0 and 20)`,
    ),
  ],
);
// Verify current session and student. Lock attempt. Handle identical retries
// before cutoff checks. Reject conflicts and out-of-order positions. Accept
// each choice or skip once before receipt cutoff. Return next frozen item or
// grade and confirm atomically on the last answer. See #22 and #38.
// Serialize with invalidation via shared question locks before grading, exclusive
// for corrections, ordered by ID. Recompute from original answers and weights.
// Never increment scores blindly. Preserve score changes in the correction log.
export const answers = table(
  "attempt_answers",
  {
    attempt: uuid("attempt_id").notNull(),
    version: version(),
    position: integer("position").notNull(),
    choice: integer("choice"),
  },
  (t) => [
    primaryKey({ columns: [t.attempt, t.position] }),
    foreignKey({
      columns: [t.attempt, t.version],
      foreignColumns: [work.id, work.version],
    }),
    foreignKey({
      columns: [t.version, t.position],
      foreignColumns: [items.version, items.position],
    }),
    check(
      "answer_or_skip",
      sql`${t.choice} is null or ${t.choice} between 1 and 4`,
    ),
  ],
);
export const corrections = table(
  "grade_corrections",
  {
    id: id(),
    attempt: uuid("attempt_id")
      .notNull()
      .references(() => work.id),
    admin: person("admin_id"),
    reason: text("reason").notNull(),
    at: time("corrected_at").notNull().defaultNow(),
    before: numeric("old_score", { precision: 5, scale: 3 }).notNull(),
    after: numeric("new_score", { precision: 5, scale: 3 }).notNull(),
  },
  (t) => [
    index("correction_history").on(t.attempt, t.at),
    check(
      "valid_correction",
      sql`${t.before} between 0 and 20 and ${t.after} between 0 and 20`,
    ),
  ],
);
export const excuses = table(
  "recipient_excuses",
  {
    assignment: assignment(),
    student: person("student_id"),
    version: version(),
    admin: person("admin_id"),
    reason: text("reason").notNull(),
    at: time("excused_at").notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.student, t.version] }),
    foreignKey({
      columns: [t.assignment, t.student, t.version],
      foreignColumns: [
        recipients.assignment,
        recipients.student,
        recipients.version,
      ],
    }),
  ],
);
/**
 * Reporting begins with recipients LEFT JOIN official attempts. Only owner
 * teacher can review assignment results, even after grant revocation. Students
 * see their own records. Admin intervention is separately authorized and audited.
 * Excuse only missing or expired work under lock. No attempt by close = missing.
 * Started but unconfirmed at receipt cutoff = expired. Both count as zero unless
 * excused. Exclude pending and practice. A submitted zero counts as earned.
 * Use primary course for course averages. Unclassified diagnostics remain
 * visible; official diagnostics count in overall progress under decision 012.
 *
 * Review cases (expected, not executed): overlapping classes or two teachers
 * publishing same version yield one obligation. Sat noon Tehran to Sun noon:
 * Sun 11:59 start can submit Mon before Wed noon. Lost acknowledgment after
 * Wed noon returns the existing result only to the same student. Invalidating
 * a missed two-point item twice changes 14 to 16 once; correct stays unchanged.
 * Before implementation: verify role enforcement, session replacement, alias
 * backfill, cutoff conventions and publication locking with synthetic data.
 */
