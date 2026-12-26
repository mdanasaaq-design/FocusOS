# FocusOS — Master Development Roadmap

**Owner-approved strategy:** finish the existing product; do not rebuild it.  
**Last reconciled:** 2026-12-26  
**Current phase:** Phase 6 — Database and backend foundation (next)  
**Phase 4:** Parked by explicit product-owner instruction; not complete and not a prerequisite.

## Quality standard
Every phase is assessed against:
- **Engineering:** reliability, security, persistence, data integrity, recovery, performance and maintainability.
- **Product:** real user problems, coherent workflows, meaningful integration and no duplicate features/records.
- **Experience:** intuitive navigation, consistent interaction, responsive design, accessibility and useful feedback.

## Execution rules
1. Inspect live repository, branch, commit, callers, tests and diff before editing.
2. Reuse and repair existing code; preserve user data and compatibility.
3. One active phase at a time. Phases 0–3 are complete; do not restart them.
4. Phase 4 is parked. Do not continue its former shell/navigation/preferences work or make its exit gate a dependency. Reassign unfinished work below.
5. Every file has one primary owner in docs/FILE_OWNERSHIP_MATRIX.md. Reopen frozen files only for reproduced defects or required contract changes.
6. Update affected current Markdown documents with each implementation batch. Current documents contain current status; historical evidence stays in docs/archive/ and CHANGELOG.md.
7. Preserve Page/Node hierarchy, associations, lifecycle, owner scope, backup compatibility, locale/timezone and Auth boundaries.
8. No production deployment, rules deployment or destructive data operation without explicit approval.
9. Report verified, implemented-unverified, partial, defective and blocked accurately.

## Completed phases
- **Phase 0 — Product definition and repository audit:** exit gate accepted 2026-12-21.
- **Phase 1 — Architecture and engineering contracts:** complete and merged.
- **Phase 2 — UX and information architecture:** complete; PR #94 merged.
- **Phase 3 — UI and design system:** complete; PR #95 merged, PR #96 correction merged.

## Phase 4 — Frontend application foundation
**Status: PARKED by product-owner direction.** Phase 4 is not complete and is not a dependency gate. PR #97 is an older open/unmerged candidate with a failed authenticated browser run (13 passed, 20 failed). PR #99 is a newer open/unmerged candidate; its latest inspected head `b2dde9fba5bfeeee2922b70a14057d31cc69d989` passed verify and E2E in CI #51770012365, but its branch is 37 commits ahead and 2 behind current main and its PR base is stale. Do not merge or continue either candidate unless the owner explicitly reopens Phase 4. Treat its candidate changes as deferred evidence, not accepted mainline behavior.

Redistribution:
- Auth/session/UID isolation/onboarding → Phase 5.
- Persistence/security/backup/query contracts → Phase 6.
- Page/Node/Tool lifecycle, dirty drafts and shared runtime → Phase 7.
- Feature-specific workflows → Phase 8.
- Dashboard integration → Phase 9.
- Remaining shell/navigation/preferences presentation, responsive behavior and accessibility → Phase 10.
Only fix a parked issue earlier if it directly blocks a scoped task or creates a proven security/data-loss defect.

## Phase 5 — Authentication and user identity (COMPLETE)
**Dependency:** accepted Phase 1 contracts and existing Firebase/Auth baseline; Phase 4 is not a prerequisite.

**Acceptance — 2026-12-24:** PR #98 exact head `6c81a6d5ea135334f05d665eeac769925dab7028`, CI #51607950411 passed verify, five Firestore emulator suites and authenticated Playwright (30/30). Sign-in/out, session restore, protected routes, direct UID A-to-B isolation, expired-session handling, profile permission-error retry, onboarding failure/retry/idempotency and non-enumerating password reset are verified. No unresolved P0 authentication/security issue was found. Phase 5 is accepted; Phase 6 is next and remains queued.
- [x] Inspect AuthProvider, Firebase initialization, protected routes, profile/onboarding writes, callers and tests.
- [x] Verify sign-in, account creation, sign-out, remembered sessions and protected routes.
- [x] Clear old protected state before changed UID is published; prove A-to-B switching cannot leak data (AUD-049).
- [x] Make onboarding partial-write recovery and retries safe; stable attempt identity prevents duplicate first Pages (AUD-028/AUD-031).
- [x] Implement password reset with non-enumerating behavior (AUD-040/D-024).
- [x] Verify loading, permission/network errors and retry.
**Exit:** auth emulator/browser flows pass; UID switching is isolated; onboarding is idempotent; password recovery is verified; no unresolved P0 auth/security issue.

## Phase 6 — Database and backend foundation (QUEUED)
**Dependency:** Phase 5 accepted.
- Reconcile schema, indexes, repositories and owner-scoped rules; preserve working contracts.
- Verify unauthenticated/cross-owner denial and migration compatibility.
- Isolate legacy data access behind adapters.
- Verify backup manifest/export/additive restore/retry.
- Preflight oversized restore documents (AUD-056); define concurrent-write export consistency (AUD-061); preserve Firestore Timestamp types (AUD-064).
- Bound Timetable activation/completion reads (AUD-065/AUD-066), Dashboard collection reads (AUD-072), and Page daily values storage (AUD-082).
**Exit:** owner isolation, validated data boundaries, retry-safe backup/restore/migration and no known data-loss defect.

