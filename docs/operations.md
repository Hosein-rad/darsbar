# Operations and authentication readiness

## Lesson from development · 2026-12-24

The owner reports that VPS development login is fixed. The supplied report for `f037d96` showed successful PostgreSQL authentication and ordinary reads but SQLSTATE `42501` on both `users` row locks. Cloud tests had used an owner connection. Neither a successful build nor `SELECT 1` exercises the runtime permissions. Headquarters has not independently verified the VPS role names, grants or remediation commands.

Login uses `FOR UPDATE` and session validation uses `FOR SHARE` to coordinate with credential resets and deactivation. Keep both locks. PostgreSQL requires UPDATE on at least one column even for these locking reads. A database failure can appear as a generic login error and consume throttle reservations. Keep errors generic and allow the limit window to expire before retrying.

## Development classroom migration checkpoint · 2026-12-30

The owner reports completing the development PostgreSQL 16 classroom migration with separate encrypted pre-migration database and global-role backups, migration history/checksum inspection, post-migration checks and a successful login with one existing account. See the [verification record](postgres-local.md). Production was excluded. This is owner-reported evidence, not independent VPS verification. Confirm effective development runtime grants and broader authentication under #19; verify backup recovery, isolation and production migration/rollback under #14/#28 before release.

## Manual development migration 0002 (#64)

Only VPS Infrastructure II after owner acceptance, merge and separate authorization under #19. No production use. The owner reports PostgreSQL 16 development already has pilot_owner ownership of the tables and journal plus USAGE and CREATE on both schemas. No live verification or privilege expansion occurred here. Development shares the local test URL coordinates. Never run disposable migrations, owner commands, resets or test fixtures there.

### Establish trust before connecting

1. Confirm the development machine, local cluster service, data directory and listener using the owner's independent inventory and console. Exclude tunnels, proxies, production and physical clones. Stop if that mapping is unavailable or ambiguous. A physical clone can retain cluster and object IDs.
2. On that independently verified cluster, Infrastructure compares the system identifier from PostgreSQL 16 `pg_controldata` for the inventoried data directory with `SELECT system_identifier FROM pg_catalog.pg_control_system();` through its trusted local administration socket. Use `SELECT oid FROM pg_database WHERE datname='darsbar_test';` and `SELECT oid FROM pg_roles WHERE rolname='pilot_owner';` on the same cluster. Require exactly one match each. Never derive trust from the candidate migration URL.
3. Have Infrastructure install the single line `development:<system_identifier>:<database_oid>:<role_oid>` in Linux file `/etc/darsbar/development-0002`. Both directory and file must be root-owned, real paths without symlinks, and unwritable by group or others. Restrict read access to the migration operator. Keep outside Git, runtime and deployment configuration. Re-establish independently after a rebuild or restore. Never replace a mismatched pin just to pass a check.
4. Use the reviewed clean revision and locked dependencies in a private, unrecorded shell. Inject only `DEVELOPMENT_MIGRATION_URL` from the protected owner secret store for pilot_owner at 127.0.0.1 port 55432 database darsbar_test. No URL options, DATABASE_URL, PG variables or test settings. Never echo secrets, pass URLs in argv or expose the migration environment to the app.

### Preflight, backup and apply

