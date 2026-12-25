# FocusOS — Active Execution Backlog

**Execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md  
**Ownership:** docs/FILE_OWNERSHIP_MATRIX.md  
**Current phase:** Phase 4 accepted; Phase 6 is next after merge verification  
**Phase 5:** Complete and merged; preserve its contracts.  
**Last reconciled:** 2026-12-25

Do not restart completed phases or calculate overall completion percentages. Historical audit/package plans are traceability only.

## Completed
- [x] Phase 0 — Product definition and repository audit; exit gate accepted 2026-12-21.
- [x] Phase 1 — Architecture and engineering contracts; merged.
- [x] Phase 2 — UX and information architecture; PR #94 merged.
- [x] Phase 3 — UI and design system; PR #95 merged and PR #96 correction merged.
- [x] Preserve the existing React/Vite/Firebase application and working Page, Node, Tool and feature implementations.

## Phase 4 — Frontend application foundation (ACCEPTED)
**Status: Exact-head verified; PR #99 merge and post-merge CI pending.** Head `50196eb68e0f92b3400a61ce7a409c83feb8d91a`, CI #51768328078 passed verify, five Firestore emulator suites and authenticated Playwright (38/38). PR #97 is stale and must not be merged.
- [x] Verify one UID-scoped PreferenceRuntime and authenticated Gate mounted above routes; signed-out Login/ProfileSetup and profile/preference recovery work.
- [x] Verify exactly one active config listener across route navigation, loading/ready/error/retry and acknowledged writes; remove duplicate config/preference reads from migrated consumers.
- [x] Verify dirty regional-format draft survives a remote timezone update from a second authenticated session; validate locale/timezone before persistence and save without losing the remote field.
- [x] Verify date/time/locale/timezone across Dashboard, Calendar, Timetable, TimePicker and Page values; Gregorian primary and optional secondary Hijri.
- [x] Verify consolidated global preferences and Pages as the sole Page Builder.
- [x] Verify mobile Sidebar inert/focus/Escape/backdrop/focus restoration, RTL placement and blocked-storage fallback.
- [x] Verify hidden-parent child Page visibility and owning Page context for embedded Tool Views.
- [x] Pass exact-head lint, unit, build, five Firestore emulator suites and authenticated Playwright (38/38) with no Phase 5 regression.
- [x] Review diff, update docs and pass Phase 4 exit gate.

## Phase 5 — Authentication and user identity (COMPLETE)
**Status: Complete and verified.** Exact PR head `6c81a6d5ea135334f05d665eeac769925dab7028`, CI #51607950411 passed all required checks including 30 authenticated browser tests.
- [x] Inspect AuthProvider, Firebase initialization, protected routes, profile/onboarding writes and all callers/tests.
- [x] Verify sign-in, account creation, sign-out, remembered sessions and protected routes.
- [x] Clear previous authenticated state before changed UID is published; bind profile snapshots to the active UID; direct A-to-B browser isolation passed (AUD-049).
- [x] Repair onboarding completion contract; only mark complete after required writes succeed (AUD-028).
- [x] Add stable first-Page/onboarding attempt identity and transaction-based create-if-missing behavior; failure/retry/idempotency unit coverage passed (AUD-031).
- [x] Implement password reset with non-enumerating UI states and browser coverage (AUD-040/D-024).
- [x] Verify Auth network errors; implement Firestore profile permission/network error callbacks, retry and sign-out recovery; unit and browser tests passed.
- [x] Pass Phase 5 exit gate with exact-head evidence in CURRENT_VERIFICATION.md.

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
Phase 4 owns the application shell, shared preferences and navigation foundation. Phase 10 owns broader accessibility, responsiveness and quality hardening after auth/data/platform contracts stabilize.
- [ ] Reassess shell/routes against real workflows; fix only evidenced defects.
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
Merge accepted PR #99, verify the merge SHA and post-merge CI, then start Phase 6. Do not deploy production or change Firestore rules as part of this handoff.
