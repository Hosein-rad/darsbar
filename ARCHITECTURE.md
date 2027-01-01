# Darsbar architecture

## Persistent Windows development (#66)

[Windows setup](docs/windows.md) opts one checkout into a loopback Next.js launcher. Docker volume and cluster identity checks precede explicit local migration or provisioning. The provisioner accepts the verified Drizzle connection so it stays on the checked physical session. The Next.js child receives only restricted database and local authentication settings. Disposable tests and VPS migrations retain separate guards.

## Current application

The v0.2.0 landing page at `src/app/[locale]/page.tsx` is statically generated for Persian and English. The locale layout sets document language, direction and title. Server components use next-intl with bundled dictionaries from `messages`. Tailwind and both font families load locally.

`src/proxy.ts` redirects `/` to the saved locale or Persian. Explicit locale URLs take precedence and ordinary document visits update a one-year first-party preference cookie. The globe is a normal link so browser history retains each locale URL. No database or external service is involved.

Server-only database access starts lazily in `src/db/index.ts` through a shared pg pool and Drizzle. No connection is opened at build time.

### Pilot identity

The only public credential operations are same-origin form POSTs to `/api/{locale}/login` and `/api/{locale}/logout`. The app privately calls Better Auth's username and session APIs with the Drizzle adapter. No catch-all handler is mounted. A first-party signed cookie identifies a database session. `currentIdentity` reloads the account, roles and session on access, checks both time limits and advances idle expiry only up to the absolute deadline. There is no client-side session cache. This identifies the user only. Future resource authorization must be checked separately.

The owner CLI creates users and credential accounts transactionally with Better Auth hashes. IDs are independent of sign-in names. Internal UUID-based .invalid addresses accommodate the adapter without delivery. No role-editing or password-change endpoint exists. Exclusive user locks serialize sign-in with resets and disablement. A staff credential flag prevents a student session or PIN from acquiring staff access. Login limits are PostgreSQL counters keyed by a secret-derived digest of the account UUID, unknown normalized key or client IP.

Under #40, IP reservations remain capped at 50 per 15 minutes. PostgreSQL serializes credential checks per account or unknown name under a counter row lock. The first two failures expire 30 minutes after the first. Failure three starts a new fixed 30-minute window. Failure five blocks further checks until that deadline. Successful checks leave earlier failures intact. A signed, short-lived HttpOnly cookie binds feedback to the submitted identifier. Refresh reads the current count and time remaining from PostgreSQL. The browser timer only controls presentation. All aliases share the same enforcement and feedback, so correlated changes in counts may be observable across aliases.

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

