# FocusOS — Active Execution Backlog

**Execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md  
**Ownership:** docs/FILE_OWNERSHIP_MATRIX.md  
**Current phase:** Phase 5 — Authentication and user identity (final verification)  
**Phase 4:** Parked by product-owner direction; not complete and not a dependency gate.  
**Last reconciled:** 2026-12-24

Do not restart completed phases or calculate overall completion percentages. Historical audit/package plans are traceability only.

## Completed
- [x] Phase 0 — Product definition and repository audit; exit gate accepted 2026-12-21.
- [x] Phase 1 — Architecture and engineering contracts; merged.
- [x] Phase 2 — UX and information architecture; PR #94 merged.
- [x] Phase 3 — UI and design system; PR #95 merged and PR #96 correction merged.
- [x] Preserve the existing React/Vite/Firebase application and working Page, Node, Tool and feature implementations.

## Phase 4 — Frontend application foundation
**Status: Parked — not accepted as complete.** PR #97 remains open/unmerged. Do not continue its former scope or make its exit gate a prerequisite. The previous browser failure is recorded in CURRENT_VERIFICATION.md.

## Phase 5 — Authentication and user identity (ACTIVE)
**Status: Implementation complete; final profile-read recovery verification pending.** Earlier exact-head CI #51605645512 passed; the latest permission/network recovery change is awaiting CI.
- [x] Inspect AuthProvider, Firebase initialization, protected routes, profile/onboarding writes and all callers/tests.
- [x] Verify sign-in, account creation, sign-out, remembered sessions and protected routes.
- [x] Clear previous authenticated state before changed UID is published; bind profile snapshots to the active UID; direct A-to-B browser isolation passed (AUD-049).
- [x] Repair onboarding completion contract; only mark complete after required writes succeed (AUD-028).
- [x] Add stable first-Page/onboarding attempt identity and transaction-based create-if-missing behavior; failure/retry/idempotency unit coverage passed (AUD-031).
- [x] Implement password reset with non-enumerating UI states and browser coverage (AUD-040/D-024).
- [x] Verify Auth network errors; implement Firestore profile permission/network error callbacks, retry and sign-out recovery; unit-test error guidance.
- [ ] Pass Phase 5 exit gate with exact-head evidence in CURRENT_VERIFICATION.md.

## Phase 6 — Database and backend (QUEUED)
- [ ] Reconcile schema, indexes, repositories and owner-scoped rules; preserve working contracts.
- [ ] Verify unauthenticated/cross-owner access denial and migration safety.
- [ ] Isolate legacy data access behind compatibility adapters.
- [ ] Verify backup manifest, export, additive restore and retry.
- [ ] Preflight oversized documents before restore writes (AUD-056); establish concurrent-write export consistency (AUD-061); preserve Firestore Timestamp values (AUD-064).
- [ ] Bound Timetable activation/completion reads (AUD-065/AUD-066), Dashboard legacy reads (AUD-072), and Page daily values storage (AUD-082).
- [ ] Pass Phase 6 gate.

## Phase 7 — Core platform and data integrity (QUEUED)
- [ ] Preserve independent child Trash state during parent restore (AUD-043).
- [ ] Make Node mutation/history writes atomic or explicitly best-effort with stable operation IDs (AUD-055).
- [ ] Make Page/Node/Goal/custom Activity/capability creation retry-idempotent (AUD-031/AUD-046).
- [ ] Universal Node archive/restore and idempotent Study migration (D-019/AUD-036/AUD-038).
- [ ] Shared typed custom-field rendering/validation; preserve dirty drafts and define conflict/reload behavior (AUD-047/AUD-059/AUD-067/AUD-080/AUD-081/AUD-089/AUD-090/AUD-094/AUD-108).
- [ ] Stabilise Tool Registry, Tool Views, shared records and settings readiness (AUD-069/AUD-070).
- [ ] Resumable Page subtree deletion across 400-document chunks (AUD-104).
- [ ] Pass Phase 7 gate.

## Phase 8 — Product feature completion (QUEUED)
- [ ] Calendar/reminders, timezone/locale, recurrence boundaries and Gregorian primary/secondary Hijri behavior (AUD-030/AUD-084/AUD-086).
- [ ] Tasks recurrence and honest reminder scope (AUD-034).
- [ ] Focus/Timer persistence, deadline countdown, background resume, long-break cycles and duration validation (AUD-035/AUD-039/AUD-096/AUD-099).
- [ ] Habits exact long-term streaks and retry-safe creation (AUD-062/AUD-063).
- [ ] Goals/progress, Workouts/Measurements and Study/Work migration (AUD-037/AUD-038).
- [ ] Timetables remain non-primary compatibility surface under D-018.
- [ ] Pass per-feature acceptance.

## Phase 9 — Dashboard and integration (QUEUED)
- [ ] Dashboard configuration/persistence and safe stale Page reference cleanup (AUD-024).
- [ ] Canonical Task deadlines across Dashboard/Calendar.
- [ ] Integrate features without duplicate records/metrics.
- [ ] Distinguish empty data from failed reads; safe retry (AUD-044).
- [ ] Separate active Tasks/full streaks from bounded recent Activity (AUD-050).
- [ ] Pass cross-feature acceptance.

## Phase 10 — Frontend completion, accessibility and hardening (QUEUED)
Phase 4 work is parked; remaining presentation work is owned here after auth/data/platform contracts stabilize.
- [ ] Reassess shell/routes against real workflows; fix only evidenced defects.
- [ ] Mobile Sidebar focus/inert/Escape/backdrop and storage fallback (AUD-074/AUD-076).
- [ ] Page/Tool View navigation context, search and hidden-parent visibility (AUD-032/AUD-048).
- [ ] Shared preference readiness, dirty draft merge, date/time/locale/RTL application (AUD-030/AUD-051/AUD-054/AUD-073/AUD-083/AUD-085/AUD-087).
- [ ] Consolidate global preferences; Pages remains sole Page Builder (AUD-008/AUD-033).
- [ ] Accessible chart alternatives, responsive/browser QA (AUD-075).
- [ ] Full tests, dependency/security, lint, performance and CI permission review (AUD-013/AUD-041/AUD-078/AUD-110).
- [ ] Resolve P0/P1; disposition P2; pass quality gate.

## Phase 11 — Release (QUEUED)
- [ ] Validate effective Vite/Firebase production configuration; reject emulator flags (AUD-060).
- [ ] Pin Hosting to focusos-7cd08 (AUD-079).
- [ ] Harden production smoke, Node runtime and Hosting security headers (AUD-057/AUD-101/AUD-103).
- [ ] Verify source provenance, rules/indexes, backup/recovery and rollback.
- [ ] Obtain explicit approval; deploy approved artifacts and record sign-off.

## Immediate next action
Start Phase 5 with a source/caller/test inspection of AuthProvider, Firebase initialization, Gate/protected routes and onboarding. Reproduce UID-switch and partial-write failures before editing. Do not repair unrelated Phase 4 shell navigation.
