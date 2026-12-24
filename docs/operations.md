# Authentication readiness

## Lesson from development · 2026-12-24

The owner reports that VPS development login is fixed. The supplied report for `f037d96` showed successful PostgreSQL authentication and ordinary reads but SQLSTATE `42501` on both `users` row locks. Cloud tests had used an owner connection. Neither a successful build nor `SELECT 1` exercises the runtime permissions. Headquarters has not independently verified the VPS role names, grants or remediation commands.

Login uses `FOR UPDATE` and session validation uses `FOR SHARE` to coordinate with credential resets and deactivation. Keep both locks. PostgreSQL requires UPDATE on at least one column even for these locking reads. A database failure can appear as a generic login error and consume throttle reservations. Keep errors generic and allow the limit window to expire before retrying.

## Repeatable cloud check

Use only the [disposable setup](../README.md#local-authentication-pilot), with no VPS connection or forwarded ports. After `npm run db:migrate`, run `npm test` and confirm the restricted runtime test passed. It skips without DATABASE_URL. Run `npm run test:auth` and the browser suite separately.

The test uses the local migration owner for fixture setup and reset. The fixture owner must already be able to create and assume a temporary role. If unavailable, report the check as blocked. Never elevate the application role. The test switches effective identity with SET LOCAL ROLE on one transaction, using a non-superuser NOLOGIN role. It rolls back the role, grants and data. This tests SQL permissions, not independent login credentials or VPS routing.

- The fixture allows schema usage, reads of users, accounts, roles and user_roles, and SELECT, INSERT, UPDATE and DELETE on sessions and login_limits.
- First expect 42501 for login and the shared lock. Then allow UPDATE on users.updated_at alone. This permits actual timestamp edits too. Verify login, session checks, logout and owner reset revocation. Account activation, password writes and role removal must remain denied to runtime.
- This is a local example. Keep manual administration, migrations and runtime separate. Never copy owner access to the app.

## Before each release

Record cloud results, VPS development verification and production verification separately. Infrastructure checks each VPS environment only when authorized. No live access is required for cloud checks.

1. Compare deployed SHA, service identity, PostgreSQL version, database, schema, search path, migration journal, object owners and effective runtime privileges. Check actual service configuration for presence only of DATABASE_URL, BETTER_AUTH_URL and BETTER_AUTH_SECRET.
2. Review every new table, column, sequence and function against expected runtime operations. Check grants for the actual creating role, including sequence usage and locking reads. Existing grants need not cover new objects. Test fresh and upgrade migrations on disposable data, including negative checks. Avoid blanket grants and database administration rights.
3. Check HTTPS origin matching, proxy overwriting of the client address, forwarded protocol, network reachability, CPU, memory, disk and connection limits. Confirm a synthetic login, protected access and logout under the runtime identity in authorized development.

## Sanitized incident evidence

An authorized operator runs the existing `darsbar-debug` on the affected environment. Inspect locally and share only the timestamp with time zone, environment, deployed SHA, failing operation, SQLSTATE if available and relevant pass/fail counts. Separate earlier events from diagnostic probes. Omit raw logs, PINs, passwords, cookies, session values, database URLs, student records and environment values.
