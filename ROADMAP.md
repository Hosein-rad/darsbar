# Darsbar roadmap

## v0.2.0 — Classroom pilot

**Last reviewed:** 2027-01-01 (Asia/Tehran)  
**Goal:** Deploy the pilot on the production VPS and begin onboarding real students after owner acceptance.  
**Current phase:** Foundation complete checkpoint in progress.

| Project start | Current estimate | Pilot launch |
| :-----------: | :--------------: | :----------: |
| 0% | **48%** | 100% |

**Overall progress:** `██████████░░░░░░░░░░` **48% complete · 52% remaining**

The percentages estimate the share of total planned pilot effort completed. The exercise engine and dashboards carry more weight than individual fixes or administrative tasks. The figures are planning estimates, independent of test coverage and release approval.

### Weighted overview

| # | Phase | Weight | Completion | Weighted points |
| -: | --- | ---: | ---: | ---: |
| 1 | [Development workflow](#1-development-workflow) | 5% | ✅ 100% | 5.0 |
| 2 | [Architectural planning](#2-architectural-planning) | 7% | ✅ 100% | 7.0 |
| 3 | [Application foundation](#3-application-foundation) | 6% | 85% | 5.1 |
| 4 | [Database implementation](#4-database-implementation) | 10% | ✅ 100% | 10.0 |
| 5 | [Authentication and authorization](#5-authentication-and-authorization) | 12% | 90% | 10.8 |
| 6 | [Development infrastructure](#6-development-infrastructure) | 7% | 90% | 6.3 |
| 7 | [Offline development preparedness](#7-offline-development-preparedness) | 4% | 95% | 3.8 |
| 8 | [Exercise engine](#8-exercise-engine) | 23% | 0% | 0.0 |
| 9 | [Student dashboard](#9-student-dashboard) | 10% | 0% | 0.0 |
| 10 | [Teacher dashboard](#10-teacher-dashboard) | 10% | 0% | 0.0 |
| 11 | [Production and launch readiness](#11-production-and-launch-readiness) | 6% | 0% | 0.0 |
| | **Total** | **100%** | **48%** | **48.0** |

### Detailed progress

#### 1. Development workflow

**100%** · [#15](https://github.com/Hosein-rad/darsbar/issues/15) · [#44](https://github.com/Hosein-rad/darsbar/issues/44)

- [x] Git branching and pull request workflow
- [x] Repository documentation
- [x] Headquarters and Codex responsibilities
- [x] Versioning and rollback procedures
- [x] GitHub CI and CodeQL
- [x] Branch protection and review standards

#### 2. Architectural planning

**100%** · [#16](https://github.com/Hosein-rad/darsbar/issues/16) · [#5](https://github.com/Hosein-rad/darsbar/issues/5) · [#37](https://github.com/Hosein-rad/darsbar/issues/37)

- [x] Modular monolith and technology stack
- [x] Database relationships and service boundaries
- [x] Authentication and access policies
- [x] Assignment and practice delivery rules
- [x] Backend-first development strategy

#### 3. Application foundation

**85%** · [#17](https://github.com/Hosein-rad/darsbar/issues/17) · [#50](https://github.com/Hosein-rad/darsbar/issues/50)

- [x] Next.js, TypeScript and Tailwind
- [x] Persian and English localization
- [x] Light and dark themes
- [x] Local fonts and assets
- [ ] Mobile-first and future multi-client documentation follow-up
- [ ] Dashboard accessibility and responsive verification

#### 4. Database implementation

**100% of the accepted database foundation** · [#18](https://github.com/Hosein-rad/darsbar/issues/18) · [#64](https://github.com/Hosein-rad/darsbar/issues/64)

- [x] Core database schema
- [x] Authentication tables
- [x] Classroom and membership tables
- [x] Exercise, assignment and attempt tables
- [x] Teacher–student and teacher–class relationships
- [x] Migration safeguards
- [x] Development PostgreSQL verification through migration 0002

Later feature migrations are counted under their respective features. Production migration and recovery are counted under launch readiness.

#### 5. Authentication and authorization

**90%** · [#19](https://github.com/Hosein-rad/darsbar/issues/19) · [#40](https://github.com/Hosein-rad/darsbar/issues/40) · [#52](https://github.com/Hosein-rad/darsbar/issues/52)

**Authentication — 100%**

- [x] Login aliases, student PINs and staff passwords
- [x] Session management and confirmed replacement
- [x] Rate limiting, expiration and revocation

**Authorization services**

- [x] Classroom directory and membership
- [x] Teacher–student grants
- [x] Teacher–class grants
- [x] Student record isolation
- [x] Teacher assignment ownership and historical access
- [x] Cross-service regression and development runtime permission verification

**Final authorization verification**

- [ ] Educational routes and APIs
- [ ] Cross-account access denial in the actual educational workflows
- [ ] Application integration and acceptance

#### 6. Development infrastructure

**90%** · [#14](https://github.com/Hosein-rad/darsbar/issues/14) · [#26](https://github.com/Hosein-rad/darsbar/issues/26)

- [x] VPS configuration
- [x] Development and production isolation
- [x] Domain, Nginx and HTTPS
- [x] Automated development deployment
- [x] Encrypted development backups
- [x] Isolated database recovery
- [ ] Final backup retention verification and operational documentation

#### 7. Offline development preparedness

**95%** · [#66](https://github.com/Hosein-rad/darsbar/issues/66)

- [x] Persistent local PostgreSQL
- [x] Fictional accounts and classroom data
- [x] Guarded local migration commands
- [x] Offline dependency availability
- [x] Local authentication verification
- [ ] Completely disconnected owner verification on Windows

See [Windows development instructions](docs/windows.md). Implementation merged in [#68](https://github.com/Hosein-rad/darsbar/pull/68), with owner acceptance pending.

#### 8. Exercise engine

**0%** · [#38](https://github.com/Hosein-rad/darsbar/issues/38) · [#22](https://github.com/Hosein-rad/darsbar/issues/22)

- [ ] Answer timestamp migration
- [ ] Question and exercise version management
- [ ] Assignment creation and publishing using the pilot content scope
- [ ] Authorized class and student selection
- [ ] Sequential official question delivery
- [ ] Answer validation and locking
- [ ] Server-side grading
- [ ] Attempt management and duplicate prevention
- [ ] Deadlines and missed-assignment handling
- [ ] Interrupted attempt recovery
- [ ] Practice mode and release rules
- [ ] Question invalidation and historical score preservation
- [ ] Service/API contracts and comprehensive integration tests

#### 9. Student dashboard

**0%** · [#20](https://github.com/Hosein-rad/darsbar/issues/20)

- [ ] Assigned lessons and featured assignments
- [ ] Assignment status and prerequisites
- [ ] Exercise interface
- [ ] Practice interface
- [ ] Server-confirmed results and scores
- [ ] Personal exercise history
- [ ] Mobile responsiveness
- [ ] End-to-end student workflow verification

#### 10. Teacher dashboard

**0%** · [#21](https://github.com/Hosein-rad/darsbar/issues/21)

- [ ] Authorized classroom and student directory
- [ ] Functional assignment publishing interface within the approved pilot scope
- [ ] Individual and class-based recipient selection
- [ ] Assignment completion tracking
- [ ] Student scores and performance
- [ ] Individual mistakes and historical results
- [ ] Access isolation verification
- [ ] End-to-end teacher workflow verification

#### 11. Production and launch readiness

**0% of dedicated final release work** · [#14](https://github.com/Hosein-rad/darsbar/issues/14) · [#28](https://github.com/Hosein-rad/darsbar/issues/28)

- [ ] Production database migrations
- [ ] Production runtime permissions, development credential hygiene and temporary recovery artifact cleanup
- [ ] Production backups and disaster recovery
- [ ] Security and release verification
- [ ] Production deployment, health and rollback verification
- [ ] Disconnect legacy Vercel integration after successful VPS cutover
- [ ] Owner-approved provisioning of real student accounts
- [ ] Begin the pilot

### Upcoming sequence

1. Complete offline verification ([#66](https://github.com/Hosein-rad/darsbar/issues/66)).
2. Improve Codex development efficiency ([#69](https://github.com/Hosein-rad/darsbar/issues/69), recommended and awaiting separate release).
3. Build the exercise engine (#38 and #22, both held until separately released).
4. Build the student dashboard (#20).
5. Build the teacher dashboard (#21).
6. Complete authorization and application integration (#19 and #17).
7. Verify production readiness and deploy after owner approval (#14 and #28).
8. Start the real-student pilot.

Workflow improvements in #69, standalone visual polish (#10), the backup reminder dashboard (#27) and later-version features are outside the weighted pilot baseline. Their existing issue statuses and release requirements remain unchanged.

### Progress history

| Checkpoint | Weighted completion | Evidence |
| --- | ---: | --- |
| Project start | 0% | Defined planning baseline |
| 2027-01-01 | 48% | #19 development VPS checkpoint accepted in #67; #66 implementation merged in #68; disconnected test pending |
| Pilot launch | 100% (target) | Owner-approved release and real-student onboarding |

### Maintaining this roadmap

- Headquarters updates this document when the owner requests a roadmap refresh or accepts a material milestone.
- Check current [GitHub Issues](https://github.com/Hosein-rad/darsbar/issues), [project state](docs/PROJECT_STATE.md) and relevant PR evidence before updating progress. Keep issues authoritative for acceptance, release permissions and detailed implementation tasks. This document is a summary.
- Compute each phase's weighted points as its weight multiplied by its estimated completion divided by 100. Sum the points for overall progress. Keep weights totaling 100%; document any change to the weighting or scope. Do not equate percentages with test coverage.
- Record dated history entries at material changes. Preserve earlier snapshots in Git history. When a later version receives an approved scope, add a separate version section and define its own weights and launch goal.
- The roadmap never authorizes implementation, merging, deployment or use of real student records. Those decisions stay with the owner.