Decisions 012 and 013 govern the classroom design below. These are approved pilot targets. Hosein accepted the [initial design](src/db/schema/classroom.ts) in [#5](https://github.com/Hosein-rad/darsbar/issues/5) on 2026-12-30. Drizzle Kit includes auth.ts and classroom.ts. Migration 0001 adds classroom storage after 0000_identity. Runtime grants, alias backfill and classroom services are separate from schema creation. Fresh and auth-only upgrade migrations were verified locally under #35; the owner reports migration 0001 applied to development PostgreSQL 16 and existing-account login succeeded (#18). Service authorization, effective post-migration privilege review and production migration remain separate.

### Approved layout

Use a feature-based modular monolith. Create directories only when used. Map @/* to src/*.

- src/app handles routing and composition. Start with a minimal root page. Introduce [locale]/(auth), [locale]/student and [locale]/teacher with localization and their respective features. Keep API routes under src/app/api.
- src/features groups auth, users, classes, courses, lessons, questions, quizzes, assignments, results and resources. Keep queries, validation, actions and components close to their feature.
- Example flow follows src/app/[locale]/student/lessons/[id]/page.tsx → src/features/lessons/queries/get-lesson.ts → src/db. Server code checks authorization. Client components never import database code or grading keys.
- Use src/components/ui and src/components/shared for reusable UI, src/lib for utilities, src/config for settings and src/styles for global styles. Shared modules never depend on routes or features.
- Use src/i18n and messages/fa.json and messages/en.json for translations. Keep public assets in public/fonts, public/images and public/icons. Keep private uploads out of public.
- Use src/db/schema and src/db/index.ts for server-only PostgreSQL access. Root drizzle, scripts, tests and docs contain migrations, maintenance tools, tests and documentation respectively.

### Service and presentation boundaries (decision 014)

Build backend-first within the approved modular monolith. Feature services own validated inputs, authorization, business rules and database transactions; expose typed results and stable error codes through the appropriate server action, route or server component boundary. Keep grading keys and privileged modules server-only. UI renders results, handles interaction and translates errors; changing styles or components must not require changing business logic. Keep functional, minimally styled bilingual screens connected to real services, including essential accessibility and mobile behavior. Tests exercise server-side invariants and negative access cases independently of aesthetic choices. Do not introduce a separate service, unnecessary endpoint layer or broad refactor solely for this priority change.

### Mobile-first design and future client compatibility (#50)

- Mobile-first is a permanent design principle for student-facing experiences: begin with small touch-screen layouts, readable content, accessible controls and reliable mobile interaction, then progressively enhance for larger screens. Teacher/admin interfaces remain responsive and may optimize desktop-heavy workflows.
- This principle guides functional UI decisions now; detailed visual design, animations and standalone UI polish remain deferred until the backend-first priorities in decision 014 are satisfied. Do not start a redesign or divert backend work to implement this principle.
- Treat the web interface as one client of the server-side feature services. Keep business rules, authorization, validation, grading, persistence and transactions independent of React, browser navigation and web-specific UI state. Preserve typed, client-independent service contracts and structured errors; adapt them at the transport/presentation boundary.
- Prefer the responsive web application first, with a potential PWA next and a native or cross-platform mobile client (e.g. React Native) later. All clients should reuse the same authoritative backend and database; never duplicate privileged logic or move it into clients. Keep the existing Next.js modular monolith.
- When a separate client is approved, design suitable authenticated API contracts and client-specific session handling around the existing services rather than exposing internal functions or rewriting the backend. No mandatory REST layer, native/PWA implementation, offline exam synchronization, or speculative refactor is authorized now.

### Classroom responsibilities and access

Authentication supplies the stable user ID, roles and current session. Each feature enforces resource access on the server. Hosein holds teacher and administrator roles. Only the administrator provisions accounts, manages schools, institutes and teacher access, excuses absences and corrects grades. Students have no profile editor in the pilot.

Under decision 009 and #40, login_identifiers reserves every canonical English username, including staff. Owner-assigned Persian usernames and student numbers resolve to the same student UUID and PIN. Provisioning and the repeatable owner upgrade use the existing primary key and per-account kind constraint. No schema change is needed. The upgrade locks identity and session tables, checks conflicts and preserves account IDs and hashes. Only students with multiple live sessions lose their sessions. Stop legacy writers before cutover.

Identifiers use NFC, outer trimming, ASCII case folding, Arabic and Persian digit conversion and Arabic kaf/yeh folding to Persian forms. Codes contain 1-30 digits, including leading zeros. Persian names start with a supported letter and may also contain digits, dots and underscores up to 30 characters. Internal spaces, invisible separators and mixed alphabets fail validation. Owner provisioning accepts a Latin given name or initial followed by a dot and surname for students, with optional collision suffixes starting at 2 and a 30-character total limit. Staff naming stays unchanged. Student selection and editing are deferred (#40). No display-name inference or staff alias login.

Sign-in locks the user and student sessions. With a live session, valid credentials yield a two-minute HttpOnly challenge and no committed new session. The verifications row binds the challenge digest to the canonical name and old session ID. Confirmation checks the browser cookie and form digest, verifies the PIN again and consumes the matching challenge inside the transaction. Only a still-live matching session can be replaced. Cancellation discards the challenge. Staff retain their own session policies. Exercise resume remains with #22.

Classroom management keeps a standardized directory with stable organization IDs, classes and current memberships. A class may exist without an organization. A school class has a grade and section. Institute classes have names and codes. Allow no membership or simultaneous memberships, including multiple classes at one institute. Defer explicit student-course enrollment and its history. Grants and assignment recipients suffice for the pilot. Historical rosters are unnecessary for the pilot.

The [#53 directory service](src/features/classroom/directory.ts) accepts session headers and typed resource inputs. Each operation runs inside `withVerifiedIdentity` with the verified user and session locked through commit. An explicit admin role is required, including for reads. An admin who also teaches retains admin access. The service returns stable error codes and exposes no public route. Student membership requires an active account with the student role and matching credential policy. Removing a pair remains possible after account deactivation.

Creation trims and NFC-normalizes labels. Active organization names are distinct within a kind. Within one organization and period (including null), active school classes conflict on grade/section and institute classes on code; display names may match when these identifiers differ. Independent active classes conflict on name within their period. A transaction-scoped advisory lock serializes these checks among service writers without changing the schema. Direct SQL writers do not share that protection automatically. Remove current memberships before deactivating a class and deactivate its classes before retiring an organization. IDs and assignment recipients survive these operations. See [directory permissions](docs/operations.md#directory-permissions-53).

The [#54 grant service](src/features/classroom/grants.ts) requires a verified admin to grant or revoke one teacher–student pair. Both participants must be active with the corresponding roles and matching credential policy for creation. Admins can remove stale pairs. Discovery always uses the verified teacher's own grants, including when that teacher is also an admin. It returns only distinct eligible student IDs. An omitted selection discovers all eligible IDs. An explicit empty selection returns none. Inclusions and exclusions must all be eligible or the request fails without identifying the rejected ID.

Class names, shared students and memberships cannot establish teacher–class access. Only explicit class grants authorize class filters. Selective profile sharing remains deferred.

Eligibility is a current snapshot. At publication (#22), revalidate the teacher session, active student roles and all applicable access paths in the write transaction. Lock the relevant grants and memberships in stable order, reject unauthorized or empty selections, deduplicate recipients and check for existing official opportunities for the version. Freeze the recipient list atomically with the assignment. Later roster changes leave this list intact.

Students see their own records. Teachers see recipients, completion, scores, mistakes and answer history for their own assignments. Revocation removes discovery and new assignment rights while preserving review of the teacher's own historical results. Shared students, classes and questions grant no access to another teacher's results or private practice history.

The [#55 student service](src/features/classroom/student.ts) requires a verified session with the student role on every read. Mixed-role users have the same student scope. The session supplies the immutable student ID. Assignment reads match the exact frozen recipient, even after teacher grant revocation. Attempt reads match the attempt ID and its owner, including private practice. The existing composite foreign key ties official attempts to recipients. Missing and foreign records both return `NOT_FOUND`. Only identifiers and attempt mode leave the service. These reads do not authorize a future write. #22 must recheck identity, ownership and lifecycle rules in the transaction handling each exercise request.

The [#56 teacher review service](src/features/classroom/teacher.ts) scopes every read to the verified teacher's assignment, including for a teacher with an admin role. The roster comes from frozen recipients. A recipient's `resultId` is the confirmed official attempt ID or null. Direct result lookup matches assignment, exercise version and student to that recipient and returns identifiers and the stored decimal score. Missing, foreign, unfinished and practice results all return `NOT_FOUND`. Historical review survives grant revocation and membership changes. It does not authorize new assignments. No affiliation or answer data is returned.

### Teacher class access

Owner direction approved 2026-12-31 under #52. Administrators must be able to grant and revoke a teacher's access to their own class and additional classes explicitly. A class grant permits visibility of that class and its roster and authorizes assignments to its current eligible student members. Unrelated affiliations and other teachers' private assignment results stay hidden. Individual teacher–student grants remain supported.

Combine eligible direct student grants and current memberships of authorized active classes, deduplicate overlapping access paths, and permit individual selection and exclusion within the resulting scope. Removal of one grant or membership removes only that access path, preserving other valid paths and frozen historical recipients/results. Revalidate eligibility atomically at publication (#22). Migration 0002 adds teacher_class_grants. Admin creation validates and locks the active teacher, class and any parent organization. Revocation accepts stale pairs. teacherClasses exposes only ID, name and period. eligibleStudentIds accepts classIds to narrow the union to those authorized rosters (empty array selects none). Inclusions and exclusions are checked within that scope. Unknown and unauthorized classes both yield FORBIDDEN. As with direct grants, teachers cannot select themselves.

For #22, lock participating user, class, organization, grant and membership rows in a consistent key order and recheck role and activation state before freezing recipients. Serialize roster changes through parent locks or use serializable transactions with retries to cover concurrent additions. Discovery never reserves eligibility.

### Classroom service handoff (#57)

Call these server-only modules under `src/features/classroom` with the original request Headers first. The verified session supplies the actor. A teacherId in an admin command identifies the target only. Keep responses scoped to that request.

| Consumer | Calls and contract |
| --- | --- |
| Admin | directory.ts creates and deactivates organizations and classes. addMembership/removeMembership use classId and studentId. grants.ts grantStudent/revokeStudent and grantClass/revokeClass take a teacher and one target ID. Mutations on pairs return void. |
| Teacher dashboard #21 | teacherClasses(headers) lists visible classes. eligibleStudentIds(headers, selection) returns distinct IDs. Use classIds for roster filters. Use getTeacherAssignment, getTeacherRecipient and getTeacherResult in teacher.ts for frozen history even after access changes. |
| Student dashboard #20 | student.ts getStudentSelf, getOwnAssignment and getOwnAttempt return self and resource identifiers. Narrow OwnAttempt by mode before using assignmentId. Practice has a null assignmentId. |
| Publishing #22 | Use discovery for selection only. Implement the transaction checks above at write time. A successful read cannot authorize submission, grading or publication. |

Handle DirectoryError.code at the service boundary. UNAUTHENTICATED requires a fresh session. FORBIDDEN denies a role or selection. NOT_FOUND hides foreign records alongside absent ones. INVALID_INPUT rejects malformed identifiers and unsupported filters. Admin commands can also report CONFLICT, INACTIVE, NOT_TEACHER or NOT_STUDENT. Fail closed on UNAVAILABLE and keep diagnostics sanitized. Under #19 test every actual route for role, resource ownership and stale access before release.

### Content and prerequisites

Subjects contain courses based on textbooks and ordered, editable lessons. Start with English and Prospect 1–3 for grades 7–9 (8, 7 and 6 lessons). Allow supplementary lessons and retain the course catalog. A published exercise version may have one primary course or none. Filter the shared question bank by subject, grade, lesson and skill (grammar, vocabulary, reading, writing, speaking, listening). Keep skill independent of format. Pilot questions have four options and exactly one correct answer.

Keep stable question and exercise (quiz) identities, original creators and immutable published versions. Each revision records its editor and optional change reason. A published exercise version freezes ordered question versions and teacher-selected point weights. Adding, removing or revising a question creates a new exercise version when published. Preserve originals. Difficulty belongs to the question version and is independent of academic weight.

Allow zero or more ordered requirements on an assignment or exercise, including reusable lesson resources and other exercises. Keep optional recommendations separate. Reject cycles. Prior server-confirmed completion of the required exercise version counts, even at zero. Track material acknowledgment per student and resource. Allow later rules for minimum scores or playback verification. External embeds would require revisiting the runtime policy.

### Assignment and practice lifecycle

An assignment references one published exercise version, its assigning teacher, recipients and deadlines. Group work by subject. Multiple assignments may coexist each week. Featuring one never restricts access.

1. Before practice release, teachers can schedule the version for multiple groups. Deduplicate official eligibility across teachers by student and exercise version. Flag duplicate recipients without exposing another teacher's details. Avoid a second obligation, score or missing penalty. Independently authored exercises with identical questions remain distinct in the pilot.
2. Verify recipient, prerequisites and server time at start. The default 24-hour start window includes opening and excludes start close. A timely start can resume until the hard completion cutoff (receipt_closes_at), by default 72 hours after start close. Store both deadlines per assignment. No per-attempt timer.
3. At the latest scheduled completion cutoff for that version, release it permanently for unlimited practice to all authenticated students across grades. Under the version lock, check the existing release before scheduling and keep practice_release.opens_at equal to the latest cutoff for assigned versions. No active-user checks, early release, grace period or reassignment after release. A modified version is eligible.
4. No start by start close means missing. At or after the assignment cutoff, any unfinished attempt is expired. Preserve partial answers. Neither partial work nor a late retry earns official credit.

### Attempts, sessions and delivery

The exercise engine distinguishes official and practice attempts explicitly. Bind official attempts to their recipients and permanent student IDs. Standalone practice needs no assignment. Preserve all attempts, individual answers including skips, question versions, timestamps and results for both modes.

Target one active student session. After credential verification, warn before replacing an active student session. Cancellation preserves the existing session; confirmation revokes it and establishes the replacement. These core identity/session controls belong to #40 under #19. Recheck session validity and ownership on every request. Examination-specific warnings about unfinished work and cross-device resume of the same student's server-confirmed attempt belong to #22; only unconfirmed input may be lost.

For official work, create or reuse the attempt under lock. Return only the first unanswered item in frozen order. Keep grading keys and correctness feedback private until finalization. A saved skip counts as answered. No saved row means unreached. Derive progress without another table.

Each Next request identifies the attempt, position and choice or explicit skip. In one transaction lock the attempt, check for a replay and enforce the server cutoff before any new answer. An identical retry returns current authorized progress or the confirmed result, including after a lost final response past cutoff. Reject conflicting or out-of-order writes. Never reopen expired work. Validate and persist each answer once, with server acceptance time (pending #38). Return the next item in the same response. On the last answer, grade and finalize atomically against frozen weights and applicable invalidations.

On connection loss pause and retry online. Reload authoritative progress after reconnection.

Official assignments require sequential, server-controlled delivery and individually locked answers. Practice exercises may load all questions together and submit answers in a batch rather than enforcing the official per-question delivery and locking flow. Both use the same question bank, frozen question versions, server-side grading and preserved individual answer/attempt history; practice remains excluded from official progress. Never deliver grading keys to the client. Defer offline persistence and synchronization, per-question timers, adaptation and dynamic sequences.

### Results and corrections

Grade out of 20 using published weights. Allow skipped answers for zero credit. Official averages and progress include one official result per student and exercise version. Include official placement and diagnostic exams in overall progress even without a primary course. Only the primary course receives course credit. Missing and expired work count as zero. An administrator may excuse either, excluding it from calculations while preserving the record. An earned zero remains a score. Pending work and practice do not affect official averages.

An administrator can invalidate a faulty question version globally through a pilot maintenance command. Remove it from active selection, preserve historical references and award full weight on every affected submitted attempt, including skipped answers. Apply the same rule to pending submissions when graded. Recompute from the published weights so repeated corrections never double-credit. Leave missing, expired and excused records alone. Preserve unaffected versions.

### Database review handoff (#5, #18, #19)

The design review is complete. Use the [local PostgreSQL plan](docs/postgres-local.md) for subsequent verification. Test these cases as services become available.

- Two teachers share one student and a question. Each sees only their own assignment results, including after grant changes. Overlapping class selections yield one recipient.
- Concurrent publication and starts cannot create duplicate obligations or attempts. Serialize scheduling against permanent practice release.
- With a Saturday noon opening, default start eligibility closes Sunday noon and completion closes Wednesday noon (Tehran time). A Sunday 11:59 start can resume Monday. Reject new answers at Wednesday noon. Check a missed start, an expired attempt, an excuse and a genuine zero separately.
- Retry a confirmed final answer after session replacement and after the deadline. Expect the same score and one submission. Reject a different user.
- Review four-option integrity, immutable revisions, prerequisite cycles and prior completion. Invalidate a two-point question twice. A 14/20 missing those points becomes 16/20 once. An already correct answer earns no extra points.

Defer XP and bonuses, personalization, similarity detection, public achievements, editable profiles, full resource and administrative dashboards, and advanced anti-cheating. Retained answer history and difficulty support future XP rules independently of grades.
