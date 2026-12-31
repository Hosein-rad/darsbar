# Darsbar decisions

Record durable choices with their rationale and what would justify revisiting them. Mark superseded entries when a later decision replaces them.

## 001 · Keep demo releases separate

Use the preview branch and stable demo URL for experiments so a design iteration cannot accidentally replace the public site. Production releases require a separate request.

## 002 · Keep both visual themes

Preserve the violet and mint palette, Persian and English layouts, and light and dark modes. Use translucent surfaces where text remains readable. Keep solid fallbacks for reduced transparency. Revisit if contrast or rendering performance suffers.

For current classroom rules see decisions 012 and 013. Entries 003–006 retain the earlier reasoning.

## 003 · v0.2.0 rebuild and v1 classroom scope

The existing prototype stays at v0.1.0. The next milestone is v0.2.0, replacing the proposed v0.1.1 label. The first classroom release should save teaching time by making it easy to assign practice and review individual answers.

- Start with Hosein teaching English to his own students. He creates accounts and issues credentials. Login only. Give each student a unique student ID. Phone collection and the exact login field remain undecided.
- The teacher dashboard centers on course management. Teachers own the material they create. Start with courses, ordered units and quizzes containing questions. Unit counts vary. A separate session layer is optional pending a concrete use case.
- A student may enroll in multiple courses. Leave room for several teachers to teach the same student and for subjects beyond English. Sharing a student does not automatically grant access to another teacher's content or results.
- Allow one timed attempt per assigned quiz. Only the first score counts. Save answers as work progresses. See decision 004 for the updated connection policy. Keep the attempt policy configurable later.
- Defer parent accounts, teacher content sharing, public signup and monetization. No subscription or freemium implementation is planned.

## 004 · Assignments, practice and offline completion (revised by 005)

- Required assignments appear first. Each student gets one timed attempt per assignment. Practice exercises allow unlimited attempts. Keep individual answers and display scores out of 20, with unit-level progress charts. Separate official and practice results.
- Allow a teacher to release assignment content for practice on a schedule while preserving the original assignment and score. Students in higher grades can use earlier-grade material for practice. Access to future grades and protection of questions still used by another class need a release policy.
- Before a timed attempt, show preparation material hosted by Darsbar (reading or video), a readiness confirmation and clear exam instructions. Start online. The timer continues and students can keep answering if the network fails. An uninterrupted offline session does not consume a return.
- Save answers locally during outages. At completion or timeout, lock editing and distinguish pending upload from server receipt. Reopening the profile in the same browser should retry delivery without starting another attempt. The server grades and accepts each final submission at most once.
- Desired rule: leaving the exam ends editing. Mobile browsers cannot reliably distinguish app switches, device interruptions and process termination. Decide how to treat brief interruptions, serious outages and teacher overrides before implementation. This replaces the earlier assumption of one automatic return after disconnection. Never treat a client timestamp as proof that an offline answer was entered before the deadline.

Open decisions: grace period for leaving the page, handling uploads received after expiry, practice release across cohorts and grades, and retention of answer history.

## 005 · Participation first, v0.2.0

This supersedes the timed exam, forced exit, limited recovery and prerequisite requirements in 003 and 004. The initial measure of success is whether students return and complete their work.

- Essential exercises are required and prioritized. One attempt per student per assigned exercise. Students may resume unfinished work. Only the single finalized result contributes to official progress charts, scored out of 20.
- Practice is optional and repeatable. Keep practice history separate. No countdown, deadline, tab monitoring, disqualification or automatic submission on exit.
- Start online and confirm the required questions, media and app resources are available locally before the attempt begins. Keep grading keys on the server. Save answers locally and sync as connectivity permits. Distinguish pending delivery from confirmed submission. Retrying an upload must never create another attempt.
- Design proposal: stable question IDs and optional topic tags now. Preserve question versions and individual responses. Defer the full question bank interface, skill scoring and per-student vocabulary recommendations.
- Future content library: stand-alone articles, videos and other resources that can also serve as prerequisites. Timing and implementation are undecided.

## 006 · Weekly lessons and preparation for v0.2.0

This restores lesson prerequisites where configured, superseding that part of decision 005. The untimed exercise and scoring rules remain in force.

- Start with one teacher and student accounts. On one teacher page, show each student's name and their featured lesson for the week, with completion visible even when collapsed. Expand the row in place to see completed lessons and scores. Collapse it again with the same control.
- Show the featured lesson first for students, alongside their ordered lessons and optional practice. A new week changes priority without imposing a deadline or resetting a submission.
- A lesson can have zero, one or several preparation items such as a self-hosted article or video. Track completion per student. Show outstanding requirements before the quiz. If none remain, allow immediate access.
- Keep the select-answer-then-Next interaction. Each quiz has its own question count. Grade 9 distinguishes vocabulary and grammar, grade 8 uses those categories where useful, and grade 7 can mix topics without labels. Reading and listening may follow.
- Keep resources and questions reusable. Defer both library screens and menu entries.