1. Run `npm run db:development -- preflight`. This opens a read-only transaction. Expect `pending` for matching 0000 and 0001 or `applied` for matching 0002. For applied, skip application. Any other outcome means stop. Checks include the pinned system and object IDs, effective and login role, public schema, both schema privileges, object ownership, PostgreSQL 16 catalog definitions, Drizzle journal IDs, timestamps, sequence and LF-normalized SHA-256 against the reviewed files. No schema repair or privilege grants are part of this command.
2. Pause development writers and deployment jobs. Record the revision, history hashes, object counts, effective runtime rights and aggregate counts of classes, memberships, direct grants and recipients privately. Use a separate backup shell with the existing authorized development backup account and no migration credentials. Set `DEV_SOCKET_DIR` to the independently verified absolute development socket directory. Before either dump, use that account and the same explicit socket and port to verify the system identifier and database OID against the trusted record. Stop on mismatch or ambiguity. Stream `pg_dump -h "${DEV_SOCKET_DIR:?}" -p 55432 -Fc -d darsbar_test` and `pg_dumpall -h "${DEV_SOCKET_DIR:?}" -p 55432 -l darsbar_test --globals-only` separately into the owner's encrypted backup process. Never rely on default cluster selection. Never emit plaintext to the terminal or persistent files. Check each pipeline exit including the dump, verify encrypted checksums and off-server copies, and test recovery in isolation before proceeding. Stop for any missing evidence.
3. Obtain explicit owner approval for that target, revision, backup and 0002. Run `npm run db:development -- apply` interactively. Compare the displayed target with the independent record before typing the exact requested phrase. The command repeats preflight, then takes a transaction advisory lock and journal lock and validates again on the same connection. It commits only the reviewed table, constraints, index, journal row and transactional sequence advance. Expect `created` or a verified `applied` no-op. No startup, webhook, build or deployment hook runs it.
4. Rerun `npm run db:development -- preflight` and require `applied`. Inspect `SELECT id,hash,created_at FROM drizzle.__drizzle_migrations ORDER BY id;` against the three reviewed entries. Confirm the new table is empty before use, has the teacher/class primary key, both NO ACTION foreign keys and class_teachers index, and pilot_owner owns it. Compare prior counts and runtime permissions. Clear the dedicated environment. Under #19 separately review effective runtime rights against the directory, grant and review matrices below. Check restricted-role denials and a synthetic smoke test before enabling services. Never give the runtime ownership, blanket privileges or the migration connection.

### Stop and recovery

On timeout, interrupted commit, mismatched history, ownership, permissions, unexpected grants or failed postcheck, keep writers paused. Preserve sanitized status and backup references. Recheck the independent target and read-only preflight before considering retry. A confirmed rollback should show pending with no new relation or journal row. A completed commit should show applied. Stop for review on any inconsistency. Never edit journal rows, drop tables, widen privileges or force a retry. For recovery, decrypt into an isolated PostgreSQL 16 restore process, inspect globals and restore reviewed roles first, then restore the custom archive to a clean isolated database with `pg_restore --exit-on-error --single-transaction`. Verify history, counts, ownership and effective rights. Assess lost writes and obtain separate owner approval before any cutover or destructive recovery.

## Development VPS migration and classroom permission checkpoint · 2027-01-01 (#19)

