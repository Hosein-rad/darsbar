# Darsbar · v0.2.0

A Persian RTL landing page built with Next.js App Router, React, strict TypeScript and Tailwind CSS. Use Node.js 24 and npm on Linux. No credentials or external services are needed.

## Local development

Run `npm ci`, then `npm run dev`. Open http://localhost:3000/. Edit `src/app/page.tsx` to change the page. The npm scripts disable Next.js telemetry.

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

Before the first browser run, install Chromium with `npx playwright install chromium`. On Linux hosts missing browser libraries use `npx playwright install --with-deps chromium`. Alternatively, use an existing installation with `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e`.

Keep port 3108 free. Each test uses an isolated browser context with no accounts or student records. The smoke tests cover Persian RTL layout at mobile and desktop widths in both color schemes and reject external browser requests. English localization is outside this milestone.
