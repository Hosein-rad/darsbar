# Local PostgreSQL 16 verification plan

[Issue #18](https://github.com/Hosein-rad/darsbar/issues/18) authorizes planning only. Keep Drizzle Kit on auth.ts until Hosein approves the synchronized documentation and releases implementation separately. The [accepted design](../ARCHITECTURE.md#database-review-handoff-5-18-19) supplies test expectations. No classroom SQL has been verified here.

## Recreate an isolated cluster

1. In a clean Docker Desktop / WSL 2 shell, exclude inherited database settings and project environment files. Use a local Docker context only. Resolve the official postgres:16 image once at implementation time, record its immutable digest and platform, then reuse that digest. Record the Git SHA, Docker version and PostgreSQL patch version.
2. Create a fresh disposable container named darsbar-18-test with automatic removal, temporary storage at /var/lib/postgresql/data and only 127.0.0.1:55432 mapped to 5432. Abort on name or port conflicts. Never reuse an existing cluster, tunnel, dump or host data directory. Wait for pg_isready and check the server major version, database and current user on each connection.
3. Generate independent random credentials per run. Supply bootstrap credentials via a temporary restricted secret file outside Git and use process-scoped connection settings for each client. Keep secrets out of command history, output and fixtures. Reject any target other than the newly created local endpoint and darsbar_test before writes.
4. Bootstrap only for provisioning. Create separate non-superuser logins without database creation, role creation, replication or RLS bypass. Give the migrator ownership of the test database and application objects. Runtime must have no ownership or membership in privileged roles. Remove public schema creation rights from PUBLIC. Keep administrative provisioning outside the application.

## Verify permissions through separate connections

Use the [operations regression model](operations.md#repeatable-cloud-check). The owner reports development login works. Exact VPS grants remain unverified. Compare against an owner-supplied sanitized privilege summary before claiming parity.

| Connection | Expected evidence |
| --- | --- |
| Migration owner | After approval, inspect the combined Drizzle SQL and migration history, apply with `npm run db:migrate` to an empty database and repeat to check for no pending changes. Check object ownership, foreign keys, unique constraints and indexes. In a separate disposable run, apply the accepted auth-only migrations, seed synthetic auth records, and then apply the new classroom migrations. Verify existing identities and credential/session records remain intact, recheck runtime permissions and confirm the migration journal. Never use a live database or real records for this upgrade test. |
| Runtime | Grant CONNECT, schema USAGE, SELECT on users, accounts, roles and user_roles, and SELECT/INSERT/UPDATE/DELETE on sessions and login_limits. With a synthetic user, expect SQLSTATE 42501 for both FOR UPDATE and FOR SHARE before granting UPDATE on users.updated_at alone. Retry both successfully. This also permits timestamp edits. |
| Runtime denials | In separate rolled-back probes verify failure for schema creation, application table creation or alteration, account activation, credential changes, role removal and assuming the owner. Check effective privileges including PUBLIC and inherited grants. |

Keep classroom access denied by default. Review a per-operation grant matrix before adding privileges. Exercise allowed writes and rejected operations as runtime. Database grants alone cannot prove student or teacher isolation.

## Evidence and cleanup

- Run the existing `npm test` role regression with a separate disposable fixture owner able to create and assume its temporary role and access fixture objects. Record skips as unverified. Keep these capabilities away from runtime. This transaction-scoped test supplements the independent connections above.
- Seed deterministic fictional students, two teachers, overlapping and unrelated classes, English courses, 21 editable Prospect lessons and sample versions. Test duplicate recipients and concurrent starts, historical scores and repeat submissions. Distinguish database constraints from later service tests for #19 login, membership filtering, ownership, deadlines, diagnostic scoring, practice exclusion and retry recovery. Run `npm run test:auth` and browser checks separately with isolated fixtures as applicable.
- Record date, versions, commands, role purpose, sanitized outcomes and SQLSTATEs in #18. Stop only the container created for this run by captured ID, verify removal, discard secrets and clear process settings even on failure. Repeat from empty storage to confirm reproducibility.
- Require verified recovery and environment isolation under #14/#28 and essential access and scoring checks before owner approval for a small private beta. Local success cannot establish VPS readiness.
