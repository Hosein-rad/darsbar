# Darsbar architecture

## Current application

The v0.2.0 landing page at `src/app/[locale]/page.tsx` is statically generated for Persian and English. The locale layout sets document language, direction and title. Server components use next-intl with bundled dictionaries from `messages`. Tailwind and both font families load locally.

`src/proxy.ts` redirects `/` to the saved locale or Persian. Explicit locale URLs take precedence and ordinary document visits update a one-year first-party preference cookie. The globe is a normal link so browser history retains each locale URL. No database or external service is involved.

Server-only database access starts lazily in `src/db/index.ts` through a shared pg pool and Drizzle. No connection is opened at build time.

### Pilot identity

The only public credential operations are same-origin form POSTs to `/api/{locale}/login` and `/api/{locale}/logout`. The app privately calls Better Auth's username and session APIs with the Drizzle adapter. No catch-all handler is mounted. A first-party signed cookie identifies a database session. `currentIdentity` reloads the account, roles and session on access, checks both time limits and advances idle expiry only up to the absolute deadline. There is no client-side session cache. This identifies the user only. Future resource authorization must be checked separately.

The owner CLI creates users and credential accounts transactionally with Better Auth hashes. IDs are independent of sign-in names. Internal UUID-based .invalid addresses accommodate the adapter without delivery. No role-editing or password-change endpoint exists. Exclusive user locks serialize sign-in with resets and disablement. A staff credential flag prevents a student session or PIN from acquiring staff access. Login limits are PostgreSQL counters keyed by a secret-derived digest of the normalized username or client IP.

## Archived demo

The v0.1.0 baseline is a static Persian-first English homework demo. The browser handles navigation, grading and persistence.

| File | Responsibility |
| --- | --- |
| public/index.html | Page shell and script loading |
| public/app.js | Sign-in, student quizzes, history, teacher review and UI state |
| public/lessons.js | Lesson and exercise content |
| public/style.css | Responsive layouts, light and dark palettes and glass surfaces |
| public/flight.svg | Sign-in illustration |

### Archived demo data flow

A student selects a demo account and starts a lesson. Session storage holds the session and unfinished attempt. The browser grades the submission and saves results in local storage. Teacher review reads results from that same browser profile and origin. Changing the preview hostname can make saved results appear missing.

PINs and answers are visible to the client. Use fictional data only. Real classroom use would require authenticated server sessions, role checks, shared storage and server-side grading.

## Boundaries for future changes

- The archived app is HTML, CSS and JavaScript. The browser renders screens and calls the repository functions in `public/app.js` for demo login, attempt history and submissions.
- Keep lesson content independent of the screen layout. A future backend must keep grading keys on the server, validate submissions, and enforce who can see each result.
- Preserve individual attempts and the question version used for grading so edits to a lesson do not change past results.
- Teacher review covers a class. A future admin area needs its own permissions and routes. No admin features are implemented.

## Delivery

The current VPS webhook publishes static files from main. Before switching to Next.js, validate the Node build, process management, database migrations, health checks and rollback separately. Verify backups and restoration before collecting real student data.

## Rebuild · v0.2.0

See [classroom decisions](docs/agents.md/Decisions.md) for product scope. The archived prototype is separate from the Next.js application.

Plan for Next.js App Router, strict TypeScript and Tailwind on a self-managed VPS with PostgreSQL and Drizzle. Serve assets and uploads through Darsbar. Neither the browser nor the application server should require third-party runtime services. Development downloads are allowed. Target the self-managed Ubuntu VPS. See decision 008 for the pilot and decision 009 for authentication.

