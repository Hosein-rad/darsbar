# Darsbar · v0.2.0 planning

The classroom rebuild is on hold. This branch still contains the static prototype. See [GitHub Issues](https://github.com/Hosein-rad/darsbar/issues), [handoff](docs/agents.md/README.md), [contributor rules](AGENTS.md), [architecture](ARCHITECTURE.md) and [decisions](docs/agents.md/Decisions.md).

Use `develop` for integration. Only an approved release goes to `main`. The [v0.1.0 snapshot](https://github.com/Hosein-rad/darsbar/tree/archive/v0.1.0) preserves the production baseline.

## Static demo only

Use fictional accounts. This demo stores results in the browser.

## Run locally

```sh
python -m http.server 8765 -d public
```

Open http://localhost:8765.

## Demo accounts

All accounts use PIN `1234` (Persian and Arabic digits are accepted).

- Teacher: `hrad` (Hossein Nokte Rad)
- Student: `stud1` (Mohammad Zare)
- Student: `stud2` (Reza Nokte Sinaei)

The login screen lets you select a demo account directly.

## Checks

```sh
node --check public/app.js
node --check public/lessons.js
node --test tests/core.test.cjs
```

For browser smoke tests, install Playwright separately and run the local web server. The test script checks real UI interactions and mobile overflow.

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/smoke.cjs
BASE_URL=http://127.0.0.1:8765 node tests/motion.cjs
node tests/theme.cjs
```

Optional: `CHROMIUM_PATH` selects a system Chromium executable; `BASE_URL` selects another test host; `SCREENSHOT_DIR` enables screenshots (create that directory first).

## Important limitations

This is not a production authentication or data system. PINs, quiz answers and grading are client-side, and results live in browser-local storage; session and unfinished quizzes are saved in session storage. The teacher sees only submissions made in that browser. Demo accounts and data must not be used for real student records. Use a server with authenticated sessions, database-backed submissions, server-side grading and role-based authorization before real use. Keep the future separate admin dashboard behind its own server permissions; there is no admin UI in this version.
