# Local PostgreSQL 16 verification plan

Following approval of #34, Hosein released [#18](https://github.com/Hosein-rad/darsbar/issues/18) for local migration and verification only. The [accepted design](../ARCHITECTURE.md#database-review-handoff-5-18-19) supplies test expectations.

## Target isolation (#64)

The harness starts a separate synthetic development simulation before fresh and upgrade verification. It sets a random cluster_name at container startup, checks every direct connection against the captured marker, database, version and role before writes, and destroys each container. The simulation tests the migration core with an independent fixture connection and simulated approval. It never uses the operator's pin file or URL.

For disposable runs DARSBAR_DISPOSABLE carries a new marker to child processes. requireDisposable installs a pg pool connection hook before migration, owner operations, service tests, authentication fixtures and browser seeding. Both the alternate directory pool and the Playwright server verify runtime_test on each new connection. A host, port and database name match is insufficient. Never supply or copy the marker yourself. Close any conflicting local service safely before running the harness. No forwarding to a persistent database.

## Authentication verification (#40)

Build first and run `node scripts/verify-classroom.mjs --browser`. The harness applies the owner upgrade twice on both paths and runs the DB check as runtime_test. The classroom fixture's temporary grants are removed before authentication verification, including column writes. Browser seeding runs under fixture in a separate process. TEST_RUNTIME_URL overrides DATABASE_URL for the Next server only. The app uses runtime_test with [identity grants](operations.md), including read-only identifiers. Negative probes cover alias deletes, account and activation changes, classroom reads and writes and migration role assumption.

## Local test permission review

The migration carries no runtime grants. The disposable harness grants only these additional classroom privileges after checking the initial denial.

| Operation | Local runtime access | Boundary |
| --- | --- | --- |
| Catalog and assigned work | SELECT on subjects, courses, lessons, assignment_recipients and exercise_items | No membership administration, publishing, aliases or grading keys |
| Start and record answers | SELECT on exercise_attempts and attempt_answers, INSERT on answers and only student_id, exercise_version_id, assignment_id and mode on attempts | Server timestamps and generated attempt IDs. No deletes or edits to answers |
| Confirm result | UPDATE only received_at and score on attempts | Test uses a conditional update. This privilege also permits rewriting grades. Require service authorization and transaction checks before real use |
| Administration and other tables | No further classroom privileges | Fixture setup, historical comparisons and grading-key reads use the migration owner |

These are synthetic SQL probes. Shared role reads span rows. The matrix cannot enforce per-user access or implement publication, recipient locking, grading or correction services. Review those operations separately before expanding access.

## Recreate an isolated cluster

With Node 24 and locked npm dependencies installed, run from the repository root with no local environment files. The harness checks the local Docker endpoint, supplies its bootstrap password via stdin into a restricted tmpfs file and captures the container ID for teardown. On Ubuntu, including GitHub CI, use Docker's default context at `unix:///var/run/docker.sock`. Windows uses the Docker Desktop `desktop-linux` named pipe.

```powershell
node scripts/verify-classroom.mjs --pull
```

Omit `--pull` to reuse the pinned local image. For local browser coverage, build with `npm run build` first and append `--browser` to the Node command. Use installed Playwright Chromium or point CHROMIUM_PATH at a local Chrome executable. The integration suites use an administrative fixture connection for provisioning. Independent runtime probes use separate logins with the same restricted role on two connections.

The upgrade harness copies only 0000 and its journal entry to a temporary directory, applies it using the Drizzle migrator, then seeds auth rows and grants. It then applies 0001 and seeds classroom records before 0002, comparing memberships, direct grants and recipients after upgrade. Both paths apply the full journal twice and compare stored hashes. Keep the original identity SQL unchanged.

1. In a clean Docker Desktop / WSL 2 shell, exclude inherited database settings and project environment files. Use a local Docker context only. Resolve the official postgres:16 image once at implementation time, record its immutable digest and platform, then reuse that digest. Record the Git SHA, Docker version and PostgreSQL patch version.
2. Create a fresh disposable container named darsbar-18-test with automatic removal, temporary storage at /var/lib/postgresql/data and only 127.0.0.1:55432 mapped to 5432. Abort on name or port conflicts. Never reuse an existing cluster, tunnel, dump or host data directory. Wait for pg_isready and check the server major version, database and current user on each connection.
3. Generate independent random credentials per run. Supply bootstrap credentials via a temporary restricted secret file outside Git and use process-scoped connection settings for each client. Keep secrets out of command history, output and fixtures. Reject any target other than the newly created local endpoint and darsbar_test before writes.
4. Bootstrap only for provisioning. Create separate non-superuser logins without database creation, role creation, replication or RLS bypass. Give the migrator ownership of the test database and application objects. Runtime must have no ownership or membership in privileged roles. Remove public schema creation rights from PUBLIC. Keep administrative provisioning outside the application.

