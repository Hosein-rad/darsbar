# Darsbar project state

Last reviewed: 2026-12-30 (#37 architecture acceptance and #40 authentication release, Asia/Tehran). Baseline: develop at [d34736e6](https://github.com/Hosein-rad/darsbar/commit/d34736e64ee181de829bcdd6fa23855d3b61cd4a).

**Current phase: Foundation Complete checkpoint in progress.** Ready to continue development; not yet approved for real student use. This is the compact entry point, not a task queue or proof of a live deployment. Use the linked sources for details. The owner (Hosein) has final authority. Update this summary on accepted milestones or material changes.

## Purpose and scope

- v0.2.0: build a self-hosted classroom pilot for Hosein's English students. Initial target around 100 students; plan for up to 300–400 students and 3–4 teachers, without overengineering.
- First usable workflow: invited student signs in, completes weekly essential work or optional practice, receives confirmed score; teacher sees featured lesson completion, score and mistakes with expandable history. Admin provisions accounts outside a dashboard for now.
- No signup, profile editing, public parent/admin screens, messaging, payments, XP, badges, attempt timers or tab restrictions. See [decisions 012 and 013](agents.md/Decisions.md) for approved targets and [database handoff](../ARCHITECTURE.md#database-review-handoff-5-18-19) for #5. Hosein accepted #33 in [#5](https://github.com/Hosein-rad/darsbar/issues/5). Classes can be independent. Keep the catalog, defer enrollment history and explicit enrollment, and count official diagnostics and placement exams overall even without a primary course. Hide unverified affiliations and other teachers’ results. Selective profile sharing remains deferred.
- One official opportunity per student and exercise version. Default 24 hours to start, then 72 additional hours to complete. Permanent cross-grade practice opens at the latest scheduled completion deadline. Missing and expired work count as zero unless excused. Keep all answers. Only official work affects progress.
- Pilot targets include explicit teacher grants, versioned prerequisites and single student session with replacement warning (#40). Official assignments use sequential online delivery and locked individual answers; practice may load all items and batch-submit. Both retain server grading and individual answer history. Exam-specific warnings and cross-device attempt recovery belong to #22; #38 stays on hold until exercise engine development. Offline synchronization and adaptive selection are deferred. These require implementation and verification.
- Prioritize decisions expensive to reverse. Defer cheap-to-reverse improvements until needed. Avoid external browser/server runtime requests; locally bundle fonts, icons, UI and translations. No paid services without owner approval.

## Technical baseline

- Next.js App Router, React, strict TypeScript, Tailwind, npm, Node.js 24. Persian-first RTL and English LTR with next-intl, local Vazirmatn/Inter and system light/dark styling. ESLint, Prettier, Vitest, Playwright. Shared accessible UI foundation remains #10.
- PostgreSQL with Drizzle/pg; Better Auth self-hosted database sessions, no JWT yet. Unique internal UUID and dotted Latin username; random six-digit student PIN, stronger staff password, hashes in database. Single login form, owner-only provisioning/reset/deactivation, logout and session revocation. Multiple roles supported; educational record-level authorization still needs implementation. The #40 branch adds Persian usernames and student codes for the same student UUID and PIN, plus confirmed single-session replacement. Owner review and live verification remain pending.
- Two durable environments: production main at darsbar.ir (legacy static demo until approved replacement); development develop at dev.darsbar.ir, protected preview. VPS Ubuntu 24.04, Nginx, HTTPS, PostgreSQL 16; development DB uses separate cluster/port (owner reported). Owner manages VPS; Codex cloud sandbox uses disposable synthetic data, not live VPS credentials. No additional agent privileges.
- Restricted runtime database role differs from migration owner. Cloud build or SELECT 1 cannot prove VPS login permissions. #24/PR #25 added a regression check for restricted-role locking permissions. See [operations](operations.md). Owner reports development login works; cloud checks are not independent live verification.

## Readiness and work references

GitHub [issues](https://github.com/Hosein-rad/darsbar/issues) are authoritative for current work, checklists and known debt; see [initialization tracker #3](https://github.com/Hosein-rad/darsbar/issues/3) for the roadmap. Estimates from earlier discussions are not test coverage.

| Area | State at checkpoint | Issue references |
| --- | --- | --- |
| A · Infrastructure | Development backups operational, owner-reported restore and restart tests. Production readiness still pending. | #14, #26, #28 |
| B · Development workflow | Agreed workflow scope complete; local checks mandatory, GitHub Actions deferred, release tagging and manual rollback documented. Production rollback testing remains #28. | #15 (closed), #28 |
| C · Architecture | Classroom rules and schema accepted; decision 013 and sequential official delivery accepted in #37/#39. Practice delivery clarified. Access and service tests remain. | #4, #16, #5, #37 (closed); #22 |
| D · App foundation | Next.js, tooling, bilingual navigation implemented; UI foundation pending. | #7, #8, #9 (closed), #10, #17 |
| E · Database | Fresh and auth-only upgrades verified locally (#35). Development classroom migration and existing-account login successful (owner-reported); service authorization, operational recovery and production migration remain separate. | #11, #5, #18 (closed); #19, #28 |
| F · Authentication | Existing login, sessions and account management implemented; #40 implements aliases, single-session replacement and local auth regression tests pending review. Broader live verification and record-level isolation remain outstanding. | #6, #24 (closed); #19, #40 |
| G · Student dashboard | Not implemented for the rebuild. | #20 |
| H · Teacher dashboard | Not implemented for the rebuild. | #21, #27 |
| I · Exercise engine | Not implemented for the rebuild. | #22 |

### Development backup checkpoint (owner report, 2026-12-25)

Daily encrypted database/global-role archives at 03:00 Tehran via systemd; 30-day daily and 12-week weekly retention configured. Private decryption key off-server. Manual SCP download command with SHA-256 integrity verification; SSH overdue warning at three days. Tested encryption/decryption, temporary database restore and record counts, off-server download and VPS restart recovery. Production untouched. Not yet observed: first unattended overnight backup, retention expiry, fresh-cluster disaster recovery, production backup and complete production readiness. Manual transfer intentionally retained; recovery is limited by the last successful off-server copy.

- #26: permanent operational documentation (next documentation task; held until released).
- #27: owner-only dashboard overdue-backup reminder (deferred; no app access to backup files or keys).
- #28: production backups, fresh-cluster recovery, isolation, security, health and rollback (production blocker).
- Before real student data: verify recovery, production deployment and record-level authorization. Keep #14 open for remaining production work.

### Next priorities

1. Implement only released #40 under #19 against latest develop, using local Docker PostgreSQL and synthetic accounts. Review migrations (if any), automated test evidence and PR before integration. #19 remains open for later applicable live verification and resource authorization. #18 local and development database integration is accepted; see [verification record](postgres-local.md).
2. Complete remaining application foundation work (#10, #17) and #26 when separately released. Development workflow #15, architecture #16 and schema design #5 are closed. Owner accepts the foundation checkpoint after scope and evidence are reconciled.
3. Verify synthetic flows and #19 access controls, then recovery and isolation under #14/#28 before a separately approved small private beta. Iterate before exam-critical use.
4. Production only after #28 and the pilot release checks have been satisfied and explicitly approved.

This list indicates priority only; no task is authorized by this document.

## Where to look and why

| Source | Responsibility |
| --- | --- |
| [PROJECT_STATE.md](PROJECT_STATE.md) | Compact current snapshot, agreed boundaries and next priorities. Read first; not a duplicate backlog. |
| [AGENTS.md](../AGENTS.md) | Mandatory contributor rules, approvals, security, testing and issue completion. |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Technical structure, data flows and model; distinguishes implemented from planned. |
| [README.md](../README.md) | How to install, run, test and operate the repository locally. |
| [Decisions.md](agents.md/Decisions.md) | Durable choices, rationale and superseded decisions. |
| [Planning and execution](agents.md/README.md) | Headquarters → Infrastructure/Codex → PR → owner review workflow. |
| [operations.md](operations.md) | Operational runbook, runtime privileges, diagnostics and recovery procedures. |
| [CHANGELOG.md](../CHANGELOG.md) | User-visible changes grouped by release. |
| [GitHub Issues](https://github.com/Hosein-rad/darsbar/issues) | Single work queue; roadmap, task checklists, verification, limitations, deferred work and technical debt. Historical tasks.md retired; its old contents remain in Git history. |
| [GitHub pull requests](https://github.com/Hosein-rad/darsbar/pulls) | Reviewable code/document changes, test evidence and integration history. |

For a new question, read this summary first, then the specific issue or relevant detailed source. Check actual code/deployment only when necessary for the decision, verification or debugging. When sources disagree, flag the conflict and resolve it rather than silently treating the snapshot as current evidence.
