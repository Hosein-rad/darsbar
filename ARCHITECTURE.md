# Darsbar architecture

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

- The current app is HTML, CSS and JavaScript. The browser renders screens and calls the repository functions in `public/app.js` for demo login, attempt history and submissions.
- Keep lesson content independent of the screen layout. A future backend must keep grading keys on the server, validate submissions, and enforce who can see each result.
- Preserve individual attempts and the question version used for grading so edits to a lesson do not change past results.
- Teacher review covers a class. A future admin area needs its own permissions and routes. No admin features are implemented.

## Delivery

The current VPS webhook publishes static files from main. Before switching to Next.js, validate the Node build, process management, database migrations, health checks and rollback separately. Verify backups and restoration before collecting real student data.

## Planned rebuild · v0.2.0

See [classroom decisions](docs/agents.md/Decisions.md) for product scope. The sections above describe the current prototype.

Plan for Next.js App Router, strict TypeScript and Tailwind on a self-managed VPS with PostgreSQL and Drizzle. Serve assets and uploads through Darsbar. Neither the browser nor the application server should require third-party runtime services. Development downloads are allowed. Target the self-managed Ubuntu VPS. Folder layout, schema and authentication remain open.

Design direction for review: separate course material from assignment rules and individual attempts. Exercises are untimed. Prepare the required materials for offline use, save answers locally and sync them to the server. Finalize each attempt only once even when delivery is retried. See decision 005 for scoring and scope. A restored session continues the original attempt.

### Proposed v0.2.0 data model for review

| Records | Purpose |
| --- | --- |
| users, courses, enrollments | One teacher owns each course initially. Students can enroll in several courses. |
| lessons | Ordered course entries. A lesson can represent a textbook unit for now. |
| resources, lesson_resources, resource_completions | Link reusable materials in order. Record who completed which resource. No links means no prerequisites. |
| quizzes, questions, quiz_questions | Attach an ordered set of questions to a lesson quiz. Optional topic labels describe content independently of the answer format. |
| assignments | Link a student to a lesson quiz, specify essential or practice, and optionally feature it for a week. |
| attempts, answers | Save progress and finalized results. Preserve the presented question versions and keep grading keys server-side. |

Proposed default: at most one featured assignment per student per Tehran calendar week across courses. Keep the display week separate from access dates. Fetch students even when there is no submission. Show a score only after server confirmation. Expand history on demand. A late upload updates its original assignment.

Open for review: whether a student confirms preparation manually or the system checks video progress. Acknowledgment records what the student reports. It cannot prove comprehension.