## Phase 7 — Core platform and data integrity (QUEUED)
**Dependency:** Phase 6 accepted.
- Page restore preserves independently trashed descendants (AUD-043).
- Node mutations/history are atomic or explicitly best-effort with stable operation IDs (AUD-055).
- Page/Node/Goal/custom Activity/capability creation is retry-idempotent (AUD-031/AUD-046).
- Universal Node archive/restore and preservation-first Study migration (D-019/AUD-036/AUD-038).
- Typed custom fields, validation, dirty draft preservation and explicit conflict handling (AUD-047/AUD-059/AUD-067/AUD-080/AUD-081/AUD-089/AUD-090/AUD-094/AUD-108).
- Stable Tool Registry, Tool Views, shared record identity and settings readiness (AUD-069/AUD-070).
- Resumable Page subtree deletion across 400-document chunks (AUD-104).
**Exit:** hierarchy/associations preserved; mutations retry safely; drafts never silently lost; no orphaned records.

## Phase 8 — Product feature completion (QUEUED)
**Dependency:** Phase 7 accepted. Deliver vertical slices:
1. Calendar/events/deadlines/reminders, timezone/locale, recurrence boundaries, Gregorian primary and optional secondary Hijri (AUD-030/AUD-084/AUD-086).
2. Tasks recurrence/reminder semantics (AUD-034).
3. Focus/Timer persistence, deadline countdown, background resume, long-break cycles and duration validation (AUD-035/AUD-039/AUD-096/AUD-099).
4. Habits exact long-term streaks and retry-safe creation (AUD-062/AUD-063).
5. Goals/progress history.
6. Workouts/Measurements.
7. Study/Work universal Node compatibility and legacy migration (AUD-037/AUD-038).
Timetables remain non-primary compatibility under D-018.
**Exit:** each retained module passes domain, persistence, failure/retry and browser acceptance with consistent UX.

## Phase 9 — Dashboard and integration (QUEUED)
**Dependency:** Phase 8 accepted.
- Complete Dashboard configuration/persistence and safely clean stale Page references (AUD-024).
- Canonical Task deadline model across Dashboard/Calendar.
- Integrate features without duplicate records/metrics.
- Distinguish empty data from failed reads and provide retry (AUD-044).
- Separate active Tasks/full streaks from bounded recent Activity (AUD-050).
**Exit:** accurate deduplicated metrics, persisted configuration, reliable deep links and useful action-oriented Dashboard.

## Phase 10 — Frontend completion, accessibility and quality hardening (QUEUED)
**Dependency:** stable auth/data/feature workflows from Phases 5–9. This phase owns the remaining former Phase 4 presentation scope.
- Reassess shell/routes against actual workflows; fix evidenced issues only.
- Mobile Sidebar focus/inert/Escape/backdrop and storage fallback (AUD-074/AUD-076).
- Page/Tool View context, search ancestor expansion and visible-child behavior (AUD-032/AUD-048).
- Shared preference readiness, dirty draft merge, date/time/locale/RTL (AUD-030/AUD-051/AUD-054/AUD-073/AUD-083/AUD-085/AUD-087).
- Consolidate global preferences; Pages remains sole Page Builder (AUD-008/AUD-033).
- Correct Profile Setup primary-calendar selector to honor D-023 (AUD-111).
- Accessible chart alternatives, responsive and keyboard/screen-reader review (AUD-075).
- Full unit/integration/emulator/authenticated E2E, dependency/security, lint, performance and least-privilege CI review (AUD-013/AUD-041/AUD-078/AUD-110).
- Resolve P0/P1; disposition P2.
**Exit:** exact-candidate suites pass; no release-blocking accessibility, responsiveness, security, performance or data-integrity issue.

## Phase 11 — Release and production readiness (QUEUED)
**Dependency:** Phase 10 accepted.
- Validate effective production Firebase config and reject emulator/E2E flags (AUD-060).
- Pin Hosting target to focusos-7cd08 (AUD-079).
- Harden production smoke, align Node runtime and verify Hosting security headers/CSP (AUD-057/AUD-101/AUD-103).
- Verify provenance, rules/indexes, backup/recovery and rollback.
- Obtain explicit approval before production operations; deploy only approved artifacts and record sign-off.
**Exit:** exact deployed source/config known, smoke passes, recovery/rollback documented and owner signs off.

## Current transition facts — 2026-12-26
- Main source baseline at the start of this reconciliation: `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`; main CI #51945479421 passed on this exact SHA.
- Phases 0–3 and Phase 5 are complete and merged/accepted with exact-head evidence in CURRENT_VERIFICATION.md.
- Phase 4 remains parked by product-owner direction. PR #97 and PR #99 remain open/unmerged; PR #99 branch CI passed but its base is stale and it is not accepted.
- Phase 6 is the next active dependency-ready phase. Its source/caller/test audit must precede code edits.
- Current main contains 156 tracked files, including 76 under `src/`; the ownership matrix's 150-file/77-source-file inventory is its historical 2026-12-08 baseline and must be extended/reconciled as new files are assigned.
- Local working-tree state is not visible through GitHub; do not assume it is clean. No local Windows verification or production deployment was performed in this transition.

## Accepted product decisions
D-015 Node archive/restore only for first release. D-016 Repeat is recurrence; reminder time is metadata until delivery is verified. D-017 visible children remain discoverable under hidden parents without changing parentId. D-018 preserve legacy routes/data; Timetables non-primary. D-019 Study/Work converges on universal Nodes via preservation-first migration. D-020 device timezone for new accounts; Asia/Kolkata fallback only if unavailable; preserve saved preference. D-021 English fully supported first; partial translations disclosed. D-022 no duplicate same-key capability/Tool View. D-023 Gregorian primary Calendar; optional secondary Hijri. D-024 password recovery required; email verification not mandatory for initial single-owner release.

## Reporting
Report phase, scope, files, behavior, exact test evidence, open findings, commit/branch and pull/deploy requirements. Never report code presence as acceptance or use overall completion percentages.
