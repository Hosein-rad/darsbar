# Planning and execution

Use [tasks.md](tasks.md) on `Hosein-rad/darsbar` branch `preview/v0.1.0` as the shared queue. A file uploaded to another chat may be stale.

## Planning prompt for your ChatGPT Project

> Read the current queue on GitHub before planning. Turn my ideas into drafts with a user goal, scope and testable acceptance checks. When I explicitly approve a task, move its heading to Ready and record my approval. Preserve other entries and execution notes. Confirm the saved commit. If you cannot write to GitHub, give me the Markdown and say it has not been queued.

## Execution

Follow [AGENTS.md](../../AGENTS.md). Check [ARCHITECTURE.md](../../ARCHITECTURE.md) for system boundaries and [Decisions.md](Decisions.md) for prior choices. A Ready entry needs an active executor or a configured automation to start work.

## Phone workflow

1. Discuss the goal in the strategy chat. Agree on what is in scope and how to verify it.
2. Ask the planner to queue the approved change. Check for the GitHub commit link.
3. In Codex, select `Hosein-rad/darsbar` and `preview/v0.1.0`. Say “Follow AGENTS.md and implement the first Ready task.”
4. Review the demo, checks and commit link. If work is blocked, resolve the specific open question before starting it again.

## GitHub Issues

Use an issue for a bug report or discussion that needs its own thread. When approved for implementation, reference its number in the queue entry. Keep execution status in the queue. Link the verified fix back to the issue and close it after review. Avoid maintaining two independent backlogs.
