# Darsbar contributor instructions

Hosein has final authority over scope, architecture and releases. Start with [PROJECT_STATE.md](docs/PROJECT_STATE.md). Read the relevant [handoff](docs/agents.md/README.md), [architecture](ARCHITECTURE.md), [decisions](docs/agents.md/Decisions.md) and issues as needed.

- Use GitHub Issues as the only work queue. Work only on specific issues explicitly released by Hosein. On hold means stop. A tracking issue never authorizes its children. If scope, approval or dependencies are unclear, report the blocker.
- Branch from develop. Commit coherent changes with tests and issue references. Target develop with a pull request. Never merge, deploy, change main or edit archive branches without explicit authorization.
- Keep secrets, credentials and real student records out of Git, logs and fixtures. Use isolated test data. No third-party runtime calls from app or browser. Ask before adding paid services or deciding unresolved architecture, authentication or schema questions.
- Run relevant checks and report commands, results, untested paths and commit links. For static demo changes use `node --test tests/core.test.cjs` and `node --check` on changed scripts. For UI verify Persian and English, mobile and desktop, both themes and keyboard access.
- Codex runs targeted local tests during development. [GitHub CI](README.md#pull-request-ci) handles routine full-suite verification on develop PRs, including Playwright. Avoid repeating successful CI checks locally without a reason. Sensitive authentication, authorization, database and architectural changes still require appropriate local verification. Submit the PR after local verification and hand off immediately; do not poll or wait for GitHub CI or CodeQL to finish. Report cloud checks as pending/not checked unless their results are already known. Headquarters verifies the final PR-head checks and investigates failures (or hands necessary corrections back to Codex); the owner merges only after required checks pass and any security findings are dispositioned. Owner review and merge authorization remain manual.
- For authentication or migration work, follow [runtime permission checks and sanitized diagnostics](docs/operations.md).
- Follow the backend-first priority in decision 014: put authorization, business rules, validation and errors in server-side feature services with typed contracts; keep functional, accessible presentation separate. Do not start standalone aesthetic work before release. Priority changes do not authorize implementation.
- Keep architecture and decision records current. Add user-visible changes to CHANGELOG.md.

## Issue lifecycle and definition of done

Every significant work item records:

1. Objective and scope, including dependencies and exclusions.
2. Checklist of acceptance criteria; mark only verified completed items.
3. Decisions and rationale (link durable architecture decisions).
4. Verification: commands/checks, results, environment, commit/PR, date; distinguish owner-reported VPS observations from cloud tests and explicitly identify untested cases.
5. Known limitations, failures and compromises.
6. Deferred work linked to open issues with clear acceptance criteria and applicable milestone.

Use the parent roadmap for overview; put detail in the task issue, chronological evidence in comments and lasting instructions in the appropriate Markdown documentation. Apply meaningful labels: `technical-debt` for known compromises or cleanup, `production-blocker` for must-fix before launch, `deferred` for intentionally postponed work, `documentation`, `security` and relevant area labels. Do not label ordinary unfinished feature work as technical debt merely because it is pending.

Before closing an implemented issue, record these sections and confirm owner acceptance. Any unresolved work must have an explicit follow-up issue or be explicitly declined with rationale; never silently mark an unverified item complete. If an issue is withdrawn or duplicated, record the reason and link its replacement where applicable. Merge is not proof of deployment or verification. Keep roadmap issues open until their scoped criteria are accepted. Update PROJECT_STATE.md at accepted milestones or material changes; do not mirror the whole issue queue into it. No separate tasks.md or technical-debt.md.
