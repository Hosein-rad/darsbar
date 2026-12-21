# Darsbar 0.1.0 — bilingual homework prototype

A static, Persian-first English learning prototype with RTL/LTR switching, student exercise history, a teacher review dashboard, and resumable quiz attempts.

## Project guide

[Open the demo](https://darsbar-demo.vercel.app/) · [Working branch](https://github.com/Hosein-rad/darsbar/tree/preview/v0.1.0)

Development happens on `preview/v0.1.0`. The default branch `main` is reserved for a separately approved release.

| Question | Read |
| --- | --- |
| What should Codex do next? | [Task queue](docs/agents.md/tasks.md) |
| How do we hand work over? | [Planning and execution](docs/agents.md/README.md) |
| What rules should Codex follow? | [AGENTS.md](AGENTS.md) |
| How does Darsbar work? | [Architecture](ARCHITECTURE.md) |
| Why did we choose this approach? | [Decision log](docs/agents.md/Decisions.md) |
| What changed for users? | [Changelog](CHANGELOG.md) |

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
