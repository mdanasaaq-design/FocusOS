# FocusOS — Phase Execution Checklist

> **Owner execution order:** Phase 2 only until its exit gate passes. Phase 3 is queued, not concurrent.

**Plan:** [Accelerated Completion Plan](PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Planning baseline:** `main` at `1aa2fbf98318c362febf6a767aa2597ab32ab436`  
**Last reconciled:** 2026-12-06 — PR #91 code checkpoint `640c2ff`; current branch also contains documentation reconciliation (`d2c848e`), CI concurrency/path filtering (`105ab092`) and heading alignment (`89ae6e0`). CI #47652491965 passed verify, all five emulator regressions and Playwright 50/50. CI #47655009935 passed verify (18 lint warnings / 0 errors; production build has no JS chunk above 500 KB); its expanded emulator/browser suite is still running. Keep remaining package gates open.

Check an item only after implementation and evidence. Record exact commit/run IDs in `../CURRENT_VERIFICATION.md`. A checked item is not a deployment claim.

## Phase status summary

| Phase | Estimate | Status | Next gate |
|---|---:|---|---|
| 0 — Audit and scope lock | 100% | Complete | None |
| 1 — Secure foundation and data integrity | 100% | Complete | P2A-01 residual states and P2A-02 Node management |
| 2 — Integrated product workflows | 48% (provisional) | **Only active phase**; latest CI #1226 failed at app startup; fix f950a73 is under CI #1227; all P2A–P2D exit items remain open | Complete P2A, then P2B, then P2C, then P2D |
| 3 — Product quality and compatibility | 25% (provisional) | **Frozen / queued**; earlier partial implementation exists; no new Phase 3 work until Phase 2 exit | Start only after Phase 2 is fully verified |
| 4 — Release candidate and production verification | 0% | Blocked by prior gates and owner approval | P4-01–P4-05 |

Percentages are phase-scope estimates, not pass rates or an overall product score.

**Verification baseline note:** current main is `1aa2fbf98318c362febf6a767aa2597ab32ab436` (PR #90 Habits merged after PR #89 Focus). PR #89 CI #818 and PR #90 CI #836 passed their recorded verify/emulator/browser gates. PR #91 is based on this current main. Exact PR head 1def93f passed CI #474911: verify, emulator regressions and all 42 authenticated Playwright tests. Subsequent CI #475374 and #475387 passed verify, all five emulator regressions and Playwright 46/46, resolving the Priority-label/Focus association failure and verifying the new recurrence, timetable, Sidebar retry and stable-ID retry slices. Later malformed timetable changes are included in #475387; the latest Node Detail persistence-test adjustment is under CI #475395.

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


## Phase 2 — Integrated product workflows (48%, active)

### 2A — Pages, Nodes, Tool platform and Tasks

#### P2A-01 Page Builder/runtime — merged to main in PR #87; residual acceptance checks open
- [x] Empty/root/child Page create, edit, configure, open, navigate, refresh and re-login.
- [x] Fields/capabilities/placements render only when configured.
- [x] Navigation/Dashboard visibility and order persist.
- [x] Page runtime links Nodes/records without taking ownership.
- [ ] Loading/empty/validation/success/save-error/permission states (loading/empty/validation/success are covered; save-error and permission-specific UI verification remain open).

**P2A-01 evidence:** PR #87, CI run #726 passed the verify job, Firestore emulator regression steps and all 24 Playwright browser tests. The package remains active until save-error and permission-specific UI states are exercised.

#### P2A-02 Node management/capabilities
**Additional archive-safety implementation; CI pending:** the data layer now refuses to archive a Node while active descendants remain. This prevents active child/grandchild Nodes from becoming hidden under an archived ancestor. The browser regression verifies the rejection, then archives the child and parent separately and confirms both remain discoverable after reload. Independently archived descendants remain independently restorable; Node values/activity are untouched.
**Verified slice on PR #91 / CI #474911:** schema/tracking editing, strict validation, required Node/custom-capability values, built-in capability configuration, independent Node presentation, dated leaf progress with derived child aggregation, activity history and archive/restore all pass authenticated browser/domain tests. Package remains open for recursive reparent UI coverage, broader subtree lifecycle and failure/retry cases.
- [ ] Node CRUD, recursive hierarchy, custom fields and values (create/edit/parent-child and value persistence covered; explicit reparent controls now exist in Study and Node Detail; a parent-choice bug that excluded valid ancestors instead of descendants is fixed, with a nested-grandchild-to-ancestor browser regression added; subtree lifecycle and full UI verification remain open).

**Node Detail reparent implementation added 2026-12-06; verification pending:** Node Detail now offers a same-module active-parent selector, excludes the current Node and descendants, and calls the authoritative `reparentNode` data operation. Browser coverage moves a nested Node from Node Detail and checks parent/grandchild persistence after reload.
- [x] Built-in/custom capability binding and supported Tasks configuration persist; custom capability values and required-field validation pass E2E.
- [ ] Unsupported capability-key/configuration behavior and malformed legacy schemas.
- [x] Node presentation (navigation/Dashboard visibility, collapse default and independent ordering) is separate from Page navigation.
- [x] Node activity/history and dated values persist across reload; daily leaf progress and derived child aggregation are rendered.
- [ ] Explicit permission/read/write failure and retry states for all Node mutations.

**Read-retry implementation added 2026-12-06; verification pending:** Study and Node Detail now show dedicated subscription errors and Retry actions. Node Detail re-subscribes Node and custom-capability listeners with separate error channels and has a dedicated history retry; Study re-subscribes the Study Node listener. Node custom-capability data also retries definition/value reads. Mutation-specific permission/write retry coverage remains open.

#### P2A-03 Tool Registry/launcher/placements
- [ ] Stable supported tool keys, supported actions/views and safe malformed-config handling.
- [ ] Tool discovery, standalone launch and navigation.
- [ ] Add/configure/duplicate/remove/reorder Page placements; multiple views share records.

**Placement management implementation added 2026-12-06; verification pending:** Pages now supports duplicating a placement with a fresh stable ID and copied local configuration, plus moving placements up/down. Browser coverage adds Tasks and Focus, duplicates Tasks, reorders Focus, saves and expects all three views at runtime.
- [ ] Global defaults and per-view overrides persist and remain isolated.

#### P2A-04 Tasks workflow
**PR #70 is merged** (Task completion/reopen reliability and persistence coverage; CI #47313103294 passed). Keep the full P2A-04 gate open until remaining CRUD/filter/association/error scenarios are verified. **Task create retry hardening added 2026-12-06; verification pending:** new Task forms retain an attempt ID for unchanged submissions and use transaction create-if-missing, preventing duplicates after ambiguous write responses.

**Recurring Task idempotency added 2026-12-06; verification pending:** deterministic next-occurrence IDs are derived from source Task/date; a Firestore transaction creates the next Task only when absent, preserving existing records and user edits on retry. Pure ID assertions and a browser completion/reopen/recomplete scenario were added.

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
**Verified slice on PR #91 / CI #474911:** browser coverage creates a Page and Node, links both independently to one event, reloads, edits and confirms both associations, then deletes it. Selected-day recurrence and event persistence also pass. Visibility filters and explicit read/write error states remain open.
- [ ] Create/edit/delete supported standalone and linked events/reminders.
- [ ] Selected-day details, calendar navigation and available views.
- [x] Node/Page association distinct from display-only linking; both independent references persist on the same event.
- [ ] Event visibility filters and refresh/re-login persistence.

**Implementation slice added 2026-12-06; verification pending:** Calendar now exposes independent Page and Node filters. The filters compose (AND) across linked events and open Task deadlines; unlinked records remain visible under the corresponding All option. Pure contract assertions and authenticated browser coverage were added. Keep the acceptance item open until the consolidated test run passes.
- [ ] Read/write errors visible and recoverable.

**Read-retry implementation added 2026-12-06; verification pending:** Calendar now exposes a Retry action for subscription read failures, separate from event mutation errors. Timetables similarly re-establishes timetable and completion subscriptions after a read failure. No persistence records are changed by retry.

**Create idempotency added 2026-12-06; verification pending:** Calendar event creation retains its generated reminder ID across unchanged-form retries and uses a Firestore transaction to create only when absent.

#### P2B-02 Recurrence/date-time
**Additional hardening implemented; CI pending:** `nextOccurrence` now returns safely for missing reminders, malformed/invalid anchor dates and invalid reference dates. Core regression assertions cover these malformed inputs alongside existing daily/weekly/monthly/yearly, leap-day and DST checks. This is a partial correctness slice, not completion of the recurrence package.
- [ ] Daily/weekly/monthly/yearly recurrence including supported month-end/leap-year cases.
- [ ] Month/year boundaries, timezone, local-midnight and daylight-saving cases.
- [ ] First-day-of-week and locale behavior.
- [ ] Gregorian/Hijri primary/secondary behavior using shared Hijri implementation.
- [ ] Recurrence rendering does not create duplicate persisted events.

#### P2B-03 Timetable
**Additional lifecycle safety implemented; CI pending:** deleting a timetable now requires explicit confirmation. The authenticated browser scenario verifies cancellation preserves the record, confirmation deletes it, and deleting the active timetable clears the active schedule panel. Timetable entry normalization now protects the editor and active view from non-array collections and malformed/null rows; malformed rows appear as invalid repair placeholders and cannot receive completion check-ins; missing/duplicate entry IDs appear as invalid repair placeholders and cannot receive completion check-ins; valid-time rows with repairable IDs can be saved explicitly to receive fresh stable IDs. Core timetable tests cover these cases. Read/write failure coverage remains open. **Create retry hardening added 2026-12-06; verification pending:** new timetable creation retains a preallocated document ID across unchanged-draft retries and uses transaction create-if-missing; repaired entry IDs are generated once and reused if the write response is ambiguous.
- [ ] Create/edit/delete, strict time validation and overlap/conflict handling.
- [ ] Single-active timetable and active schedule selection.
- [ ] Completion writes/history persist after refresh/re-login.
- [ ] Malformed data, subscription read errors and write failures render safely.

**Read-retry implementation added 2026-12-06; verification pending:** Timetables now distinguishes subscription failures from mutation errors and offers a retry that recreates both data subscriptions.
- [ ] Calendar integration is consistent where supported.

### 2C — Focus, Habits, Goals/Analytics, Fitness and Study/Work

#### P2C-01 Focus/Pomodoro
**Verified by CI #47538792879:** the shared-record emulator scenario repeats a Focus session write with the same stable ID and verifies one durable document, preserved `createdAt`, Task association and Node association. Verify and all five emulator regressions passed; Playwright 46/46. This proves idempotent same-ID retry behavior at the data layer; it does not yet inject a transport failure at the SDK boundary, so the full ambiguous-network-failure acceptance remains open.
- [ ] Start/pause/resume/complete/cancel and supported manual/expired cases.
- [x] Countdown state updaters are pure; completion is triggered by a guarded effect; both timer surfaces use stable session IDs and idempotent Firestore writes for retry safety. Unit contract tests passed CI #808.
- [x] Authenticated browser tests verify completion writes exactly one durable session in standalone and Page Focus views. CI #818 passed emulator and all browser regression tests.
- [ ] Inject an ambiguous write failure and verify retry reuses the same ID without duplicate history.
- [x] Browser coverage verifies reset, pause/resume, completed focus session, break countdown and return-to-focus (CI #474911).
- [ ] Supported manual/expired cases and ambiguous-write retry injection.
- [ ] Task/Node/Page association and standalone/Page-view consistency.
- [x] Refresh preserves completed session history in both timer surfaces (CI #818).
- [ ] Legacy pomodoroSessions remain readable/exportable until replacement/migration is verified.

#### P2C-02 Habits — complete on PR #90
- [x] Definition add/edit/archive/restore, cadence, target counts and optional reminder configuration.
- [x] Daily/weekly/monthly calendar periods, saved week-start preference, timezone-safe due/progress/streak and missed-period history.
- [x] Idempotent per-day check-ins; duplicate clicks/views converge on one record; edits preserve history.
- [x] Standalone/Page views share stable habit/check-in IDs and Page associations.
- [x] Explicit additive legacy import from `meta/habitList` and `habitLogs`; partial failure/retry, repeated imports and cross-Page association reuse preserve source records and avoid duplicates.

**Evidence:** CI #836 passed verify, Firestore emulator regressions and all Playwright browser tests. The authenticated Habits scenario verified add/edit/archive/restore, weekly target progress, optional reminder persistence, check-in idempotency, history, and the same habit record being edited in a Page view and reflected in standalone. The migration contract tests injected a partial write failure, retried without duplicates, verified legacy source retention and reused stable IDs across two Page associations. Reminder time is persisted configuration; actual notification delivery is provided by the Reminders workflow (P2B).

#### P2C-03 Goals/Analytics

**PR #91 implementation integrated; acceptance remains open pending package CI.** Goals now support edit, target progress, status changes, archive and retained progress history. Dashboard uses the shared Habit rules contract for cadence/target/week-start-derived metrics.
- [ ] Goal CRUD/status/target/date range and supported source links.
- [ ] Analytics derived from source records without duplicate/stale totals.

**Goal progress idempotency added 2026-12-06; verification pending:** each intentional log receives a unique attempt ID retained for same-input retries; a Firestore transaction creates only when absent. This prevents duplicate totals after ambiguous write responses while preserving distinct repeated logs. Pure ID assertions and browser coverage for two intentional same-value entries added.
- [ ] Empty/partial ranges and missing source behavior.
- [ ] Date filters do not mutate source records.

#### P2C-04 Workouts/Measurements

**PR #91 implementation integrated; acceptance remains open pending package CI.** Dated Workout and Measurement records support edit/archive, units and Node/Goal associations; verify history, reload/re-login and preservation through the browser/emulator gate.

- [ ] Workout/log and measurement CRUD/history, units and dates.

**Create idempotency and history correctness added 2026-12-06; verification pending:** Workout and Measurement create forms retain an attempt ID for unchanged-form retries and use Firestore create-if-missing transactions. Separate intentional submissions receive new IDs. Measurement deltas use the nearest earlier record with the same name and unit; newer records and different units are excluded. Pure assertions and browser coverage for repeated intentional Workout submissions and chronological Measurement deltas added.
- [ ] Supported Node/Goal links.
- [ ] Summaries reconcile with source records.
- [ ] Legacy exerciseLogs/weightLogs retained pending verified migration.

#### P2C-05 Study/Work

**PR #91 implementation integrated; acceptance remains open pending package CI.** Legacy Study/Work collections are imported as deterministic Study Nodes with arbitrary-depth parent/path reconstruction, retained source metadata/data and failure/retry coverage. Verify the migration test and source-preservation contract before checking this package.
- [ ] Arbitrary-depth generic Node hierarchy; no fixed academic levels/content enum.
- [ ] Legacy subjects/studyPrograms/studySubjects/studyContents/study namespace remain readable/backed up.
- [ ] Explicit import tested against disposable representative data.
- [ ] Import is repeatable/idempotent; IDs/history/owner preserved; sources retained.
- [ ] Legacy routes/data retired only after replacement and migration verified.

### 2D — Dashboard and cross-feature integration

#### P2D-01 Dashboard Builder/layout

**PR #91 implementation integrated; acceptance remains open pending package CI.** Dashboard layouts, widget configuration, duplication/removal/order and persistence have browser scenarios; verify selected-layout persistence and data integrity.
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

**Page runtime read-retry implementation added 2026-12-06; verification pending:** embedded tool views now surface activity-record and Page-association subscription errors with a shared Retry action. Page-scoped Activity reads wait for both direct and multi-Page association queries before emitting, so a successful listener cannot hide a failure or publish partial results as complete. Retry re-subscribes without changing records.

**Phase 2 exit:** supported workflows pass CRUD/archive, persistence, associations, shared-record consistency and targeted authenticated browser/emulator tests.

## Phase 3 — Product quality and compatibility (25%, frozen until Phase 2 exit)

### P3-01 Localization

**Verified slice on PR #91 / CI #474911:** non-English choices are explicitly labelled partial in native option text and Settings copy; language persistence and RTL preference behavior pass browser tests. Full feature-copy translation, fallback/pluralization and RTL layout audit remain open. Pure assertions now also verify that every non-English option discloses partial coverage and missing/unsupported translation keys fall back predictably (2026-12-06; verification pending).
- [ ] Compare selector choices with actual translation coverage.
- [ ] Complete or accurately label partial translations; do not overstate support.
- [ ] Verify RTL, pluralization, dates, numerals, fallback and persistence.

### P3-02 Regional settings/onboarding

**PR #91 implementation integrated; acceptance remains open.** Regional format, timezone and week-start preferences are exposed in Settings; verify persistence and consistency across Calendar/Dashboard.
- [ ] First-login onboarding, completion and resume.
- [ ] Greeting/profile/clock/date preferences persist.
- [ ] Locale/timezone/date/time/calendar/Hijri/week-start consistent across surfaces.
- [ ] Legacy/missing/invalid preference normalization.

### P3-03 Responsive UX

**Verified slice on PR #91 / CI #474911:** primary surfaces are checked for horizontal overflow at 320px, 375px, 768px and 1280px. Modal/popover, touch-target and detailed device review remain open.
- [ ] Narrow mobile, large mobile, tablet and desktop.
- [ ] Sidebar/bottom nav, builders, tool forms, Calendar, Dashboard and dialogs.
- [ ] No critical clipped controls, lost actions or horizontal overflow.

### P3-04 Accessibility

**Verified slices on PR #91 / CI #474911:** keyboard-focus visibility, reduced-motion preference, custom capability input labels and Node progress status semantics are covered. Screen-reader, contrast, target-size and WCAG 2.2 AA review remain open.
- [ ] Keyboard-only flows, focus order/visibility, dialogs/menus/popovers/forms.
- [ ] Semantic structure, accessible names, status announcements and error associations.
- [ ] Contrast, target sizes and reduced motion.
- [ ] Screen-reader test on a supported environment; WCAG 2.2 AA review target.

**Calendar dialog keyboard implementation added 2026-12-06; verification pending:** event dialog now moves initial focus to the title, traps Tab/Shift+Tab, closes on Escape, restores focus to the trigger and has an explicit accessible title. Browser regression added.

### P3-05 Reliability/error states
**Verified slices on PR #91 / CI #474911:** Node/Study and standalone Tool settings subscriptions surface read errors; required-field validation blocks incomplete saves; selected auth/Page/Node flows retain actionable error feedback. Additional implementation now surfaces Page-navigation subscription failures in the Sidebar with a retry action and keys cached navigation state to the authenticated UID so prior-account Pages are not rendered after an account switch; CI #47538555091 passed verify, all five emulator regressions and Playwright 46/46. Full permission/offline/read/write/retry matrix remains open.

**Additional read-retry implementation added 2026-12-06; verification pending:** Tool Launcher now separates global-settings subscription failures from save errors and provides a Retry action that re-subscribes without discarding local edits or writing settings. Settings now reports independent profile/config/Page/Node/capability subscription errors, retries all listeners, preserves unsaved Settings/Page/Dashboard drafts, clears prior-account data on user switch and blocks dependent writes while source reads are unavailable. Focus, Goals, Workout and Measurement now expose independent Node/Task/Goal association read errors with retry actions. Full permission/offline/read/write/retry matrix remains open.
- [ ] Loading/empty/success/validation/permission/offline/read/write/retry states.
- [ ] Failed saves never appear successful; preserve form input on recoverable errors.
- [ ] Subscription cleanup and stale async response handling.
- [ ] Destructive confirmations and actionable lint-warning review.

### P3-06 Performance/compatibility
**Measured baseline on CI #474911:** auth chunk 553.52 kB minified / 162.27 kB gzip; Vite emits the >500 kB chunk warning. Study progress reads one dated values document per active leaf Node on Study load. Query/read limits and route timing still need measurement.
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



## 2026-12-06 implementation checkpoint — verification pending

- **P2A-02 Node archive/restore:** implemented a parent-first restore invariant. A child Node cannot be restored beneath an archived ancestor; malformed missing/cyclic ancestry fails closed. Pure regression coverage added. Values and activity are not changed. Keep package acceptance open until consolidated local tests pass.
- **Archive E2E harness:** corrected the Page child fixture variable and Study archived-row Restore button scoping after CI #47541826419 exposed these test failures. Re-run in the consolidated local PC session.
- **Execution order (owner direction, 2026-12-06):** Phase 2 is the sole active phase. Complete and verify P2A, then P2B, then P2C, then P2D. Do not implement Phase 3 in parallel. Existing partial Phase 3 changes remain frozen until the Phase 2 exit gate passes. A failing test must be diagnosed and fixed, while independent tasks within the current Phase 2 package may continue where safe.


## 2026-12-06 consolidated implementation checkpoint

- Page archive/restore tracks archive ownership with `archiveRootId`; Trash restore uses `archivedBeforeTrash` and preserves original `trashedAt` retention timestamps.
- Analytics date ranges use configured-timezone date keys and UTC day arithmetic; DST-boundary regression coverage is included.
- Page Runtime, Page Builder, Settings Hub and the authenticated profile gate expose read failures with retry actions. Page/Settings owner-scoped state resets on UID changes.
- Core forms have explicit accessible names. An authenticated browser audit checks form controls, icon-only buttons and primary main landmarks across core and legacy routes; CI #47654203369 is the acceptance gate and remains in progress.
- Build chunking reduced the App chunk from ~647 KB to ~77 KB and removed the >500 KB JavaScript chunk warning. Firestore query volume and route timing remain open.
- CI #47652491965 passed 50/50 Playwright tests. CI #47654203369 passed verify, unit/domain tests and build; its emulator/browser suite is still running.
- Dependency audit continues to report transitive `@grpc/grpc-js` advisories. Do not apply the proposed Firebase 9.14.0 downgrade; targeted compatible resolution or documented non-exposure review remains required.