**Owner-operated and owner-reported evidence, not independent VPS access by Headquarters or Codex.** Approved and deployed revision [`0d811f0`](https://github.com/Hosein-rad/darsbar/commit/0d811f0e40e4308a13bb453b8631f7cbde23caa7) (PR #65); the owner explicitly authorized migration 0002 after the isolated recovery test. The development migration and applicable classroom database grants are complete. Production was excluded; #19 still tracks actual educational route authorization. Do not equate this checkpoint with production or real-student readiness.

### Environment and identity

- Ubuntu development host, PostgreSQL 16.16, cluster `dbpilot` on port 55432, database `darsbar_test`; production cluster `main` on 5432 is separate. Trusted local administration socket: `/var/run/postgresql`. Deployed application: `/srv/darsbar-dev/current/app`; read revision from `/srv/darsbar-dev/current/revision`. Development HTTPS is protected by HTTP Basic Auth and production's webhook is separate.
- `pilot_owner` owns the application tables and Drizzle journal, with USAGE and CREATE on public and drizzle. `pilot_runtime` has public USAGE but not CREATE; drizzle USAGE and CREATE denied. Both roles have no superuser, CREATEROLE, CREATEDB, replication, RLS bypass or memberships in other roles. Runtime has no migration ownership.
- Infrastructure independently compared `pg_controldata` for `/var/lib/postgresql/16/dbpilot` with `pg_control_system()` over the explicit development socket and read the matching database and migration role OIDs. `pilot_owner` already had EXECUTE on `pg_control_system()`. Installed the one-line pin at `/etc/darsbar/development-0002`: real root-owned directory mode 0750, root-owned file mode 0640, operator-group read. Never commit the pin or its values; re-establish identity independently after rebuild/restore.
- Use an isolated private shell (e.g. `env -i HOME="$HOME" PATH="$PATH" TERM="$TERM" bash --noprofile --norc` and `set +o history`). Prompt privately for the protected owner credential, URL-encode the password without logging it, and export only `DEVELOPMENT_MIGRATION_URL`. Never use the runtime connection. The owner cleared the temporary password variable and migration environment and exited the shell afterward.
- The previous disposable URL-only guard could accept the persistent VPS's matching coordinates. #64 strengthens the disposable proof and adds the separate development command; never use disposable harness, owner CLI, resets or fixtures directly against durable databases.

### Owner-controlled backup and recovery

- Before 0002: verified the deployed revision, stopped `darsbar-dev-hook.service` and `darsbar-dev-app.service`, confirmed `darsbar-dev-deploy.service` inactive and zero other connections to `darsbar_test`. The app showed failed/exit-code after shutdown, but MainPID and ControlPID were zero. Production `darsbar-hook.service` remained active. Record these facts; do not assume a stopped app is harmless until connections/processes are checked.
- Scheduled backups were also observed on December 25–31, with the December 31 service run successful. `darsbar-backup.timer` runs daily at 03:00 Tehran via `/usr/local/bin/darsbar-backup` as postgres; GPG public encryption key on the server, secret decryption key held off-server. Retention and production recovery remain #14/#28. The scheduled job's date-based filenames can replace the same day's files; the manual pre-migration checkpoint intentionally uses a unique directory and explicit socket identity validation. Do not replace the scheduled job with a local test fixture.
- Final pre-migration snapshot reference `pre-0002.HXpH8X`: separately streamed database custom archive and global-role SQL through encryption after matching the system and database IDs for each dump on the explicit development socket/port (shell pipeline errors checked). Both encrypted files copied off-server and SHA-256 verified before and after moving to the owner's backup storage outside Git. Ciphertext SHA-256: database `f8ddb4474e9a9997a6b675887af0044397e1387f4e7d4c3d76ac376041794b43`, globals `1979b7b1ecb7c7f1360a4b096c92b53f9141097b4db1b6994cc22bd88f694b27`. Both GPG decrypt checks returned 0; never copy private keys onto the VPS.
- Full isolated recovery passed on Windows Docker Desktop Linux engine using existing postgres:16 image, no network/ports and tmpfs database storage. A separate recovery administrator bootstrapped the clean cluster, then streamed the encrypted globals through local GPG into `psql -X --single-transaction --set=ON_ERROR_STOP=1`, created the isolated target owned by pilot_owner, and streamed the custom archive into `pg_restore --exit-on-error --single-transaction`. Both restore commands returned 0. Use a binary-safe pipe (Windows cmd.exe or compatible native pipeline; do not send binary GPG output through legacy PowerShell text pipelines). Check the isolated target and roles before a restore; never restore to a VPS or the persistent local developer database without a separately approved recovery plan.
- Restored 31 public tables and one journal table, all owned by pilot_owner; matching two journal hashes/timestamps, four empty classroom aggregate counts, eight authentication table ACL entries and 15 column permission summary rows; public/drizzle schema privileges matched baseline. This is actual fresh isolated development recovery, not production recovery, retention validation, or a guarantee about future backups. Recovery container was to be stopped and automatically removed; removal was not separately reported.
- Do not display decrypted global-role SQL; it contains sensitive password verifiers. Earlier inspection exposed development verifiers to the conversation and left temporary plaintext artifacts; immediate rotation was deferred by owner for the pilot. Review credential rotation and local plaintext cleanup before real-data/production gates under #14/#28 (no verifiers or credentials in Git). Use role-name-only or aggregate output.

### Migration execution

In the dedicated shell from the reviewed application directory, the owner ran:

```bash
npm run db:development -- preflight
npm run db:development -- apply
npm run db:development -- preflight
```

The first preflight returned `pending`; apply was explicitly confirmed for the verified target and returned `created`; final preflight returned `applied`. Repeat preflight is safe; don't invoke apply on any unmatched target or unreviewed migration. Only 0002 is supported by this reviewed tooling version. Future migrations need explicit tooling support and separate approval; do not silently extend its allowlist or run it on startup/webhooks.

| Migration | Drizzle journal timestamp | SHA-256 |
| --- | --- | --- |
| 0000_identity | 1798013300401 | 7fb8433fa6add8cc5735bf6fc87349b2cacd9b5fbf2f4590042f8f70692dfffa |
| 0001_classroom | 1798625427109 | 8bfb8b3fcdddb392587017f035368b64a4648398c9d3df3427559a2bf45e933a |
| 0002_teacher_class_grants | 1798742111082 | 5278059e4051153b26ca939d91beeb19e725c21089ea78038e724258552fd009 |

The previous two journal entries remained unchanged; postflight validated reviewed schema/ownership/sequence. The owner additionally confirmed the new table has a teacher_id/class_id primary key, two foreign keys to users/classes, and class_teachers index. The four baseline classroom counts (classes, memberships, direct grants, recipients) remained zero and the new table was empty. Afterward there were 32 public tables, one Drizzle journal table and one sequence (34 objects, not 34 tables).

### Applied runtime grants (owner-reported, #52–#57)

The live role previously had only authentication access (SELECT on accounts, login_identifiers, roles, user_roles and users; SELECT/INSERT/UPDATE/DELETE on login_limits, sessions and verifications; one users UPDATE column). Existing authentication privileges were preserved, including previously existing verifications UPDATE; any further narrowing is a separate reviewed change. No new auth rights, elevated roles or schema ownership granted. The owner applied the following scoped SQL atomically through the development administration connection as effective pilot_owner. This is the executed baseline for Codex to model locally; do not run it automatically or against production.

```sql
BEGIN;
SET LOCAL ROLE pilot_owner;
GRANT SELECT (id,kind,name,active), INSERT (kind,name), UPDATE (active) ON public.organizations TO pilot_runtime;
GRANT SELECT, INSERT (organization_id,name,grade,section,code,period), UPDATE (active) ON public.classes TO pilot_runtime;
GRANT SELECT (class_id,student_id), INSERT (class_id,student_id), DELETE ON public.class_memberships TO pilot_runtime;
GRANT SELECT, INSERT, DELETE ON public.teacher_student_grants, public.teacher_class_grants TO pilot_runtime;
GRANT SELECT (id,teacher_id,exercise_version_id) ON public.assignments TO pilot_runtime;
GRANT SELECT (assignment_id,exercise_version_id,student_id) ON public.assignment_recipients TO pilot_runtime;
GRANT SELECT (id,assignment_id,exercise_version_id,student_id,mode,received_at,score) ON public.exercise_attempts TO pilot_runtime;
COMMIT;
```

Seven GRANT confirmations and COMMIT observed. Effective privilege audit via `has_column_privilege` and `has_table_privilege` across 32 public tables, plus targeted column ACL and DELETE checks, agreed with the approved classroom scope. No assignment or answer deletion, answer/question/version access, score writes, grant pair updates or other educational table grants. Column counts for the new privileges (SELECT/INSERT/UPDATE, DELETE): organizations 4/2/1/no; classes 8/6/1/no; class_memberships 2/2/0/yes; both teacher grant tables 2/2/0/yes; assignments 3/0/0/no; recipients 3/0/0/no; attempts 7/0/0/no. No blanket grants. These are database permissions, not per-user row authorization.

### Live verification and handoff

- One transaction created two fictional users as pilot_owner, switched to pilot_runtime and created organization/class, acquired a class row lock, inserted membership and both grant pairs. Duplicate teacher-class pair rejected (23505); direct grant update, score update and question-version read denied (42501); revocation/removal and deactivation passed. ROLLBACK observed. No persistent synthetic test changes intended. This is SQL-layer evidence, not testing actual educational routes or independent login credentials in each probe.
- Infrastructure cleared the app's failed stop status and restarted only development app and webhook; both reported active. Owner reported protected development preview, existing test-account login, protected page and logout smoke tests passed. Deployed SHA remained `0d811f0e40e4308a13bb453b8631f7cbde23caa7`. No production changes reported. The previous synthetic-user cleanup query was requested, but its separate count was not supplied; rollback is the recorded evidence.
- Keep #19 open for actual #22/#20/#21 routes and negative authorization testing. #66 persistent Windows development/offline readiness is next on the approved roadmap upon acceptance of this checkpoint and separate owner release; keep #22/#38 held. Production recovery, release and real-student gates remain #14/#28. Do not transfer live backups, credentials, the trusted pin or student data into Codex fixtures.

## Repeatable cloud check

Use only the [disposable setup](../README.md#local-authentication-pilot), with no VPS connection or forwarded ports. Run the integrated harness with --browser after building. It supplies per-run proof and invokes migrations, Vitest, auth and browser tests. Standalone skips provide no database evidence.

The test uses the local migration owner for fixture setup and reset. The fixture owner must already be able to create and assume a temporary role. If unavailable, report the check as blocked. Never elevate the application role. The test switches effective identity with SET LOCAL ROLE on one transaction, using a non-superuser NOLOGIN role. It rolls back the role, grants and data. This tests SQL permissions, not independent login credentials or VPS routing.

- The fixture allows schema usage, reads of users, accounts, roles and user_roles, and SELECT, INSERT, UPDATE and DELETE on sessions and login_limits.
- First expect 42501 for login and the shared lock. Then allow UPDATE on users.updated_at alone. This permits actual timestamp edits too. Verify login, session checks, logout and owner reset revocation. Account activation, password writes and role removal must remain denied to runtime.
- This is a local example. Keep manual administration, migrations and runtime separate. Never copy owner access to the app.

## Identity upgrade and runtime permissions (#40)

For local checks use the captured PostgreSQL 16 container in [the harness](postgres-local.md). Schema 0001 already includes login_identifiers. Run the owner upgrade with legacy writers stopped before enabling the new runtime. A conflict rolls back the whole transaction. Inspect normalized keys and their account assignments privately, resolve with the owner and retry without merging accounts or overriding an existing reservation. An upgrade revokes all sessions of a student with multiple live sessions. A rollback cannot restore those tokens.

In addition to the identity grants above, runtime needs SELECT on login_identifiers and SELECT, INSERT and DELETE on verifications for the replacement challenge. No identifier writes, credential updates, role administration or educational grants. Keep all owner access outside the app. Never log challenge cookies or form fields.

## Directory permissions (#53)

The application checks the current admin role on every directory operation. PostgreSQL privileges bound what the service connection can do across rows. The migration owner retains schema and grant administration. Only the disposable fixture provisions synthetic users and inspects historical recipients in the directory test. Never give those powers to the application.

| Operation | Additional restricted database access |
| --- | --- |
| Read and validate parents | SELECT on organizations (id, kind, name, active) and classes (all existing class fields). User and role reads and the users lock privilege already exist for authentication. |
| Create | INSERT on organizations (kind, name) and classes (organization_id, name, grade, section, code, period). Use the default PostgreSQL transaction advisory lock function. |
| Deactivate and lock | UPDATE on active only for organizations and classes. This also permits locking reads. Check active children and current memberships before deactivation. |
| Read, add or remove membership | SELECT and INSERT on class_memberships (class_id, student_id), DELETE on class_memberships. The service targets one exact pair. |

No organization/class deletion, membership updates, assignment history, teacher grants or identity administration are needed. The disposable harness grants these privileges to runtime_test during Vitest and revokes them before authentication and browser tests. Run `node scripts/verify-classroom.mjs` against the pinned local image. A standalone Vitest run without TEST_RUNTIME_URL skips the directory integration case. That local test changed no live privileges; see the development VPS checkpoint above for the later owner-reported grant verification.

## Teacher grant permissions (#54)

In addition to existing identity access, teacher discovery needs SELECT on teacher_student_grants. Admin creation needs INSERT and SELECT for the returned pair key. Revocation needs DELETE and SELECT. Direct pair management needs no UPDATE, membership, organization, class, assignment or result access. The service checks the actor and limits the affected pair because database privileges alone do not enforce row ownership.

Run `node scripts/verify-classroom.mjs` on the pinned disposable image. The grant test uses a temporary NOLOGIN role via SET LOCAL ROLE, with separate fixture access for setup and historical score assertions. Role, grants and fixtures roll back together. The test requires the harness environment and seeded history. It leaves the directory test's grant-table denial and browser runtime permissions intact. That local test changed no live grants; see the development VPS checkpoint above for later verification.

## Teacher class grants (#52)

Apply 0002_teacher_class_grants through the migration owner after 0001. It creates an empty relation without inferring grants or altering privileges. Before enabling discovery, verify the existing #53 directory reads and UPDATE(active) for class and organization row locks, plus #54 pair permissions. Add SELECT on teacher_class_grants for discovery and INSERT and DELETE for administration. No UPDATE on either grant table. Verify with synthetic data under the restricted role. Check duplicate rejection, stale cleanup and denied updates. Never log credentials or session data. That local checkpoint did not verify live grants; see the development VPS checkpoint above.

## Combined classroom verification (#57)

Run `node scripts/verify-classroom.mjs` with the disposable image. In tests/teacher-access.test.tsx the fixture handles synthetic credentials, history and temporary grants. SET LOCAL ROLE switches to a non-owner without inherited privileges. After login and review-only probes, the fixture removes account, identifier, roles catalog and login limit access, removes session creation and restricts session updates to expiry and update timestamps. Session reads and deletion, user reads and locking, and user_roles reads remain necessary for identity verification.

The combined phase adds directory reads and active-column locks, membership pair inserts and deletes, class grant reads/inserts/deletes and individual grant reads/deletes alongside #56 review columns. The separate #54 test covers individual inserts. Negative SQL probes require 42501. Rollback discards these permissions. The shared application login still needs its documented authentication rights. Database grants alone cannot separate users or protect rows from a compromised runtime.

The subsequent owner follow-up under #19 is recorded in the development VPS checkpoint above. This local test changes no live grants.

## Student read permissions (#55)

Self-access uses the existing verified identity permissions. The only additional rights for these reads are SELECT on assignment_recipients (student_id, assignment_id, exercise_version_id) and exercise_attempts (id, student_id, assignment_id, exercise_version_id). The service scopes each query to the verified student. No classroom writes, scores, answers, keys, teacher grants or membership reads are required.

Run `node scripts/verify-classroom.mjs` with the pinned disposable image. The test uses the seeded historical result and practice attempts, switches to a restricted NOLOGIN role with SET LOCAL ROLE, and rolls back the fixtures and temporary permissions. It skips outside the harness without TEST_RUNTIME_URL. No live grants changed.

## Teacher review permissions (#56)

In addition to identity permissions, the historical review service needs only these SELECT columns. Each query checks the verified teacher against the assignment owner.

| Table | Columns |
| --- | --- |
| assignments | id, teacher_id, exercise_version_id |
| assignment_recipients | assignment_id, exercise_version_id, student_id |
| exercise_attempts | id, assignment_id, exercise_version_id, student_id, mode, received_at, score |

Run `node scripts/verify-classroom.mjs` with the pinned disposable image. The fixture connection seeds synthetic history and changes current access. The test uses SET LOCAL ROLE with a temporary NOLOGIN role for service calls and verifies denied classroom writes and denied reads of teacher grants, affiliations, answers and keys. Test grants and data roll back. The test skips without the harness TEST_RUNTIME_URL. No live grants changed.

## Before each release

Record cloud results, VPS development verification and production verification separately. Infrastructure checks each VPS environment only when authorized. No live access is required for cloud checks.

1. Compare deployed SHA, service identity, PostgreSQL version, database, schema, search path, migration journal, object owners and effective runtime privileges. Check actual service configuration for presence only of DATABASE_URL, BETTER_AUTH_URL and BETTER_AUTH_SECRET.
2. Review every new table, column, sequence and function against expected runtime operations. Check grants for the actual creating role, including sequence usage and locking reads. Existing grants need not cover new objects. Test fresh and upgrade migrations on disposable data, including negative checks. Avoid blanket grants and database administration rights.
3. Check HTTPS origin matching, proxy overwriting of the client address, forwarded protocol, network reachability, CPU, memory, disk and connection limits. Confirm a synthetic login, protected access and logout under the runtime identity in authorized development.

## Sanitized incident evidence

An authorized operator runs the existing `darsbar-debug` on the affected environment. Inspect locally and share only the timestamp with time zone, environment, deployed SHA, failing operation, SQLSTATE if available and relevant pass/fail counts. Separate earlier events from diagnostic probes. Omit raw logs, PINs, passwords, cookies, session values, database URLs, student records and environment values.

## Release tagging and manual rollback

### Release checklist

- Work on an approved issue in a reviewable branch targeting develop. Report targeted local checks and [PR verification](../README.md#pull-request-ci) separately. CI includes routine browser regression. Follow [local verification responsibilities](../AGENTS.md) for sensitive changes. Explain skips and resolve CI failures before merge.
- After owner-approved integration, verify the protected development preview, deployed commit SHA and expected behavior. Record evidence separately from local checks. Production remains on main and must not change during development validation.
- For an approved release milestone, record the version, exact accepted commit SHA, changelog, PR references, verification evidence and any migration/configuration changes. Record the last known-good deployed SHA and schema compatibility before deployment. Keep any credentials or environment values outside Git.
- Create an annotated tag `vX.Y.Z` only at an owner-approved release milestone, not at every merge. For example, after checking the exact accepted commit and ensuring the tag name is unused: `git tag -a vX.Y.Z <accepted-commit-sha> -m "Release vX.Y.Z"`, then explicitly push that tag with `git push origin vX.Y.Z`. Replace the placeholders; neither command is authorized by this document. Never move or reuse a published release tag. Keep the changelog and version metadata aligned with the approved version.
- Tagging, merging to main and production deployment are separate actions requiring explicit owner authorization. The current static production demo is not yet a validated Next.js deployment (#28).

### Manual rollback checklist

1. Identify the affected environment, deployed SHA, symptom, time and last known-good release or commit. Stop additional releases to that environment until the owner agrees on recovery. Preserve sanitized logs and evidence. Never assume a successful merge proves the deployed revision.
2. Assess whether the failure is code-only, configuration-related or involves a database migration. Confirm the last known-good application is compatible with the current database schema and configuration. If compatibility is uncertain, stop and investigate rather than blindly reverting code or restoring a dump.
3. For an ordinary code regression, create an approved revert branch from the affected integration branch and revert the identified change. For a merge commit, inspect its parents and the intended mainline before reverting. Review the revert in a PR, run applicable checks, and obtain owner approval before merging; do not reset shared branches or force-push. Development recovery stays on develop and must not change main.
4. For urgent deployment recovery, the authorized VPS operator may restore the recorded last known-good revision using the verified environment-specific deployment procedure. Confirm the exact SHA, dependencies, configuration compatibility and service identity; rebuild/restart only the intended application as needed. Do not copy development credentials or deployment files into production. Reconcile any emergency deployment with a reviewed Git change afterward.
5. For database-related incidents, preserve the current state and assess a forward fix or a separately approved recovery plan. Do not automatically reverse migrations, drop data or restore over a live database. Verify encrypted off-server backups and test recovery in isolation first. Account for potential lost writes since the backup; obtain owner approval before any destructive recovery. See #28 for production backup and fresh-cluster recovery validation.
6. Verify recovery: expected deployed SHA, app startup and health, relevant synthetic user flows, database access and logs. Confirm the unaffected environment stayed unchanged. Record the before/after commit, exact actions, checks, result, remaining issues and elapsed recovery time.

These are approved workflow procedures, not evidence that an operational rollback has been executed. Production-specific deployment commands, health checks, monitoring and rollback validation remain pending in [#28](https://github.com/Hosein-rad/darsbar/issues/28), before switching from the static demo. Owner performs authorized VPS operations; no live access or deployment is authorized by this documentation change.
