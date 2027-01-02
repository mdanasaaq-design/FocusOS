# ClarityOS — Active Execution Backlog

## Expanded V1 queue

- [x] P7 isolate Task editing and reject stale changes to details and Page links.
- [x] P7 archive Page subtrees with independent recovery and interruption coverage.
- [x] P7 expose Node archive and restore on Page items and enforce hierarchy ordering.
- [x] P7 converge Study on core Nodes with recoverable legacy compatibility.
- [x] P7 protect Page information drafts and commit typed history with the edit.
- [x] P7 protect Page configuration across snapshots.
- [x] P7 guard tool defaults and runtime until settings load.
- [x] P7 unify typed field controls and guard dated Node edits against stale writes.
- [x] P6 local implementation — page collection and nested history exports, bound concurrent node reads and test large additive recovery.
- [x] P6 reject cached and pending history pages and verify clean retry.
- [x] P6 exercise interrupted pagination and individual Page dates with additive recovery.
- [x] P6 scope reminders by calendar grid and verify repeating anchors.
- [x] P6 verify legacy imports link records across Pages and retain existing edits.
- [x] P6 verify paged Activity boundaries on deletion and reinsertion.
- [x] P6 run integrated checks and record the exit review.
- [x] P7 prove stable IDs, retry and conflict handling for shared tasks and offline drafts.
- [ ] P8 ship editable capture and Top 3 first. Then deliver conflict-aware scheduling, linked goals, workout feedback and optional life modules.
- [ ] P9 enable an explicit Today edit mode, collision handling, per-device layouts and shared totals.
- [ ] P10–11 exercise accessibility, offline recovery, performance, CI, rollback and release approval in sequence.

**Execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md  
**Ownership:** docs/FILE_OWNERSHIP_MATRIX.md  
**Current phase:** Phase 8 — core product workflows
**Phase 4:** Parked by product-owner direction; not complete and not a dependency gate.  
**Last reconciled:** 2026-12-30

Do not restart completed phases or calculate overall completion percentages. Historical audit/package plans are traceability only.

## V1 personal beta — conditional target Dec 31

- [x] Documentation PR #100 merged.
- [x] AUD-061 resolved under delegated authority. Best-effort export and additive restore.
- [x] Inspect exact main, branch/worktree, CI, relevant source/callers and emulator test environment; complete Phase 6 preflight before code.
- [x] Local Chromium personal loop on isolated accounts at 390px and 1366px. See CURRENT_VERIFICATION.md. Exact candidate CI is tracked separately.
- [x] Verify keyboard navigation, dismissal and mobile/desktop resize with the Chromium drawer regression locally.
- [ ] Scope/fix reproduced critical blockers only within permitted phases/owner decisions; run regression checks and full suites; if gates fail, report private preview/fallback, not completed release.
- [ ] No production deploy/Firestore rules/billing change without separate explicit approval and applicable gates. See docs/RELEASE_V1_2026-12-31.md.

## Completed
- [x] Phase 0 — Product definition and repository audit; exit gate accepted 2026-12-21.
- [x] Phase 1 — Architecture and engineering contracts; merged.
- [x] Phase 2 — UX and information architecture; PR #94 merged.
- [x] Phase 3 — UI and design system; PR #95 merged and PR #96 correction merged.
- [x] Preserve the existing React/Vite/Firebase application and working Page, Node, Tool and feature implementations.

## Phase 4 — Frontend application foundation
**Status: Parked by product-owner direction — not accepted as complete and not a dependency gate.** PR #97 remains an older open/unmerged candidate. PR #99 is a newer open/unmerged candidate with passing branch-specific CI on head `b2dde9fba5bfeeee2922b70a14057d31cc69d989`, but its base is stale and it remains deferred. Do not merge or continue either Phase 4 branch unless the owner reopens this scope. Keep remaining presentation work in Phase 10; only fix a reproduced security/data-loss defect earlier.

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

## Phase 6 — Database and backend (ENGINEERING GATE PASSED)
**Initial source reconnaissance — 2026-12-26 (historical baseline):** confirmed legacy unbounded collection listeners in `src/lib/data.js`, Dashboard legacy subscriptions, all-history Timetable completion reads, additive restore without a 1 MiB per-document preflight, non-snapshot export, Timestamp JSON round-trip loss and Page daily values stored in a growing Page document. See PROJECT_STATUS.md and AUD-056/AUD-061/AUD-064/AUD-066/AUD-072/AUD-082. Caller mapping: `subscribeCollection` → Dashboard, Calendar, Tasks, Exercise and Timetables; `subscribeHabitLogs` → Dashboard and Habits; `subscribeTimetableCompletions` → Dashboard and Timetables; `subscribePomodoroSessions` → Dashboard and Pomodoro; backup/restore and legacy import → SettingsHub (legacy counts/import also PageCapabilityRuntime); `setPageValues` → UserPage. Standard `npm test` covers the manifest and pure backup/restore; CI separately runs owner-rule, backup/restore, Node path-repair, Page lifecycle, shared-record emulator and authenticated browser suites. Missing regression areas are per-document size preflight, concurrent snapshot consistency, Timestamp revival, bounded Dashboard/Timetable reads and long Page daily-value history. This is source/caller/test mapping, not runtime verification; no application code has been changed.
- [x] Reconcile schema, indexes, repositories and owner-scoped rules; preserve working contracts.
- [x] Verify unauthenticated/cross-owner access denial and migration safety.
- [x] Isolate legacy data access behind compatibility adapters.
- [x] Verify backup manifest, export, additive restore and retry.
- [x] Preflight oversized documents before restore writes (AUD-056); establish concurrent-write export consistency (AUD-061); preserve Firestore Timestamp values (AUD-064).
- [x] Bound Timetable activation/completion reads (AUD-065/AUD-066), Dashboard legacy reads (AUD-072), and Page daily values storage (AUD-082).
- [x] Pass Phase 6 gate.

