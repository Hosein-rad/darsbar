# Darsbar contributor instructions

Hosein has final authority over scope, architecture and releases. Read [the handoff](docs/agents.md/README.md), [architecture](ARCHITECTURE.md) and [decisions](docs/agents.md/Decisions.md).

- Use GitHub Issues as the only work queue. Work only on specific issues explicitly released by Hosein. On hold means stop. A tracking issue never authorizes its children. If scope, approval or dependencies are unclear, report the blocker.
- Branch from develop. Commit coherent changes with tests and issue references. Target develop with a pull request. Never merge, deploy, change main or edit archive branches without explicit authorization.
- Keep secrets, credentials and real student records out of Git, logs and fixtures. Use isolated test data. No third-party runtime calls from app or browser. Ask before adding paid services or deciding unresolved architecture, authentication or schema questions.
- Run relevant checks and report commands, results, untested paths and commit links. For static demo changes use `node --test tests/core.test.cjs` and `node --check` on changed scripts. For UI verify Persian and English, mobile and desktop, both themes and keyboard access.
- For authentication or migration work, follow [runtime permission checks and sanitized diagnostics](docs/operations.md).
- Keep architecture and decision records current. Add user-visible changes to CHANGELOG.md.