## 007 · v0.2.0 planning and release workflow

GitHub Issues replaces the file queue. Develop is the integration branch. Main is reserved for approved VPS releases. This supersedes the demo branch and Vercel workflow in 001. Preserve v0.1.0 at commit eae007c426d3fff111a31d1854a1d50abb530683. Implementation is on hold pending owner decisions on layout, schema and authentication.

## 008 · Classroom pilot and account policy

The owner approves the layout and logical model in ARCHITECTURE.md. Start with one teacher and roughly 100 students. Allow shared students across classes and teachers. Hosein holds both teacher and admin roles. Only the owner provisions or deactivates accounts. Keep content and attribution after deactivation. Defer parent and admin screens, badges, messaging and public registration.

Each student receives a unique student ID and their own random password privately via شاد. No mandatory first-login change or periodic rotation. Never reuse the demo PIN. Use a trusted provisioning routine to hash credentials before database storage. No plaintext credentials in database, logs, scripts or Git. Owner resets after identity verification. Revoke sessions on reset or deactivation. Students can log out. Pilot defaults are 30 days idle and 90 days absolute, with shorter privileged sessions to be specified in #6. Preserve offline drafts across expiry but require the same authenticated user before access or sync.

Teachers share the question bank. Basic dropdowns supersede deferral in 006. Sharing students or questions grants no access to another teacher’s assignments, grades or mistakes. Defer the materials library. Use npm. Only explicitly released issues may proceed. Architecture approval does not authorize implementation of auth, schema or deployment.

## 009 · Pilot identity and sessions (#6, supplements 008)

Hosein approved self-hosted Better Auth with Drizzle and PostgreSQL. Identity is a stable UUID. Under #40 the owner may use a full Latin given name or initial, dot and surname with numeric collision suffixes. Full dotted Persian aliases and student codes share the same account. Student-controlled naming and editing remain deferred. The owner privately issues random six-digit PINs to student-only accounts. Preserve leading zeroes and accept Persian digits. Revisit this pilot policy before storing sensitive personal details. Staff always need strong passwords of at least 15 characters. No public registration, email login, recovery, JWTs, external providers or telemetry.

Database sessions have idle and absolute limits of 30/90 days for students, 7/30 days for teachers and 12 hours/7 days for admins. The most privileged assignment wins. Owner resets and deactivation revoke all sessions. Logout revokes the current session. A role assignment cannot convert a PIN into a staff password. Role editing, educational records and dashboards are outside this handoff.