## Phase 7 — Core platform and data integrity (ENGINEERING GATE PASSED)
- [x] Preserve independent child Trash state during parent restore (AUD-043).
- [x] Commit Node history with creation, update, archive and authoritative move (AUD-055).
- [x] Reuse per-form IDs for Page, Node, goal, custom Activity and capability creation (AUD-031/AUD-046).
- [x] Verify edited and retried forms through the browser and cover draft recovery on navigation.
- [x] Universal Node archive/restore and idempotent Study migration (D-019/AUD-036/AUD-038).
- [x] Shared typed custom-field rendering/validation; preserve dirty drafts and define conflict/reload behavior (AUD-047/AUD-059/AUD-067/AUD-080/AUD-081/AUD-089/AUD-090/AUD-094/AUD-108).
- [x] Stabilise Tool Registry, Tool Views, shared records and settings readiness (AUD-069/AUD-070).
- [x] Resumable Page subtree deletion across 400-document chunks (AUD-104).
- [x] Pass Phase 7 engineering gate on 3948e23.

## Phase 8 — Product feature completion (ACTIVE)
- [x] Calendar sentence preview and daily Top 3 on shared tasks (local tests).
- [x] Day and week scheduling, collision alternatives, undo and individual rollover in Calendar.
- [x] Month-end recurrence, Gregorian primary and optional Hijri secondary.
- [ ] Check physical touch behavior, recurring event edits and cross-client scheduling conflicts.
- [ ] Calendar/reminders, timezone/locale, recurrence boundaries and Gregorian primary/secondary Hijri behavior (AUD-030/AUD-084/AUD-086).
- [ ] Tasks recurrence and honest reminder scope (AUD-034).
- [x] Implement Focus cycle settings and same-tab recovery for Focus, Timer and Pomodoro.
- [x] Verify 550-day habit streak and identical-input retry writer in local tests.
- [ ] Focus/Timer persistence, deadline countdown, background resume, long-break cycles and duration validation (AUD-035/AUD-039/AUD-096/AUD-099).
- [ ] Habits exact long-term streaks and retry-safe creation (AUD-062/AUD-063).
- [x] Derive goal progress and weekly totals from completed linked steps and manual entries.
- [x] Single-exercise routine scheduling, area maps and rolling training summaries.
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
- [ ] Primary-calendar selector gating remains AUD-086 in Phase 8; AUD-111 withdrawn as duplicate. Phase 10 verifies presentation only.
- [ ] Accessible chart alternatives, responsive/browser QA (AUD-075).
- [ ] Full tests, dependency/security, lint, performance and CI permission review (AUD-013/AUD-041/AUD-078/AUD-110).
- [ ] Resolve P0/P1; disposition P2; pass quality gate.

## Phase 11 — Release (QUEUED)
- [x] Validate effective Vite/Firebase production configuration; reject emulator flags (AUD-060).
- [x] Pin Hosting to site clarity-os in project focusos-7cd08 (AUD-079).
- [ ] Verify hardened smoke and security headers on approved Hosting release after local Node 24 checks (AUD-057/AUD-101/AUD-103).
- [ ] Verify source provenance, rules/indexes, backup/recovery and rollback.
- [ ] Obtain explicit approval; deploy approved artifacts and record sign-off.

## Phase 12 — Guided experiences (PLANNED)
- [ ] Confirm optional template catalog and stable configuration/record initialization, no predefined system areas.
- [ ] Implement guided career/study/time/routine/workout/yoga/wellness/personal care experiences and editable, reviewed content.
- [ ] Original/licensed instructional assets, accessibility, playback and reduced-motion fallback; preserve editable history and optional use.
- [ ] Verify real daily workflow and no duplicate records; pass guided experience acceptance.

## Phase 14 — Ownership/mobility/extensions (PLANNED)
- [ ] Evaluate installable PWA, trusted-device cached/pending/sync states and conflict recovery without native rewrite.
- [ ] Improve export/import portability and optional read-only integrations.
- [ ] Verify device support, privacy, resource use and regressions.

## Immediate next action
Phase 6 verification is recorded in CURRENT_VERIFICATION.md. Continue Phase 8 on the draft branch. Keep Phase 4 parked.

## Professional design requirement and ownership

The final FocusOS product uses the detailed `docs/UI_DESIGN_SYSTEM.md` and screen composition in `design.md`: exact semantic palette, type hierarchy, shared buttons and components, complete states, human-designed information hierarchy and purposeful motion. `docs/GUIDED_EXPERIENCES_SPEC.md` covers teaching animations and content review. Keep the existing visual identity and reusable implementation rather than replace the stack or add a generic AI-style dashboard. Implement only in the phase owning each surface; Phase 10 reviews cross-surface adoption. The New Year personal beta remains deliberately scoped to verified core workflows with critical usability fixes; the full design target does not expand its release gate.
