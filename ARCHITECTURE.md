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

## Data flow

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

Plan for Next.js App Router, strict TypeScript and Tailwind on a self-managed VPS with PostgreSQL and Drizzle. Serve assets and uploads through Darsbar. Neither the browser nor the application server should require third-party runtime services. Development downloads are allowed. Target the self-managed Ubuntu VPS. See decision 008 for the pilot. The classroom schema remains pending. See decision 009 for authentication.

Design direction for review: separate course material from assignment rules and individual attempts. Exercises are untimed. Prepare the required materials for offline use, save answers locally and sync them to the server. Finalize each attempt only once even when delivery is retried. See decision 005 for scoring and scope. A restored session continues the original attempt.

### Approved layout

Use a feature-based modular monolith. Create directories only when used. Map @/* to src/*.

- src/app handles routing and composition. Start with a minimal root page. Introduce [locale]/(auth), [locale]/student and [locale]/teacher with localization and their respective features. Keep API routes under src/app/api.
- src/features groups auth, users, classes, courses, lessons, questions, quizzes, assignments, results and resources. Keep queries, validation, actions and components close to their feature.
- Example flow follows src/app/[locale]/student/lessons/[id]/page.tsx → src/features/lessons/queries/get-lesson.ts → src/db. Server code checks authorization. Client components never import database code or grading keys.
- Use src/components/ui and src/components/shared for reusable UI, src/lib for utilities, src/config for settings and src/styles for global styles. Shared modules never depend on routes or features.
- Use src/i18n and messages/fa.json and messages/en.json for translations. Keep public assets in public/fonts, public/images and public/icons. Keep private uploads out of public.
- Use src/db/schema and src/db/index.ts for server-only PostgreSQL access. Root drizzle, scripts, tests and docs contain migrations, maintenance tools, tests and documentation respectively.

### Logical model for the pilot

| Records | Relationship and invariant |
| --- | --- |
| users, roles, user_roles, sessions | Unique sign-in IDs. Many roles per account. Student, teacher, parent and admin. See decision 008. See decision 009 and the identity migration. |
| schools, classes, class_members | Each class has a school, grade and section. Distinguish identically named classes by school and ID. Users can join many classes. |
| subjects, courses, enrollments, lessons | English initially. Prospect 1–3 for grades 7–9 with 8, 7 and 6 editable lessons. Allow supplementary lessons and many courses per student. |
| resources, lesson_resources, resource_completions | Zero or more ordered reusable prerequisites per lesson. Track completion per student and resource. |
| questions, question_versions, question_options | Preserve author and immutable versions. Filter by subject, grade, lesson and skill (grammar, vocabulary, reading, writing, speaking, listening). Four options, exactly one correct. Skill is independent of format. |
| quizzes, quiz_questions | Variable ordered questions. Freeze question versions at publication so later edits cannot change prior grading. |
| assignments, assignment_recipients | Store assigning teacher and quiz. Expand one or many classes, an individual or selected students into unique assignment/student pairs. Optional weekly feature. A recipient without a submission still appears in the teacher view. |
| attempts, answers | Bind attempts to recipients. Essential allows one final submission, practice unlimited. Resume the same attempt. Deduplicate offline retries and grade on server out of 20. Only essential results contribute to progress charts. |

Proposed default is one featured assignment per student per Tehran calendar week across courses. Display week does not limit access. A late upload updates its original assignment. Prerequisite acknowledgment method remains open.