## Verify permissions through separate connections

Use the [operations regression model](operations.md#repeatable-cloud-check). The owner reports inspecting existing development role permissions and successful existing-account login after migration 0001. Exact effective post-migration VPS grants have not been independently reviewed; confirm applicable grants and denied operations under #19 before expanding access.

| Connection | Expected evidence |
| --- | --- |
| Migration owner | After approval, inspect the combined Drizzle SQL and migration history, apply with `npm run db:migrate` to an empty database and repeat to check for no pending changes. Check object ownership, foreign keys, unique constraints and indexes. In a separate disposable run, apply the accepted auth-only migrations, seed synthetic auth records, and then apply the new classroom migrations. Verify existing identities and credential/session records remain intact, recheck runtime permissions and confirm the migration journal. Never use a live database or real records for this upgrade test. |
| Runtime | Grant CONNECT, schema USAGE, SELECT on users, accounts, roles and user_roles, and SELECT/INSERT/UPDATE/DELETE on sessions and login_limits. With a synthetic user, expect SQLSTATE 42501 for both FOR UPDATE and FOR SHARE before granting UPDATE on users.updated_at alone. Retry both successfully. This also permits timestamp edits. |
| Runtime denials | In separate rolled-back probes verify failure for schema creation, application table creation or alteration, account activation, credential changes, role removal and assuming the owner. Check effective privileges including PUBLIC and inherited grants. |

Keep classroom access denied by default. Review a per-operation grant matrix before adding privileges. Exercise allowed writes and rejected operations as runtime. Database grants alone cannot prove student or teacher isolation.

## Evidence and cleanup

### Local checkpoint · 2026-12-30

Windows, Docker Desktop engine 29.10.2, linux/amd64, PostgreSQL 16.16. Both fresh and auth-only upgrade paths passed with the pinned image and `node scripts/verify-classroom.mjs --browser`. Both containers were removed. All 31 application tables belonged to the migrator. Two migration passes per path preserved journal hashes. Existing synthetic users, role links, credential value and session token/expiry survived upgrade.

Both paths verified denied privileges (42501), invalid relationships (23503), invalid values (23514) and duplicate rejection (23505). Racing two official inserts produced one attempt. Repeating a conditional confirmation changed zero rows. The original 14/20 remained reproducible after new question versions and grant removal. Practice inserts test database shape only. The harness does not implement scheduling, retry APIs, grading or student isolation.

The initial Vitest regression failed at SET LOCAL ROLE (42501). PostgreSQL 16 requires the fixture creator to be able to assume its new role. Enabling createrole_self_grant = 'set' only for fixture creation resolved it. The harness resets the setting and removes CREATEROLE before auth integration and browser tests. Final results were 4 Vitest, 4 auth integration and 14 Playwright tests passed. No VPS comparison performed.

### Development VPS integration checkpoint · 2026-12-30 (owner-reported)

- Identified PostgreSQL 16 development cluster `dbpilot` on port `55432`; inspected database and existing role permissions.
- Preserved encrypted pre-migration database and global-role backups separately; checked existing migration history and SHA-256 checksum.
- Confirmed classroom migration files on the deployed development application, executed migration 0001 and reported successful post-migration database verification.
- Confirmed successful login with one existing account. Production was excluded from the migration procedure.

Headquarters accepted the owner's report alongside the reviewed local evidence for the #18 database integration milestone. Headquarters did not access the VPS or independently verify live schema counts, journal hashes, effective post-migration privileges or restoration of these specific backups. One login is a smoke test, not authorization coverage. Confirm effective runtime grants and broader synthetic authentication and record-level access in #19; verify server grading, deadline and submission/recovery behavior under #22. Test recovery and environment isolation under #14/#28 before real student use; production migration and rollback remain separate release requirements. Never point the disposable test harness at the durable VPS development or production databases, even when connection coordinates match.

### Subsequent runs

- Run the existing `npm test` role regression with a separate disposable fixture owner able to create and assume its temporary role and access fixture objects. Record skips as unverified. Keep these capabilities away from runtime. This transaction-scoped test supplements the independent connections above.
- Seed deterministic fictional students, two teachers, overlapping and unrelated classes, English courses, 21 editable Prospect lessons and sample versions. Test duplicate recipients and concurrent starts, historical scores and repeat submissions. Distinguish database constraints from later service tests for #19 login, membership filtering, ownership, deadlines, diagnostic scoring, practice exclusion and retry recovery. Run `npm run test:auth` and browser checks separately with isolated fixtures as applicable.
- Record date, versions, commands, role purpose, sanitized outcomes and SQLSTATEs in #18. Stop only the container created for this run by captured ID, verify removal, discard secrets and clear process settings even on failure. Repeat from empty storage to confirm reproducibility.
- Require verified recovery and environment isolation under #14/#28 and essential access and scoring checks before owner approval for a small private beta. Local success cannot establish VPS readiness.
