# Darsbar · v0.2.0

Darsbar is a Persian and English learning platform for classroom assignments, independent practice and tracking student progress. The classroom pilot is in development.

Use Node.js 24 and npm on Windows or Linux. The landing page and build require no credentials. Login uses local PostgreSQL.

For the current milestone, approved scope, outstanding work and documentation map, start with [PROJECT_STATE.md](docs/PROJECT_STATE.md). GitHub Issues are the only work queue.

## Local development

Run `npm ci`, then `npm run dev`. Open http://localhost:3000/. Edit `src/app/[locale]/page.tsx` to change the page. The npm scripts use `cross-env` to disable Next.js telemetry on both platforms. Keep it installed in production because `npm start` uses it.

For offline development, keep a current local checkout and installed dependencies, PostgreSQL 16 Docker image and Chromium available. Verify the app/build/tests while disconnected; a Git pull alone does not prove dependencies can be installed from cache. If needed, test `npm ci --offline` in a separate clean checkout rather than deleting a working installation. Keep local commits and reconcile through a reviewed PR when GitHub is reachable again. See [the verified PostgreSQL harness](docs/postgres-local.md) for the recorded pinned-image, restricted-role verification procedure. Use synthetic data only.

## Language and fonts

Open `/` for the saved language (Persian on first visit). Use the globe link or visit `/fa` or `/en` directly. Keep matching keys in `messages/fa.json` and `messages/en.json`. Both files are bundled locally. The Arabic subset of Vazirmatn and Latin subset of Inter are variable WOFF2 files from Fontsource. Their SIL Open Font Licenses are in `public/fonts`.

## Production check

Run `npm run typecheck`, then `npm run build` and `npm start -- --hostname 127.0.0.1`. Visit the same URL and stop the server with Ctrl+C. This checks local Node startup only.

See [architecture](ARCHITECTURE.md) and [decisions](docs/agents.md/Decisions.md). The static v0.1.0 demo remains in the archive at `eae007c426d3fff111a31d1854a1d50abb530683`.

## Quality checks

Use a clean checkout and run these commands in order.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies. |
| `npm run lint` | Check Next.js and TypeScript rules with ESLint. |
| `npm run format:check` | Check source, tests and tooling with Prettier. Use `npm run format` to rewrite them. |
| `npm run typecheck` | Generate route types and run strict TypeScript checks. |
| `npm test` | Run unit tests and the [restricted-role check](docs/operations.md) when configured. |
| `npm run build` | Produce the Next.js build required by the smoke tests. |
| `npm run test:e2e` | Start the production server on loopback port 3108 and run Playwright. |

Before the first browser run, install Chromium with `npx playwright install chromium`. On Linux hosts missing browser libraries use `npx playwright install --with-deps chromium`. For an existing Chromium installation, set `CHROMIUM_PATH` to its executable before running `npm run test:e2e`. Use `export CHROMIUM_PATH=/usr/bin/chromium` in Bash or `$env:CHROMIUM_PATH = "C:\Browsers\Chromium\chrome.exe"` in PowerShell, adjusting the path as needed.

Keep port 3108 free. Each test uses an isolated browser context with synthetic accounts only for login checks. The smoke tests cover Persian RTL and English LTR layouts at mobile and desktop widths in both color schemes and reject external browser requests. They also check both local fonts, keyboard switching, refresh, browser Back and the saved preference.

## Pull request CI

[Darsbar CI](.github/workflows/ci.yml) runs on opening or reopening a PR against `develop` and on each new push to that PR. A newer run cancels the previous run for the same PR. One Ubuntu 24.04 job uses Node 24, caches npm downloads and runs `npm ci`, typecheck, ESLint, Prettier, the Next.js build and database-backed tests.

After one production build, CI installs Chromium's headless shell and system dependencies. `node scripts/verify-classroom.mjs --pull --browser` runs the [disposable PostgreSQL 16 harness](docs/postgres-local.md) for fresh and upgrade paths, Vitest, classroom checks, authentication integration and Playwright. Browser tests reuse the upgrade database and build. Synthetic fixture provisioning stays separate from the restricted application role. CI needs only read access to repository contents and uses no deployment secrets.

**Darsbar verification** remains the required job check for `develop`. Run targeted local tests and hand off the PR without waiting for cloud checks. Headquarters verifies final-head CI/CodeQL and coordinates any necessary corrections before owner merge. See [testing responsibilities](AGENTS.md) for sensitive changes.

[CodeQL](.github/workflows/codeql.yml) scans JavaScript and TypeScript together on PRs targeting `develop` or `main` and pushes to either branch. It runs separately without a build. Review findings in GitHub's code scanning alerts. CodeQL is advisory and does not apply fixes.

## ESLint compatibility

Keep ESLint 9.39.5 until the Next.js preset supports ESLint 10 throughout its dependency tree. With `eslint-config-next@16.5.3`, three installed plugins exclude ESLint 10 from their peer ranges. The highest supported major is 9 for `eslint-plugin-import@2.32.0` and `eslint-plugin-jsx-a11y@6.10.2`, and the React plugin `eslint-plugin-react@7.37.5` accepts ESLint 9 starting at 9.7. Recheck with `npm install --dry-run --strict-peer-deps eslint@10` before upgrading. npm currently rejects 10.17.0 with ERESOLVE.

