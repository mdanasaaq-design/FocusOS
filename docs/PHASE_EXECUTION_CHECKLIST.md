# FocusOS — Phase Execution Checklist

**Plan:** [Accelerated Completion Plan](PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Planning baseline:** `main` at `283fb2f68dbc4472d81357a3939917da2f1d4c7b`  
**Last reconciled:** 2026-12-04 — PR #88 Phase 2/3 vertical slices implemented; verify passed, authenticated E2E pending

Check an item only after implementation and evidence. Record exact commit/run IDs in `../CURRENT_VERIFICATION.md`. A checked item is not a deployment claim.

## Phase status summary

| Phase | Estimate | Status | Next gate |
|---|---:|---|---|
| 0 — Audit and scope lock | 100% | Complete | None |
| 1 — Secure foundation and data integrity | 100% | Complete | P2A-01 Page Builder/runtime |
| 2 — Integrated product workflows | 40% | Active | P2A-01 Page Builder/runtime |
| 3 — Product quality and compatibility | 10% | Planned | P3-01–P3-07 |
| 4 — Release candidate and production verification | 0% | Blocked by prior gates and owner approval | P4-01–P4-05 |

Percentages are phase-scope estimates, not pass rates or an overall product score.

**Verification baseline note:** main commit `283fb2f` is the Phase 1 documentation closeout. Main CI #682 and Cloud Smoke #85 tested application baseline `eefc354`; the user's local Windows tests, lint and build passed on `283fb2f`.

## Phase 0 — Audit and scope lock (100%, complete)

- [x] Confirm repository identity, main baseline, recent merges and available CI evidence.
- [x] Inventory routes, navigation, feature surfaces, tests and principal data callers.
- [x] Map Firestore data families, owner scope, backup inventory and migration surfaces.
- [x] Reconcile accepted Page/Node/capability architecture decisions.
- [x] Classify remaining work and dependencies.
- [x] Select the accelerated dependency-ordered phase sequence.
- [x] Expand every remaining phase into task IDs, source areas, scenarios and acceptance gates.
- [ ] Historical PR/issue archaeology and FOS-001–FOS-038 mapping — deferred unless a current task depends on it.

**Exit evidence:** `docs/PHASE0_SOURCE_AUDIT.md`, this plan, and current repository baseline. The audit does not claim authenticated manual UX or production deployment verification.

## Phase 1 — Secure foundation and data integrity (100%, complete)

### P1-01 — Disposable-account backup/restore rehearsal
- [x] Use dedicated disposable Auth accounts; no production data.
- [x] Seed and export all 21 current/compatibility manifest families, profile/config/tool defaults and nested Node values/activity.
- [x] Verify v3 export manifest, IDs and preview; verify legacy v2 incomplete-inventory warning in the Settings UI.
- [x] Restore to a clean disposable account and verify all records, singleton documents and Page associations.
- [x] Restore to a separate account with an existing same-ID Page; prove it is not overwritten.
- [x] Repeat restore; prove existing IDs are skipped and no duplicates are created.
- [x] Exercise injected partial failure/retry in the standard contract test.
- [x] Record exact counts and CI evidence in CURRENT_VERIFICATION.

**Evidence:** PR #67 / CI #644; clean-account and association assertions in PR #78 / CI #667; Settings UI v2 warning before restore in PR #83 / CI #680 (passed).

### P1-02 — Auth and owner isolation
- [x] Sign-in, sign-out, protected routes, profile setup, refresh, session restoration and re-login.
- [x] Invalid-credential and network-failure states display recoverable errors.
- [x] Emulator: unauthenticated reads/writes denied.
- [x] Emulator: owner CRUD/list allowed; second owner denied get/list/create/update/delete.
- [x] Cross-owner Page/Node parent references rejected.

**Evidence:** PR #72 / CI #656; PR #76 / CI #665; cross-owner parent checks in PR #77 / CI #666.

### P1-03 — Page lifecycle
- [x] Create root/child/deep Page; edit, reorder and reparent.
- [x] Validate parent existence and reject cycles.
- [x] New Page navigation/Dashboard visibility defaults remain opt-in; existing settings preserved.
- [x] Archive/trash/restore/expiry/permanent delete; verify 30-day retention.
- [x] Malformed/missing timestamps fail safe.
- [x] Page moves do not rewrite Nodes or record associations.
- [x] Permanent delete detaches only deleted Page IDs; preserves stable IDs, history and surviving associations.
- [x] Partial detach failure/retry preserves unrelated data.

**Evidence:** PR #49 / CI #516 and current Page lifecycle emulator/browser regressions in PR #67 / CI #644 and PR #72 / CI #656.

### P1-04 — Node lifecycle
- [x] Create/edit/order/archive/restore and authenticated persistence.
- [x] Reject blank names, invalid module/tracking data, missing/cross-owner parents and cycles.
- [x] Verify parentId source-of-truth and derived path invariant.
- [x] Reparent descendants and verify every path.
- [x] Emulator partial-chunk failure/readback/retry; unrelated fields preserved.
- [x] Custom fields, capability config, values and activity/history preserved.

**Evidence:** PR #77 / CI #666; 451-record failure/retry plus authenticated CRUD/archive/restore/reparent and cross-owner checks.

### P1-05 — Shared-record and hierarchy separation
- [x] Page and Node trees can be independently changed.
- [x] Page-created record default association and general/unassociated creation verified.
- [x] Same stable record ID shared by standalone tool and multiple Page views.
- [x] Record edits propagate to all views.
- [x] Per-view configuration changes do not affect records or other views.
- [x] Page move/delete preserves records and surviving associations.
- [x] No duplicate specialist record store introduced.

**Evidence:** PR #81 adds an authenticated Firestore Emulator shared-record contract; main CI #679 passed. Browser regression passed in PR #67 / CI #644 and PR #72 / CI #656.

**Phase 1 exit:** complete. All P1-01–P1-05 evidence is recorded in CURRENT_VERIFICATION.md. No production deployment is required for these test-account gates.


## Phase 2 — Integrated product workflows (40%, active)

### 2A — Pages, Nodes, Tool platform and Tasks

#### P2A-01 Page Builder/runtime — closeout coverage added on `feat/phase-2-3-completion`
- [x] Empty/root/child Page create, edit, configure, open, navigate, refresh and re-login.
- [x] Fields/capabilities/placements render only when configured.
- [x] Navigation/Dashboard visibility and order persist.
- [x] Page runtime links Nodes/records without taking ownership.
- [ ] Loading/empty/validation/success/save-error/permission states (the PR #88 E2E now injects a permission-denied Page write and checks that the draft remains editable; CI acceptance is pending).

**P2A-01 evidence:** PR #87 / CI #726 passed verify, emulator regression and 24 Playwright tests. PR #88 adds the final save-error/permission-denied browser case; keep the package open until that test passes.

#### P2A-02 Node management/capabilities

PR #88 improves Node identity labels and load/activity error feedback and adds authenticated Node-detail navigation coverage. The full hierarchy, capability binding and values/history checklist remains open.
- [ ] Node CRUD, recursive hierarchy, custom fields and values.
- [ ] Capability binding/config validation and unsupported-key behavior.
- [ ] Node presentation independent from Page navigation/Dashboard placement.
- [ ] Activity/history and persistence.

#### P2A-03 Tool Registry/launcher/placements
- [ ] Stable supported tool keys, supported actions/views and safe malformed-config handling.
- [ ] Tool discovery, standalone launch and navigation.
- [ ] Add/configure/duplicate/remove Page placements; multiple views share records.
- [ ] Global defaults and per-view overrides persist and remain isolated.

#### P2A-04 Tasks workflow
**PR #70 implementation under review:** completion/reopen writes are serialized, errors are surfaced, and authenticated browser coverage verifies persistence across reloads (CI #47313103294 passed). Keep the full P2A-04 gate open until merge and remaining CRUD/filter/association/error scenarios are verified.

- [ ] Create/read/edit/complete/reopen/archive/delete where supported.
- [ ] Title/status/priority/due date and supported Page/Node associations.
- [ ] Search/filter/completed visibility/sort/group/layout.
- [ ] Standalone and multiple Page views use one stable activity record.
- [ ] Save/validation/empty/error states and refresh/re-login persistence.
- [ ] Legacy tasks collection remains compatibility input; do not create a second active store without an approved decision.

#### P2A-05 Integration regression
- [ ] Page tree and Node tree remain independent through Task view operations.
- [ ] One Task edited in a second view is updated everywhere.
- [ ] Page reparent does not rewrite record associations or per-view configuration.
- [ ] Authenticated Playwright + relevant emulator/data tests pass.

### 2B — Calendar, Reminders and Timetables

#### P2B-01 Event/reminder lifecycle

PR #88 adds Calendar Page filtering, recoverable subscription/write errors and recurring-event create/edit/delete persistence coverage. Remaining reminder association and full failure-state checks remain open.
- [ ] Create/edit/delete supported standalone and linked events/reminders.
- [ ] Selected-day details, calendar navigation and available views.
- [ ] Node/Page association distinct from display-only linking.
- [ ] Event visibility filters and refresh/re-login persistence.
- [ ] Read/write errors visible and recoverable.

#### P2B-02 Recurrence/date-time
- [ ] Daily/weekly/monthly/yearly recurrence including supported month-end/leap-year cases.
- [ ] Month/year boundaries, timezone, local-midnight and daylight-saving cases.
- [ ] First-day-of-week and locale behavior.
- [ ] Gregorian/Hijri primary/secondary behavior using shared Hijri implementation.
- [ ] Recurrence rendering does not create duplicate persisted events.

#### P2B-03 Timetable
- [ ] Create/edit/delete, strict time validation and overlap/conflict handling.
- [ ] Single-active timetable and active schedule selection.
- [ ] Completion writes/history persist after refresh/re-login.
- [ ] Malformed data, subscription read errors and write failures render safely.
- [ ] Calendar integration is consistent where supported.

### 2C — Focus, Habits, Goals/Analytics, Fitness and Study/Work

#### P2C-01 Focus/Pomodoro

PR #88 replaces state-updater side effects with a stable idempotent activity write and retry path; authenticated timer/persistence E2E is pending.
- [ ] Start/pause/resume/complete/cancel and supported manual/expired cases.
- [ ] Exactly-once durable session history; no side effects in React state updater.
- [ ] Task/Node/Page association and standalone/Page-view consistency.
- [ ] Navigation/refresh behavior matches documented persistence contract.
- [ ] Legacy pomodoroSessions remain until replacement/migration verified.

#### P2C-02 Habits

PR #88 adds daily/weekly/monthly cadence rules, definition edit/archive, preserved check-in history and unit tests; authenticated lifecycle E2E is pending.
- [ ] Definition CRUD, cadence/schedule, targets and reminders.
- [ ] Daily logs, missed days, edits, streaks, date boundaries and history.
- [ ] Summary derives from logs; logs/history are not overwritten.
- [ ] Standalone/Page views share records.
- [ ] Legacy meta/habitList and habitLogs retained pending validated migration.

#### P2C-03 Goals/Analytics

PR #88 adds goal edit/status/archive, validated progress writes and retained progress history; authenticated lifecycle E2E is pending.
- [ ] Goal CRUD/status/target/date range and supported source links.
- [ ] Analytics derived from source records without duplicate/stale totals.
- [ ] Empty/partial ranges and missing source behavior.
- [ ] Date filters do not mutate source records.

#### P2C-04 Workouts/Measurements

PR #88 adds dated Workout/Measurement create/edit/archive, units, workout Goal/Node association and Measurement Node association; authenticated persistence E2E is pending.
- [ ] Workout/log and measurement CRUD/history, units and dates.
- [ ] Supported Node/Goal links.
- [ ] Summaries reconcile with source records.
- [ ] Legacy exerciseLogs/weightLogs retained pending verified migration.

#### P2C-05 Study/Work
- [ ] Arbitrary-depth generic Node hierarchy; no fixed academic levels/content enum.
- [ ] Legacy subjects/studyPrograms/studySubjects/studyContents/study namespace remain readable/backed up.
- [ ] Explicit import tested against disposable representative data.
- [ ] Import is repeatable/idempotent; IDs/history/owner preserved; sources retained.
- [ ] Legacy routes/data retired only after replacement and migration verified.

### 2D — Dashboard and cross-feature integration

#### P2D-01 Dashboard Builder/layout

PR #88 adds layout creation/deletion and accessible widget duplicate/remove/configure/collapse controls; persistence E2E is pending.
- [ ] Create/rename/switch/delete layouts where supported.
- [ ] Add/remove/enable/disable/configure/reorder/duplicate/collapse supported widgets.
- [ ] Move/resize only where implemented by current layout contract.
- [ ] Homepage remains viewer; edit in designated surface.
- [ ] Layout/widget configuration persists after refresh/re-login.

#### P2D-02 Dashboard source integrity
- [ ] Widgets reference correct tool/Node/record source.
- [ ] Derived metrics reconcile to source records.
- [ ] Missing/archived sources have safe fallback states.
- [ ] Widget changes do not mutate source records or other widgets.

#### P2D-03 Cross-feature journeys
- [ ] Page → Task → Reminder/Calendar → Focus → Dashboard journey where supported.
- [ ] Node → capability → tool view → record → Analytics journey.
- [ ] Habit/Workout/Measurement history consistent across views.
- [ ] Navigation/refresh/re-login preserve context and do not duplicate records.
- [ ] All visible controls have loading/empty/success/validation/error states.

**Phase 2 exit:** supported workflows pass CRUD/archive, persistence, associations, shared-record consistency and targeted authenticated browser/emulator tests.

## Phase 3 — Product quality and compatibility (10%)

### P3-01 Localization

PR #88 aligns the selector with six translated languages and adds RTL/language persistence coverage; E2E pending.
- [ ] Compare selector choices with actual translation coverage.
- [ ] Complete or accurately label partial translations; do not overstate support.
- [ ] Verify RTL, pluralization, dates, numerals, fallback and persistence.

### P3-02 Regional settings/onboarding

PR #88 adds regional-format/timezone persistence coverage; broader onboarding and cross-surface checks remain.
- [ ] First-login onboarding, completion and resume.
- [ ] Greeting/profile/clock/date preferences persist.
- [ ] Locale/timezone/date/time/calendar/Hijri/week-start consistent across surfaces.
- [ ] Legacy/missing/invalid preference normalization.

### P3-03 Responsive UX

PR #88 adds 375px Dashboard/Pages/Calendar overflow coverage; remaining breakpoints remain.
- [ ] Narrow mobile, large mobile, tablet and desktop.
- [ ] Sidebar/bottom nav, builders, tool forms, Calendar, Dashboard and dialogs.
- [ ] No critical clipped controls, lost actions or horizontal overflow.

### P3-04 Accessibility

PR #88 adds keyboard-focus and reduced-motion browser checks; screen-reader and WCAG review remain.
- [ ] Keyboard-only flows, focus order/visibility, dialogs/menus/popovers/forms.
- [ ] Semantic structure, accessible names, status announcements and error associations.
- [ ] Contrast, target sizes and reduced motion.
- [ ] Screen-reader test on a supported environment; WCAG 2.2 AA review target.

### P3-05 Reliability/error states

PR #88 expands recoverable error states in Calendar, Nodes, Habits, Goals and Fitness, plus Page save-error draft retention. Full offline/permission/read/write matrix remains.
- [ ] Loading/empty/success/validation/permission/offline/read/write/retry states.
- [ ] Failed saves never appear successful; preserve form input on recoverable errors.
- [ ] Subscription cleanup and stale async response handling.
- [ ] Destructive confirmations and actionable lint-warning review.

### P3-06 Performance/compatibility
- [ ] Record build/chunk/route/query baseline before optimization.
- [ ] Measure Firestore query limits, pagination, indexes and client filtering.
- [ ] Optimize demonstrated bottlenecks only; verify no route/auth regression.
- [ ] Revalidate legacy routes/data shapes; remove only verified unused code.
- [ ] No broad data API extraction without concrete benefit and caller map.

### P3-07 Backup/recovery guidance
- [ ] Settings/help copy matches v2/v3 export and additive restore behavior.
- [ ] Explain warning, preview, skip-existing, limitations and safe rehearsal.

**Phase 3 exit:** no known critical/high UX, accessibility, data-loss, reliability or performance issue remains; support limitations are explicit.

## Phase 4 — Release candidate and production verification (0%)

### P4-01 Release candidate checks
- [ ] Freeze exact SHA; inspect full diff and clean repository state.
- [ ] Clean install, lint, npm test, standalone domain scripts, build.
- [ ] Firestore rules/emulator and authenticated Playwright E2E.
- [ ] Record versions, run IDs, warnings and skipped checks.

### P4-02 Security/data review
- [ ] Dependency/advisory triage and environment/secret review.
- [ ] Firestore rules/index/owner-scope review.
- [ ] Migration/restore preconditions, idempotency, backup and rollback.
- [ ] Explicit approval for production-sensitive changes.

### P4-03 Deployment provenance
- [ ] Independently identify deployed Hosting source SHA.
- [ ] Independently inspect deployed Firestore rules and compare with repository.
- [ ] Record Firebase project, target, deployment time and evidence.

### P4-04 Owner approval and deployment
- [ ] Present release SHA, verification, security findings, data/rules changes and rollback plan.
- [ ] Obtain explicit owner approval before production deploy.
- [ ] Deploy Hosting from approved SHA; deploy rules separately only if required and approved.
- [ ] No destructive production-data operation as part of routine deploy.

### P4-05 Post-deployment verification
- [ ] Cloud Smoke against deployed URL.
- [ ] Safe authenticated spot checks: auth, Dashboard, Pages, Calendar, tools, persistence and backup UI.
- [ ] Confirm deployed source/rules align with approved candidate.
- [ ] Record residual risks, rollback readiness and owner sign-off.

**Phase 4 exit:** required checks pass on exact SHA, deployed source/rules match approval, post-deployment checks pass and rollback/residual risk are documented.

## Deferred scope

Awwab, multi-user collaboration, arbitrary executable plugins, speculative integrations, broad compatibility API rewrites, and unrelated historical PR archaeology are not part of this completion plan.