On 2026-12-30 Hosein approved [#5](https://github.com/Hosein-rad/darsbar/issues/5). A unique normalized Persian username, English username or student code can identify the same student UUID and existing six-digit PIN. Aliases avoid duplicate accounts and confer no staff privileges. Implementation and verification remain with #19.

## 010 · Project-state checkpoint and documented issue closure

Hosein approved a compact project-state document as the first point of reference, detailed GitHub Issues as the sole work queue and labels for known technical debt, pre-launch blockers, documentation, security and deferred work. Retire the obsolete tasks.md; Git history preserves its archived demo entry. Every significant implementation records objective, checklist, decisions, verification, limitations and linked deferred work before closure. Keep enduring technical details in the existing appropriate documentation rather than duplicating the backlog. See [PROJECT_STATE.md](../PROJECT_STATE.md) and [AGENTS.md](../../AGENTS.md). Revisit if the workflow ceases to keep status reliable or becomes disproportionately burdensome.

## 011 · Minimal quality gates, release tagging and manual rollback (#15)

Owner approved 2026-12-26 (Asia/Tehran), amended 2026-12-31 under #44. Run targeted local checks, including appropriate local verification for sensitive authentication, authorization, database and architectural changes. [GitHub Actions](../../README.md#pull-request-ci) runs the routine full suite including Playwright on develop PRs in one job to reuse installation, build and database setup. CodeQL scans separately as an advisory check. Record results and resolve CI failures before merge. Review, merge and deployment remain manual and owner-authorized.

Use semantic versioning (MAJOR.MINOR.PATCH): major for breaking public changes, minor for backward-compatible features, patch for backward-compatible fixes. Before 1.0, the interface is still evolving. Preserve the existing v0.1.0 demo and target v0.2.0; do not create a release tag for every PR. Use annotated, immutable `vX.Y.Z` tags at owner-approved release milestones, referencing the exact accepted commit. A tag is not permission to promote or deploy production.

Rollback is manual, environment-specific and owner-authorized. Prefer a reviewed revert PR over rewriting shared branch history. Application rollback does not automatically reverse database migrations or authorize restoring data. Follow the [release and rollback procedure](../operations.md#release-tagging-and-manual-rollback). Validate the real production Node deployment and rollback before launch under #28; no runtime or infrastructure changes are authorized by #15. This supplements decision 007 and maintains separate development and production release authority.

## 012 · Classroom boundaries, official credit and recovery (#31, 2026-12-29)

Hosein approved the [pilot architecture](../../ARCHITECTURE.md#classroom-responsibilities-and-access) under #16. This decision supersedes conflicting classroom rules in 003–006 and the previous logical model. It extends 008–009. Implementation is separately scoped.

Hosein accepted #33 in #5 on 2026-12-30. These amendments supersede earlier conflicting enrollment and visibility assumptions.

- Allow classes without an organization. Keep the catalog and an optional primary course per published exercise version. Grants and recipients suffice for initial assignments, so defer explicit student-course enrollment and its history until needed.
- Include official placement and diagnostic exams in overall progress even without a primary course. Use only the primary course for course averages.
- A student grant cannot establish access to unrelated memberships. Hide affiliations unless independently authorized. Defer selective, revocable sharing of other lessons or skills and the choice of student or administrator as grantor.
- Keep minimal classes and current memberships so students can attend simultaneous institute classes. Separate teacher grants from membership and snapshot recipients so roster changes cannot rewrite results. Preserve teachers' own historical review rights after revocation. Keep other teachers' results private.
- Freeze published exercise versions and award official credit once per student and version across teachers. Allow multiple assignments per week. After the last scheduled start window closes, release the version permanently for all students to practice. Prior exposure rules out future official use of that version.
- Separate a default 24-hour online start window from an additional 72 hours for receipt. This accommodates outages. Preserve one attempt through retries and student session replacement. Require confirmation before replacing the sole active student session. Grade on the server.
- Count missed starts and expired submissions as zero to discourage selective participation. Only admins may excuse these or correct results. Invalidate faulty question versions globally for full credit on affected submissions. Keep earned zeros distinct from absences.
- Keep difficulty separate from point weights. Retain every official and practice answer for future personalized learning. Defer XP policy. Prerequisites accept prior completion of the same version regardless of score, or acknowledgment for materials.
- Revisit timing and recovery after pilot feedback. See the [schema review cases](../../ARCHITECTURE.md#database-review-handoff-5-18-19) before releasing implementation.

## 013 · Server-controlled assignments (#37)

Supersedes delivery, recovery and release timing in 012 and earlier offline provisions. For the pilot, reliable cross-device resume and one authoritative answer history justify requiring connectivity for each official assignment step.

- Official assignments: serve one frozen item at a time. Lock accepted choices and skips individually. Save and advance in one request. Finalize on the last answer. Retry without duplicate writes. See [attempt lifecycle](../../ARCHITECTURE.md#attempts-sessions-and-delivery).
- Default to 24 hours to start plus 72 hours to complete after start close. Apply a hard server cutoff. Release practice at the latest completion cutoff across groups, regardless of active sessions.
- Resume confirmed progress after session replacement. Defer local persistence, offline sync, per-question timers and personalized sequencing. Revisit offline support based on pilot connectivity. #19 covers sessions, #22 delivery and #38 answer timestamps.

Owner clarification (2026-12-30): practice may load all questions together and submit answers in a batch. Both modes retain server-side grading, frozen versions and individual answer history; only official assignments require sequential server-controlled question delivery and individually locked answers. Core student single-session confirmation/cancellation and login aliases are released in #40 under #19. Examination-specific warnings and cross-device attempt recovery remain with #22; classroom authorization follows educational services. #38 remains on hold until separately released for exercise engine development.

## 014 · Backend-first priorities during connectivity uncertainty (2026-12-31)

Hosein approved reprioritizing the existing v0.2.0 pilot to reduce reliance on AI for work he may need to finish without international internet access. This changes development order, not product architecture, release gates or pilot scope. #3 owns the roadmap; individual issues still require separate release.

- Finish core authentication verification (#40), then classroom/resource authorization and services (#19), exercise engine and its additive timestamp migration (#22/#38), and functional student/teacher interfaces (#20/#21). Add minimum accessible shared controls as needed (#17); hold standalone visual refinement (#10). Keep operational checks and local automated testing alongside feature work, #14/#28 pre-launch security and recovery gates, #44 as proportionate maintenance and #27 deferred.
- Keep the modular monolith. Server-only business rules, resource authorization, validation, grading, database transactions and structured error codes must be independent of React presentation. Use typed feature/service contracts and tests; no new backend application or mandatory REST layer. Client components must not import server-only modules or rely on client checks as authorization. Both languages, responsive layouts, keyboard access, contrast, understandable errors and same-origin assets remain required for usable flows.
- Do not require a separate offline-preparation project. The owner's regular local Git checkout, VS Code and existing tools may suffice; verify local dependencies, PostgreSQL 16, browser and build/test availability while disconnected, and preserve essential instructions locally. Local commits can be reconciled via the existing GitHub review workflow when connectivity returns. No secrets or real student data in portable fixtures. This does not authorize offline student exam sync, bypassing release approval, or weakening security.
