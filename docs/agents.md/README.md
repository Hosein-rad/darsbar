# Planning and execution

Hosein chooses scope and release timing. Headquarters presents options and records approved choices. Infrastructure handles VPS changes separately.

1. Read [PROJECT_STATE.md](../PROJECT_STATE.md) first. Use GitHub Issues as the only work queue. Write an issue following the definition of done in [AGENTS.md](../../AGENTS.md): objective, checklist, decisions, verification, limitations and deferred work. Keep unresolved work on hold. Track related issues under a parent.
2. After Hosein approves a specific task, record the approval and remove its hold. Select develop in Codex and provide the issue link. Never run a whole backlog by default.
3. Follow [AGENTS.md](../../AGENTS.md). Reference the issue in the pull request and include test evidence. Review against the acceptance criteria before integration.
4. Record verification evidence and link any known unresolved work before confirming acceptance and closing the issue. Update the project state on accepted milestones. Production requires separate approval. The existing static deployment needs adaptation before a Next.js release.