Decision 012 governs the classroom design below. These are approved pilot targets. Hosein accepted the [initial design](src/db/schema/classroom.ts) in [#5](https://github.com/Hosein-rad/darsbar/issues/5) on 2026-12-30. Drizzle Kit includes auth.ts and classroom.ts. Migration 0001 adds classroom storage after 0000_identity. Runtime grants, alias backfill and classroom services are separate from schema creation. Fresh and auth-only upgrade migrations were verified locally under #35; the owner reports migration 0001 applied to development PostgreSQL 16 and existing-account login succeeded (#18). Service authorization, effective post-migration privilege review and production migration remain separate.

### Approved layout

Use a feature-based modular monolith. Create directories only when used. Map @/* to src/*.

- src/app handles routing and composition. Start with a minimal root page. Introduce [locale]/(auth), [locale]/student and [locale]/teacher with localization and their respective features. Keep API routes under src/app/api.
- src/features groups auth, users, classes, courses, lessons, questions, quizzes, assignments, results and resources. Keep queries, validation, actions and components close to their feature.
- Example flow follows src/app/[locale]/student/lessons/[id]/page.tsx → src/features/lessons/queries/get-lesson.ts → src/db. Server code checks authorization. Client components never import database code or grading keys.
- Use src/components/ui and src/components/shared for reusable UI, src/lib for utilities, src/config for settings and src/styles for global styles. Shared modules never depend on routes or features.
- Use src/i18n and messages/fa.json and messages/en.json for translations. Keep public assets in public/fonts, public/images and public/icons. Keep private uploads out of public.
- Use src/db/schema and src/db/index.ts for server-only PostgreSQL access. Root drizzle, scripts, tests and docs contain migrations, maintenance tools, tests and documentation respectively.

### Classroom responsibilities and access

Authentication supplies the stable user ID, roles and current session. Each feature enforces resource access on the server. Hosein holds teacher and administrator roles. Only the administrator provisions accounts, manages schools, institutes and teacher access, excuses absences and corrects grades. Students have no profile editor in the pilot.

Under decision 009, a unique normalized Persian username, English username or student code will resolve to the same student UUID and existing six-digit PIN. Staff still require strong passwords. Alias handling and verification belong to #19. The current login uses the dotted Latin username.

Classroom management keeps a standardized directory with stable organization IDs, classes and current memberships. A class may exist without an organization. A school class has a grade and section. Institute classes have names and codes. Allow no membership or simultaneous memberships, including multiple classes at one institute. Defer explicit student-course enrollment and its history. Grants and assignment recipients suffice for the pilot. Historical rosters are unnecessary for the pilot.

An explicit teacher–student grant controls discovery and new assignments. A grant alone cannot expose unrelated memberships. Omit any affiliation without independently established authorization, including from filters. Defer selective, revocable profile sharing across lessons and skills and the choice of student or administrator as grantor. Filter authorized students by organization, grade, section, class name or code. Allow individual additions and exclusions within that scope. Recheck grants when publishing and save one recipient per assignment and student, even across overlapping classes. Later roster changes leave this list intact.

Students see their own records. Teachers see recipients, completion, scores, mistakes and answer history for their own assignments. Revocation removes discovery and new assignment rights while preserving review of the teacher's own historical results. Shared students, classes and questions grant no access to another teacher's results or private practice history.

### Content and prerequisites

Subjects contain courses based on textbooks and ordered, editable lessons. Start with English and Prospect 1–3 for grades 7–9 (8, 7 and 6 lessons). Allow supplementary lessons and retain the course catalog. A published exercise version may have one primary course or none. Filter the shared question bank by subject, grade, lesson and skill (grammar, vocabulary, reading, writing, speaking, listening). Keep skill independent of format. Pilot questions have four options and exactly one correct answer.

Keep stable question and exercise (quiz) identities, original creators and immutable published versions. Each revision records its editor and optional change reason. A published exercise version freezes ordered question versions and teacher-selected point weights. Adding, removing or revising a question creates a new exercise version when published. Preserve originals. Difficulty belongs to the question version and is independent of academic weight.

Allow zero or more ordered requirements on an assignment or exercise, including reusable lesson resources and other exercises. Keep optional recommendations separate. Reject cycles. Prior server-confirmed completion of the required exercise version counts, even at zero. Track material acknowledgment per student and resource. Allow later rules for minimum scores or playback verification. External embeds would require revisiting the runtime policy.

### Assignment and practice lifecycle

An assignment references one published exercise version, its assigning teacher, recipients and deadlines. Group work by subject. Multiple assignments may coexist each week. Featuring one never restricts access.

1. Before practice release, teachers can schedule the version for multiple groups. Deduplicate official eligibility across teachers by student and exercise version. Flag duplicate recipients without exposing another teacher's details. Avoid a second obligation, score or missing penalty. Independently authored exercises with identical questions remain distinct in the pilot.
2. Only recipients can start online during their window. Use server time and record the start against the student and version. Default to 24 hours to start and another 72 hours after start eligibility closes for server receipt. Store both deadlines per assignment. Keep defaults if dashboard controls are deferred. No separate attempt timer or forced exit.
3. Block practice until the last scheduled start window for that version closes. Then release it permanently for unlimited practice to all authenticated students across grades. No new official assignments can use that version. A modified version is eligible. A timely official start keeps its original submission deadline even during practice.
4. A recipient who never started is missing at start close. A started attempt remains pending until submitted or expired at the receipt deadline. Late retries cannot create a new official result. Retain recoverable local work for possible administrative review.

### Attempts, sessions and delivery

The exercise engine distinguishes official and practice attempts explicitly. Bind official attempts to their recipients and permanent student IDs. Standalone practice needs no assignment. Preserve all attempts, individual answers including skips, question versions, timestamps and results for both modes.

Target one active student session. After credential verification, warn before replacing a session and emphasize unfinished work. Confirmation revokes the old session. An offline device learns of revocation upon reconnecting. Require the same student to authenticate again before accessing or syncing saved work. A new login never creates a second official attempt.

Prepare questions and required media locally before starting. Keep keys on the server. Save drafts and pending submissions in IndexedDB on the original browser. Lock answers when the student finishes. Show a prominent offline warning, remaining upload time and a manual retry option. Retry on reconnect while open and recover on return. Device storage can be cleared. Cross-device draft transfer is deferred.

Finalize once per attempt ID. Validate ownership, timing and answers on the server. A retry after lost acknowledgment returns the existing result even after the deadline. Show official scores only after server confirmation.

### Results and corrections

Grade out of 20 using published weights. Allow skipped answers for zero credit. Official averages and progress include one official result per student and exercise version. Include official placement and diagnostic exams in overall progress even without a primary course. Only the primary course receives course credit. Missing and expired work count as zero. An administrator may excuse either, excluding it from calculations while preserving the record. An earned zero remains a score. Pending work and practice do not affect official averages.

An administrator can invalidate a faulty question version globally through a pilot maintenance command. Remove it from active selection, preserve historical references and award full weight on every affected submitted attempt, including skipped answers. Apply the same rule to pending submissions when graded. Recompute from the published weights so repeated corrections never double-credit. Leave missing, expired and excused records alone. Preserve unaffected versions.

### Database review handoff (#5, #18, #19)

The design review is complete. Use the [local PostgreSQL plan](docs/postgres-local.md) for subsequent verification. Test these cases as services become available.

- Two teachers share one student and a question. Each sees only their own assignment results, including after grant changes. Overlapping class selections yield one recipient.
- Concurrent publication and starts cannot create duplicate obligations or attempts. Serialize scheduling against permanent practice release.
- With a Saturday noon opening, default start eligibility closes Sunday noon and upload closes Wednesday noon (Tehran time). A Sunday 11:59 start can submit Monday. Check a missed start, an expired upload, an excuse and a genuine zero separately.
- Retry a confirmed upload after session replacement and after the deadline. Expect the same score and one submission. Reject a different user.
- Review four-option integrity, immutable revisions, prerequisite cycles and prior completion. Invalidate a two-point question twice. A 14/20 missing those points becomes 16/20 once. An already correct answer earns no extra points.

Defer XP and bonuses, personalization, similarity detection, public achievements, editable profiles, full resource and administrative dashboards, and advanced anti-cheating. Retained answer history and difficulty support future XP rules independently of grades.
