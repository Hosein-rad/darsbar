# Darsbar · v0.2.0

A Persian and English landing page built with Next.js App Router, React, strict TypeScript and Tailwind CSS. Use Node.js 24 and npm on Windows or Linux. No credentials or external services are needed.

## Local development

Run `npm ci`, then `npm run dev`. Open http://localhost:3000/. Edit `src/app/[locale]/page.tsx` to change the page. The npm scripts use `cross-env` to disable Next.js telemetry on both platforms. Keep it installed in production because `npm start` uses it.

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
| `npm test` | Render the landing page on the server with Vitest. |
| `npm run build` | Produce the Next.js build required by the smoke tests. |
| `npm run test:e2e` | Start the production server on loopback port 3108 and run Playwright. |

Before the first browser run, install Chromium with `npx playwright install chromium`. On Linux hosts missing browser libraries use `npx playwright install --with-deps chromium`. For an existing Chromium installation, set `CHROMIUM_PATH` to its executable before running `npm run test:e2e`. Use `export CHROMIUM_PATH=/usr/bin/chromium` in Bash or `$env:CHROMIUM_PATH = "C:\Browsers\Chromium\chrome.exe"` in PowerShell, adjusting the path as needed.

Keep port 3108 free. Each test uses an isolated browser context with no accounts or student records. The smoke tests cover Persian RTL and English LTR layouts at mobile and desktop widths in both color schemes and reject external browser requests. They also check both local fonts, keyboard switching, refresh, browser Back and the saved preference.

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
docker run --rm -d --name darsbar-test -p 127.0.0.1:55432:5432 -e POSTGRES_USER=pilot -e POSTGRES_PASSWORD -e POSTGRES_DB=darsbar_test postgres:17
docker exec darsbar-test pg_isready -U pilot -d darsbar_test
npm run db:check
```

The check runs only SELECT 1. Without DATABASE_URL it exits unsuccessfully with a generic diagnostic. The URL must include a user, encoded password, host and database without query parameters. After testing, run `docker stop darsbar-test` to discard the container and close the terminal. Never commit or print environment values.