## Disposable PostgreSQL (Linux and Windows)

Use Node 24, npm and Docker Engine or Docker Desktop with Linux containers. Run `npm ci`. Use a fresh terminal. Keep this database disposable and use synthetic accounts only. No VPS settings are needed. Pick an unused port and container name if necessary.

Bash on Linux

```bash
export POSTGRES_PASSWORD=$(node -p "require('crypto').randomBytes(32).toString('hex')")
export DATABASE_URL="postgresql://pilot:$POSTGRES_PASSWORD@127.0.0.1:55432/darsbar_test"
```

PowerShell on Windows

```powershell
$env:POSTGRES_PASSWORD = node -p "require('crypto').randomBytes(32).toString('hex')"
$env:DATABASE_URL = "postgresql://pilot:$($env:POSTGRES_PASSWORD)@127.0.0.1:55432/darsbar_test"
```

Then run these commands in either shell. Wait for pg_isready to report accepting connections.

```text
docker run --rm -d --name darsbar-test -p 127.0.0.1:55432:5432 -e POSTGRES_USER=pilot -e POSTGRES_PASSWORD -e POSTGRES_DB=darsbar_test postgres:16
docker exec darsbar-test pg_isready -U pilot -d darsbar_test
npm run db:check
```

The check runs only SELECT 1. Without DATABASE_URL it exits unsuccessfully with a generic diagnostic. The URL must include a user, encoded password, host and database without query parameters. After testing, run `docker stop darsbar-test` to discard the container and close the terminal. Never commit or print environment values.

## Local authentication pilot

After the disposable database setup above, keep the same terminal open. Never use a real database, real student records or a real account. Set a random signing secret once per environment. This example uses the Playwright server address.

Bash

```bash
export BETTER_AUTH_URL=http://127.0.0.1:3108
export BETTER_AUTH_SECRET=$(node -p "require('crypto').randomBytes(32).toString('hex')")
```

PowerShell

```powershell
$env:BETTER_AUTH_URL = "http://127.0.0.1:3108"
$env:BETTER_AUTH_SECRET = node -p "require('crypto').randomBytes(32).toString('hex')"
```

1. Review `drizzle/0000_identity.sql`. Run `npm run db:migrate` against the fresh local database. Drizzle tracks applied migrations. Only loopback port 55432 and database darsbar_test are accepted by the pilot scripts.
2. Run `npm test`, `npm run test:auth`, `npm run build` and `npm run test:e2e` with the same environment. Use the browser setup above. Auth browser cases skip without DATABASE_URL. Tests add synthetic accounts. Discard the database after use.
3. For manual checks use `npm start -- --hostname 127.0.0.1 --port 3108` after Playwright exits. Visit http://127.0.0.1:3108/fa/login or /en/login. If using the dev server instead, set BETTER_AUTH_URL to its exact origin.

### Owner commands

Restrict the local shell and provisioning database credentials to the owner. The CLI requires an interactive, private terminal supporting the alternate screen. Disable terminal recording. Never supply passwords as command arguments. Use fictional names only.

```text
npm run owner -- upgrade
npm run owner -- create mohammad.azizi student
npm run owner -- aliases mohammad.azizi محمد.عزیزی 00127
npm run owner -- create h.rad teacher,admin
npm run owner -- reset mohammad.azizi
npm run owner -- disable mohammad.azizi
```

On a disposable schema through 0001, run the upgrade before switching to the new login code, with older writers stopped. It reserves all existing usernames and revokes sessions only for students with multiple live sessions. Resolve any conflicts privately and repeat. The aliases command assigns both student aliases once, after account creation. Codes are text, including leading zeros. Never recycle them. See [the permission and verification notes](docs/operations.md).

For students, use a Latin given name or initial, a dot and a surname (up to 30 characters total). Existing names such as m.azizi still work. Persian aliases also accept full dotted names. Internal spaces are unsupported. Adding aliases keeps the original English username, UUID and PIN. Keep the existing staff convention (h.rad). A collision suggests the next available suffix. The terminal displays a new random credential once. Press Enter to clear after private handoff. Verify identity before reset. For the future pilot the owner delivers secrets privately via شاد. Staff credentials are generated with 24 random bytes. There is no self-service change, registration or role editor.

### Trust boundary

HTTP cookies are permitted only on loopback. Off loopback, use an exact HTTPS origin, protect the signing secret and block direct Node access. A trusted reverse proxy must overwrite X-Real-IP with the canonical client address, limit request sizes and avoid logging cookies and bodies. Missing client addresses fail closed. Local testing shares a single IP bucket. Each failed sign-in shows the number of failures and attempts left. The third failure starts a 30-minute countdown. Five failures block sign-in until that countdown expires. All aliases share one counter. Unknown names receive the same feedback. The IP limit remains 50 failures per 15 minutes. Revocation is checked on the server even when a browser retains a cookie. Reassess PIN strength before introducing sensitive records. No VPS setup is part of this change.
