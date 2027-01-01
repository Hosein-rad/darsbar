# Darsbar project state

Last reviewed: 2027-01-01 (Asia/Tehran, owner-reported development migration 0002 and runtime verification). Verified live code baseline: [0d811f0](https://github.com/Hosein-rad/darsbar/commit/0d811f0e40e4308a13bb453b8631f7cbde23caa7) (merged #65).

**Current phase: Foundation Complete checkpoint in progress.** Ready to continue development; not yet approved for real student use. This is the compact entry point, not a task queue or proof of a live deployment. Use the linked sources for details. The owner (Hosein) has final authority. Update this summary on accepted milestones or material changes.

## Purpose and scope

- v0.2.0: build a self-hosted classroom pilot for Hosein's English students. Initial target around 100 students; plan for up to 300–400 students and 3–4 teachers, without overengineering.
- First usable workflow: invited student signs in, completes weekly essential work or optional practice, receives confirmed score; teacher sees featured lesson completion, score and mistakes with expandable history. Admin provisions accounts outside a dashboard for now.
- No signup, profile editing, public parent/admin screens, messaging, payments, XP, badges, attempt timers or tab restrictions. See [decisions 012 and 013](agents.md/Decisions.md) for approved targets and [database handoff](../ARCHITECTURE.md#database-review-handoff-5-18-19) for #5. Hosein accepted #33 in [#5](https://github.com/Hosein-rad/darsbar/issues/5). Classes can be independent. Keep the catalog, defer enrollment history and explicit enrollment, and count official diagnostics and placement exams overall even without a primary course. Hide unverified affiliations and other teachers’ results. Selective profile sharing remains deferred.
- One official opportunity per student and exercise version. Default 24 hours to start, then 72 additional hours to complete. Permanent cross-grade practice opens at the latest scheduled completion deadline. Missing and expired work count as zero unless excused. Keep all answers. Only official work affects progress.
- Pilot targets include explicit teacher grants, versioned prerequisites and single student session with replacement warning (#40). Official assignments use sequential online delivery and locked individual answers; practice may load all items and batch-submit. Both retain server grading and individual answer history. Exam-specific warnings and cross-device attempt recovery belong to #22; #38 stays on hold until exercise engine development. Offline synchronization and adaptive selection are deferred. These require implementation and verification.
- Prioritize AI-dependent backend, authorization, exercise services, API/service contracts, testing and operations before visual refinement (decision 014). Keep interfaces functional, accessible, minimally styled and connected to real services. Separate server-side business rules, validation and structured errors from presentation. Defer cheap-to-reverse visual improvements. Avoid external browser/server runtime requests; locally bundle fonts, icons, UI and translations. No paid services without owner approval.

## Technical baseline

- Next.js App Router, React, strict TypeScript, Tailwind, npm, Node.js 24. Persian-first RTL and English LTR with next-intl, local Vazirmatn/Inter and system light/dark styling. ESLint, Prettier, Vitest, Playwright. Essential accessible controls are added as needed; standalone visual refinement in #10 is on hold.
- PostgreSQL with Drizzle/pg and Better Auth database sessions. Stable UUIDs, six-digit student PINs, stronger staff passwords and multiple roles. Owner-only provisioning, reset and deactivation. [#40](https://github.com/Hosein-rad/darsbar/issues/40) is closed. Hosein accepted live development authentication at [a3c6b4c](https://github.com/Hosein-rad/darsbar/commit/a3c6b4c47ff1fd811124483c33286aab59901f74), including aliases, confirmed student session replacement and account-wide throttling. This is owner-reported VPS evidence. The #53 service tests use disposable local PostgreSQL and synthetic identities. #19 remains open for record-level authorization.
- Two durable environments: production main at darsbar.ir (legacy static demo until approved replacement); development develop at dev.darsbar.ir, protected preview. VPS Ubuntu 24.04, Nginx, HTTPS, PostgreSQL 16; development PostgreSQL cluster dbpilot on port 55432, darsbar_test, separate from production main on 5432 (owner reported). Owner manages VPS; Codex cloud sandbox uses disposable synthetic data, not live VPS credentials. No additional agent privileges.
- Restricted runtime database role differs from migration owner. Cloud build or SELECT 1 cannot prove VPS login permissions. #24/PR #25 added a regression check for restricted-role locking permissions. See [operations](operations.md). Owner reports development login works; cloud checks are not independent live verification.

## Readiness and work references

GitHub [issues](https://github.com/Hosein-rad/darsbar/issues) are authoritative for current work, checklists and known debt; see [initialization tracker #3](https://github.com/Hosein-rad/darsbar/issues/3) for the roadmap. Estimates from earlier discussions are not test coverage.

| Area | State at checkpoint | Issue references |
| --- | --- | --- |
| A · Infrastructure | Development backups operational, owner-reported restore and restart tests. Production readiness still pending. | #14, #26, #28 |
| B · Development workflow | Targeted local checks and [develop PR verification](../README.md#pull-request-ci) including Playwright. CodeQL is advisory. Production rollback testing remains #28. | #15 (closed), #44, #28 |
| C · Architecture | Classroom rules and schema accepted; decision 013 and sequential official delivery accepted in #37/#39. Practice delivery clarified. Access and service tests remain. | #4, #16, #5, #37 (closed); #22 |
| D · App foundation | Next.js, tooling, bilingual navigation and basic themes implemented; minimum accessible controls and responsive checks alongside functional features; polish deferred. | #7, #8, #9 (closed), #10, #17 |
| E · Database | Fresh and auth-only upgrades verified locally (#35). Development migrations 0000–0002, full isolated pre-0002 recovery, restricted runtime grants and login smoke test successful (owner-reported). Production migration/recovery remain separate. | #11, #5, #18 (closed); #19, #28 |
| F · Authentication and access | Authentication, the admin directory, individual grants and student isolation are accepted. Teacher ownership and historical review are accepted. Class grants are accepted. Cross-service regression and handoff are accepted. #64 migration safeguards accepted; development 0002 and classroom runtime verification completed (owner-reported), actual educational route checks remain. | #6, #24, #40, #53, #54, #55, #56 (closed), #19, #52/#57/#64 (closed) |
| G · Student dashboard | Not implemented for the rebuild. | #20 |
| H · Teacher dashboard | Not implemented for the rebuild. | #21, #27 |
| I · Exercise engine | Not implemented for the rebuild. | #22 |

### Development backup checkpoint (owner report, 2026-12-25)

Daily encrypted database/global-role archives at 03:00 Tehran via systemd; 30-day daily and 12-week weekly retention configured. Private decryption key off-server. Manual SCP download command with SHA-256 integrity verification; SSH overdue warning at three days. Tested encryption/decryption, temporary database restore and record counts, off-server download and VPS restart recovery. Production untouched. Subsequent owner evidence (2027-01-01): scheduled daily archives observed, fresh pre-0002 encrypted off-server snapshots restored into a separate temporary PostgreSQL 16 cluster and verified. Retention expiry, production backup/recovery and complete production readiness remain unverified. Manual transfer intentionally retained; recovery is limited by the last successful off-server copy.

- #26: permanent operational documentation (held until separately released; prioritize alongside development-side operations).
- #27: owner-only dashboard overdue-backup reminder (deferred; no app access to backup files or keys).
- #28: production backups, fresh-cluster recovery, isolation, security, health and rollback (production blocker).
- Before real student data: verify recovery, production deployment and record-level authorization. Keep #14 open for remaining production work.

### Next priorities — backend first (decision 014)

1. #52/#57/#64 are accepted and closed. Owner operated [manual development 0002 and runtime verification](operations.md#development-vps-migration-and-classroom-permission-checkpoint--2027-01-01-19) under #19, including full isolated recovery and successful live smoke test. Headquarters review/acceptance of the reported checkpoint is pending; #19 remains open through actual educational route authorization tests.
2. [#66](https://github.com/Hosein-rad/darsbar/issues/66) — persistent Windows development environment and disconnected development verification, next after acceptance of this checkpoint and separate owner release. Keep #22/#38 held until separately released after #66. Do not wait for closure of #19.
3. Exercise engine #22: separately release #38 additive answer timestamp migration at this stage, then implement assignment lifecycle, authoritative attempts, grading, retry/recovery, practice and deadline safeguards. Local PostgreSQL 16 synthetic tests, typed contracts, validation and stable error codes; no client-side grading or offline exam sync.
4. Connect minimal functional student (#20) and teacher (#21) dashboards to these services. Retain seeded pilot assignments; do not expand authoring scope. Implement essential accessible controls as needed and verify both languages, mobile, keyboard, contrast and same-origin assets (#17). Complete applicable #19 record-level tests with these features.
5. In parallel as separately released, complete development-side operational checks/documentation (#14/#26/#28) and mandatory local regression checks as features land. Before any real student data or production switch, satisfy #14/#28 recovery/security/deployment gates and applicable feature/authorization acceptance; separate owner approval required.
6. Engineering maintenance #44 remains non-blocking; address material security findings promptly and retain optional GitHub CI. Standalone visual polish (#10) and backup dashboard reminder (#27) remain deferred. No new milestone or scope expansion.

Offline development readiness is tracked under #66 (on hold pending checkpoint acceptance and explicit release): retain a persistent, isolated fictional local development database and installed dependencies, safe local migrations, local instructions and verify disconnected operation. Automated tests continue to use separate disposable fixtures. Do not copy VPS databases/backups/credentials or treat offline development as offline exam delivery.

This sequence indicates priority only; no implementation, merge or deployment is authorized by the roadmap itself.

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
