# Darsbar contributor instructions

Read [the handoff guide](docs/agents.md/README.md) and [task queue](docs/agents.md/tasks.md) before starting queued work.

- For queue runs, claim one approved Ready task by moving it to In progress with an owner. Re-read the latest file before saving. If another run claimed it, stop. Preserve concurrent edits. Leave drafts alone.
- Work on `preview/v0.1.0`. Limit releases to `darsbar-demo.vercel.app` unless the owner explicitly requests production. Never put secrets or real student data in the repository.
- For app changes run `node --test tests/core.test.cjs` and check changed JavaScript with `node --check`. For UI changes follow the README smoke test instructions and check relevant screens in Persian and English, light and dark, desktop and mobile.
- Verify the deployed revision and acceptance checks before reporting a release. Record evidence and any untested areas in the queue. Move incomplete work to Blocked with the next action. Move completed work to Done with the commit link.
- Update Architecture.md when components, deployment or data flow change. Append durable choices and rationale to Decisions.md. Keep planning instructions current when the handoff changes.
