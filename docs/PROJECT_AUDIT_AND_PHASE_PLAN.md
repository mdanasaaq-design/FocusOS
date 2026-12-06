# FocusOS — Accelerated Completion Plan

**Plan version:** 2026-12-06 (task-level specification and sequential phase execution)  
**Planning baseline:** `main` at `1aa2fbf98318c362febf6a767aa2597ab32ab436`  
**Plan branch:** main (PR #64 merged; this is the active execution specification)  
**Status:** Phase 0 and Phase 1 complete; Phase 2 is the active implementation phase; Phases 3–4 sequenced.  
**Evidence inventory:** [Phase 0 Source Audit](PHASE0_SOURCE_AUDIT.md)  
**Execution checklist:** [Phase Execution Checklist](PHASE_EXECUTION_CHECKLIST.md)  
**Task register:** [tasks.md](../tasks.md)

## 1. Objective and scope

Complete the existing FocusOS product as a coherent, reliable personal operating system with the fewest necessary implementation cycles. Preserve React + Vite + JavaScript + Firebase Authentication + Cloud Firestore + Firebase Hosting, the existing user data, and the Pages + Nodes + Tools architecture.

This document now defines the remaining work at work-package/task level: scope, dependencies, implementation intent, source areas to inspect, verification scenarios, acceptance criteria, and completion gates. It is an execution specification, not proof that the listed behavior already works.

The previous 23-package / 128-point portfolio is retired as an execution schedule. Historical IDs are traceability references only. Do not rebuild working features, add speculative abstractions, or reopen completed work without a reproduced defect.

### Non-negotiable architecture and safety constraints

- Pages and Nodes are separate entities with separate hierarchies.
- Tools and tool views are separate from underlying operational records. Standalone and Page-embedded views must use the same record identity.
- A view's filters, sort, grouping, visible fields and layout must not mutate records or another view.
- Firestore data stays owner-scoped below `users/{uid}/...`; client-side hiding is not authorization.
- Preserve stable IDs, history, shared associations and legacy sources. Migrations are explicit, additive, idempotent and recoverable.
- Do not introduce a second Tasks collection or force specialist records into Nodes. Current Tasks runtime uses generic `activity`; legacy `tasks` remains a compatibility input.
- Do not retire legacy routes/data until replacement behavior and preservation are verified.
- No production-data rehearsal, destructive migration, Firebase rules change or deployment without the required explicit owner approval.
- Awwab, multi-user collaboration, arbitrary executable plugins and speculative integrations remain outside this completion plan.

## 2. Completion estimates and remaining effort

Percentages estimate acceptance scope completed within each phase. They are not test pass rates, code volume, or a weighted overall product score.

| Phase | Estimate complete | Status | Remaining focused effort |
|---|---:|---|---:|
| 0 — Audit and scope lock | **100%** | Complete | 0 h |
| 1 — Secure foundation and data integrity | **100%** | Complete | 0 h |
| 2 — Integrated product workflows | **48% (provisional)** | Sole active phase; P2A–P2D acceptance remains open; CI #1237 passed verify, emulator regressions and Phase 2 Playwright 46/46 on code SHA `ad7e131` | Reforecast package by package |
| 3 — Product quality and compatibility | **25% (provisional)** | Frozen / queued; partial implementation exists from the earlier mixed branch, but no new Phase 3 work until Phase 2 exits | Reforecast after Phase 2 closes |
| 4 — Release candidate and production verification | **0%** | Blocked by prior gates | 4–8 h |
| **Remaining** | — | — | **Not reforecast; estimate package by package** |

The previous 28–50 hour estimate is retired because the source-level audit found additional partially implemented and unverified scope. Re-estimate the remaining effort from package-level acceptance criteria as each package is audited.

### PR #91 implementation handoff (2026-12-05)

PR #91 is based on current main `1aa2fbf`. The latest branch head `1def93fd0f6fd8ee0869f71e581a804ed5b41749` passed full CI run [#47491124647](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47491124647): verify (`npm ci`, lint, `npm test`, production build), Firestore emulator regressions (owner rules, backup/restore, Node path repair, Page lifecycle and shared-record contracts), and **42/42 authenticated Playwright tests**.

Verified slices include:
- Node custom field schema/tracking editing, strict schema validation, required-field enforcement, capability assignment/configuration, independent presentation, daily leaf progress and derived child progress, activity persistence, and archive/restore after reload.
- Calendar events with independent optional Page and Node associations, recurrence and edit/delete persistence.
- Standalone Tool launcher routing and a recoverable global-settings read error state.
- Focus timer reset, pause/resume and focus/break transitions; responsive checks at 320/375/768/1280px; partial localization labels and RTL preference persistence.

That CI result is historical evidence for the exact earlier PR head only. It does not close whole packages automatically. The current package gaps are tracked below. The historical 44% / 18% figures are superseded by the provisional 48% / 25% checkpoint in the status table; neither percentage is an acceptance rate. The latest CI #1226 failure and Firebase chunking root cause are recorded in CURRENT_VERIFICATION.md.

### Evidence behind current estimates

- PR #54: complete backup inventory and retry-safe legacy migration; CI #591 passed.
- PR #55: new Page navigation defaults are opt-in while saved settings are preserved; CI #593 passed.
- PR #57: recurring reminder expansion and saved week-start behavior; CI #598 passed.
- PR #59: Node update validation and standard test coverage; CI #606 passed.
- PR #60: Timetable validation/error handling and authenticated persistence E2E; CI #613 passed.
- PR #61: additive v2/v3 JSON restore; merged as `6f1270d`, main CI #617 and Cloud Smoke #72 passed.
- PR #49 / CI #516: Page lifecycle, Firestore rules, Node path-repair recovery and Playwright E2E passed on the tested PR head.
- Current main is `8024862f392fd21ac9066cc222a0dc1db99d6dcf` (PR #87 merged). PR #87 CI #726 passed verify, emulator regression and all 24 Playwright tests. P2A-01 still has explicit save-error and permission-state UI acceptance checks open.
- A source/test/documentation audit on `8024862` estimated Phase 2 at 40% and Phase 3 at 18%. P2C-01 completion/reload verification in CI #818 raised Phase 2 to 42%. P2C-02 Habits then passed CI #836 verify, emulator and browser tests, raising Phase 2 to 44%; Phase 3 remains 18%. P2C-01 remains partial for failure/retry injection, pause/resume/reset, associations and legacy preservation. These are acceptance-scope estimates, not code-volume or checkbox ratios.
- Phase 1 is verified and merged: PRs #67, #72, #76, #77, #78, #81 and #83; CI #644, #656, #665, #666, #667, #679 and #680 passed. Deployed Hosting SHA and deployed Firestore rules remain independently unverified.

## 3. Execution order

1. **Phase 1 closeout:** complete — backup/restore, Auth/owner isolation, Page/Node lifecycle and shared-record invariants have automated evidence.
2. **Phase 2A:** Page/Node/Tool/Tasks workflows and shared-record contract. This establishes the common workflow contract for later tool slices.
3. **Phase 2B:** Calendar, reminders and Timetables. Start only after Phase 2A is accepted; integrate with the verified 2A shared-record contracts.
4. **Phase 2C:** Focus, Habits, Goals/Analytics, Workouts/Measurements and Study/Work. Start only after Phase 2B is accepted; keep each tool a vertical slice and reuse verified 2A contracts.
5. **Phase 2D:** Dashboard and cross-feature integration after the source workflows are stable.
6. **Phase 3:** settings/localization, responsive/accessibility, reliability states, performance and compatibility.
7. **Phase 4:** release-candidate verification, deployment provenance, owner approval, guarded deployment and production smoke.

Phase 2 packages include their own domain, persistence, error-state and regression checks. The consolidated Phase 3 implementation and compatibility work starts only after the Phase 2 exit gate is verified; do not run Phase 2 and Phase 3 implementation in parallel.

---

## 4. Phase 1 — Secure foundation and data integrity

**Current estimate: 100% complete. Remaining: 0 hours.**  
**Goal:** prove that identity, ownership, hierarchy, shared records and backup recovery protect user data.

### P1-01 — Disposable-account backup and restore rehearsal

**State:** Verified and merged. PR #67 / CI #644 and PR #78 / CI #667 cover emulator export/restore; PR #83 / CI #680 verifies the Settings UI v2 warning before restore. No production account or data was used.  
**Source areas to inspect:** `src/data/export.js`, export manifest, `src/data/restore.js`, Settings backup UI, nested Node values/activity data, and existing export/restore tests.

Tasks:
1. Create or use a dedicated disposable Firebase Auth test account. Never use the owner's production account/data.
2. Seed representative data from every manifest family: profile/configuration, global tool defaults, Pages, Nodes, nested Node values/history, activity, reminders/deadlines, Timetables/completions, current and legacy Tasks/Focus/Habits/Fitness/Study data, migration markers and compatibility metadata.
3. Export a v3 backup; verify manifest coverage, version, document IDs and nested data.
4. Validate a v2 backup and confirm the incomplete-inventory warning is visible before restore.
5. Preview the v3 restore; inspect counts and paths before confirming.
6. Restore into a clean disposable account; verify representative records and associations.
7. Restore the same backup again; confirm existing IDs are skipped and no duplicates or overwrites occur.
8. Exercise a partial failure/retry using the supported test seam or emulator test; confirm retry completes without duplicate writes.
9. Compare source/export/restore counts, nested Node data, timestamps, ownership paths and surviving Page associations. Record added/skipped/failed counts.
10. Record the exact test account strategy, commit, commands and result without recording credentials or personal data.

**Acceptance:** clean-account restore reproduces the expected backup inventory; repeated restore is additive/idempotent; existing documents are unchanged; nested Node values/history and relationships survive; failure/retry is safe; no production data is touched.

### P1-02 — Authentication, protected routes and owner isolation

**State:** Verified by Auth/browser and Firestore Emulator owner-isolation matrices.  
**Source areas:** `src/lib/auth.jsx`, route gate/App, profile setup, Firestore rules and emulator/browser test scripts.

Tasks:
1. Verify signed-out access redirects/blocks protected routes and does not leak private content.
2. Verify sign-in, sign-out, refresh, session restoration, profile setup and re-login.
3. Verify invalid or signed-out session and Auth/network errors produce recoverable UI states; token-expiry edge cases remain part of final release verification if required by Firebase session behavior.
4. In emulator rules tests, verify unauthenticated reads/writes are denied.
5. Verify owner A can access only owner A data; owner B cannot get/list/create/update/delete owner A paths.
6. Verify cross-owner references cannot be used to mutate another user's documents.
7. Confirm UI authorization is backed by Firestore rules and data-layer ownership checks.

**Acceptance:** route and session behavior passes authenticated E2E; emulator rules prove deny-by-default and strict UID isolation for reads and writes; failures are surfaced without exposing data.

### P1-03 — Page lifecycle and hierarchy invariants

**State:** Verified by PR #49 CI #516 and current Page lifecycle emulator/browser regression in PR #67 CI #644 and PR #72 CI #656.  
**Source areas:** `src/data/pages.js`, `src/application/pageLifecycle.js`, `src/domain/pageTree.js`, Pages/Trash UI, Page lifecycle tests.

Tasks:
1. Verify create root Page, create nested Page, rename/edit configuration, reorder siblings and reparent a subtree.
2. Verify arbitrary supported depth, parent validation and cycle rejection.
3. Verify navigation visibility and Dashboard visibility are opt-in for new Pages; existing saved settings remain unchanged.
4. Verify archive, trash, restore, expiry and permanent deletion; retention is 30 days.
5. Verify malformed/missing trash timestamps fail safe and do not cause premature permanent deletion.
6. Verify moving a Page moves only Page hierarchy; it does not rewrite Node parentage or record associations.
7. Verify permanent deletion detaches only deleted Page IDs from supported records, preserving stable IDs, history, other Page associations and unrelated fields.
8. Verify failure partway through detach leaves Page documents available and retry completes safely.
9. Verify Page display/linking to a Node/record does not make the Page its owner.

**Acceptance:** Page operations satisfy domain and emulator-backed data preservation tests; hierarchy cycles are rejected; unrelated records and surviving associations are unchanged; retry is safe.

### P1-04 — Node lifecycle and hierarchy invariants

**State:** Verified by authenticated Firestore Emulator lifecycle and path-repair failure/retry coverage in PR #77 CI #666.  
**Source areas:** `src/data/nodes.js`, `src/domain/nodeTree.js`, `src/domain/progress.js`, `src/data/nodeValidation.js`, Node detail/Study UI and emulator tests.

Tasks:
1. Verify create/edit/rename/order/archive/restore and persistence after refresh/re-login.
2. Reject empty names, invalid module keys, invalid tracking configuration, missing/cross-owner parents and cycles.
3. Verify `parentId` is authoritative and `path` is a derived root-to-parent ancestor list excluding self.
4. Reparent a Node with descendants; verify every descendant path is correct.
5. Inject a partial chunk failure, read persisted state, rerun repair and verify convergence without changing unrelated Node fields.
6. Verify custom fields, capability references/configuration, values and activity/history survive edits and moves.
7. Verify Page deletion detaches only Page references and does not delete/reparent Nodes.

**Acceptance:** authenticated Node lifecycle works; domain validation and emulator recovery pass; paths match the parent graph; Node data/history remains intact.

### P1-05 — Shared-record and hierarchy separation contract

**State:** Verified by PR #81 / main CI #679 authenticated shared-record emulator contract plus browser regression in PR #67 CI #644 and PR #72 CI #656.  
**Source areas:** tool registry/runtime, Page placements, `src/data/capabilityActivity.js`, activity/Node/Page data APIs and current E2E tests.

Tasks:
1. Prove Page hierarchy and Node hierarchy can be changed independently.
2. Create one supported record from a Page; verify default Page association where supported and the ability to create an unassociated/general record.
3. Display the same record in standalone tool and two Page views; verify all views use the same stable record ID.
4. Update a record in one view; verify other views reflect the same record.
5. Change filters, sort, grouping, visible fields and layout in one view; verify records and other views are unchanged.
6. Delete/move a Page and verify shared records, Node links and associations to surviving Pages remain valid.
7. Confirm no new specialist collection or duplicate record store is introduced without an explicit architecture reason.

**Acceptance:** tests prove one record across views, independent view configuration, correct association defaults and separation of Page/Node/record ownership.

**Phase 1 exit gate: COMPLETE.** P1-01 through P1-05 have evidence recorded in CURRENT_VERIFICATION.md; Auth/owner isolation, Page/Node lifecycle, shared-record integrity and backup/Node recovery are demonstrated. No production deployment was required or performed.

---

## 5. Phase 2 — Integrated product workflows

> **Execution order (owner direction, 2026-12-06):** Finish and verify all Phase 2 packages in order (2A → 2B → 2C → 2D) before beginning Phase 3. Earlier Phase 3 work already present on PR #91 is frozen; it will be audited and completed only after Phase 2 closes.


**Current estimate: 48% implementation scope (provisional; not an acceptance rate). Remaining effort will be reforecast after each Phase 2 package audit.**  
**Goal:** complete the real user journeys from UI action through validation and Firestore persistence to refresh/re-login and cross-surface consistency.

### Phase 2A — Pages, Nodes, Tool platform and Tasks

**Estimated remaining: 4–7 h.** Depends on Phase 1.

#### P2A-01 — Page Builder and Page runtime
- Create empty root and child Pages; edit name, description, icon/color, parent and presentation.
- Configure fields/capabilities/tool placements; verify only configured sections render.
- Verify sidebar/Dashboard opt-in and saved ordering/collapse behavior.
- Open, configure, navigate parent/child, refresh and re-login.
- Confirm Page runtime references Nodes/records without taking ownership or duplicating data.
- Test loading, empty, validation, save success/failure and permission-denied states.

**Acceptance:** all visible Page Builder/runtime actions work and persisted Page configuration renders consistently after refresh/re-login.

#### P2A-02 — Node management and capability configuration
**Verified slice on PR #91 / CI #474911:** Node detail exposes a custom-field/tracking schema editor; field schemas reject malformed/duplicate IDs or names, unsupported types, invalid select options and reserved progress keys. Required values are enforced for Node and custom-capability data. Nodes support built-in capability configuration, independent navigation/Dashboard presentation, dated leaf progress values and derived child progress. Archived Nodes remain discoverable and restorable after reload. Authenticated E2E covers schema, capability values/config, required-field validation, progress persistence/history and archive/restore. **Package remains open** for broader reparent/recursive hierarchy, unsupported configuration, and failure/retry acceptance.

- Verify Node creation/editing, recursive tree navigation, custom fields, tracking, capability binding and capability configuration.
- Verify supported/unsupported capability keys and invalid configuration are handled safely.
- Verify Node presentation/navigation is independent of Page navigation and Dashboard placement.
- Verify activity/history and values are retained.
- Keep specialist operational records in their own data model.

**Acceptance:** supported Node behaviors pass CRUD, hierarchy, validation and persistence checks without conflating Node and Page concepts.

#### P2A-03 — Tool Registry, launcher and placements
- Verify registry definitions expose only supported stable tool keys and supported views/actions.
- Verify launcher discovery, availability, launch, close/back navigation and standalone runtime.
- Add a tool view to a Page, configure it, add a second view of the same tool, edit/remove a placement.
- Verify global tool defaults are applied only where a view has no override.
- Verify per-view filters/sort/group/visible-fields/layout do not leak to another placement.
- Verify unsupported tool keys and malformed placement config fail safely.

**Acceptance:** supported tools launch standalone and embedded; placement configuration persists; multiple placements share records and remain independently configured.

#### P2A-04 — Tasks complete workflow
**Implemented:** PR #70 merged as bdef475; CI run [47313103294](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47313103294) passed. Task completion/reopen error handling and persistence are implemented; the full P2A-04 acceptance package remains open.

- Verify create/read/edit/complete/reopen/archive/delete behavior where supported.
- Verify title, status, priority, due date and any supported Node/Page associations.
- Verify search/filter by status/priority/due date, completed visibility, sorting, grouping and compact/list layout.
- Verify creation inside a Page uses default Page association when supported; general Tasks remain possible.
- Verify the standalone Tasks view and multiple Page views share the same activity record.
- Verify validation, empty state, save failure, refresh and re-login.
- Preserve legacy `tasks` collection as backup/import compatibility; current registry storage remains generic `activity` unless an approved architecture change says otherwise.

**Acceptance:** Tasks lifecycle and view configuration pass browser E2E; stable record identity and persistence are proven across standalone and embedded views.

#### P2A-05 — Page/Node/Tool integration regression
- Run a complete scenario: create Page tree and Node tree separately, add Task view to two Pages, create one Task, edit from another view, move a Page, then verify hierarchy, IDs, associations and filters.
- Verify no duplicate records, orphaned placements or broken references after refresh/re-login.

**Acceptance:** integrated scenario passes in authenticated Playwright and relevant emulator/data tests.

### Phase 2B — Calendar, Reminders and Timetables

**Estimated remaining: 3–5 h. Depends on Phase 1; coordinate with P2A record links.**

#### P2B-01 — Calendar event lifecycle and selected-day workflow
**Verified slice on PR #91 / CI #474911:** authenticated browser coverage creates a Page and Node, associates both independently to one event, reloads, edits and verifies the associations, then deletes the event. Standalone events and selected-day recurrence workflows are also covered. Remaining: Node/Page visibility filters and explicit read/write failure states.
- Create/edit/delete supported standalone and Node/Page-associated events/reminders.
- Verify day selection, event details, next/previous navigation, month/week/day views where present.
- Verify visibility filters for Node-linked and standalone events.
- Verify save/read failures and refresh/re-login persistence.
- New Calendar event creation now retains a generated reminder ID across unchanged-form retries and uses transaction create-if-missing (2026-12-06; verification pending).
- Confirm Page association is distinct from display-only linking.

**Acceptance:** supported event/reminder actions work, source records persist, and selected-day/calendar surfaces agree.

#### P2B-02 — Recurrence and date/time correctness
- Verify daily, weekly, monthly and yearly recurrence expansion, including month-end/leap-year cases supported by the recurrence contract.
- Verify occurrences across month/year boundaries, first-day-of-week, locale and configured timezone.
- Test daylight-saving transitions for supported zones and local-midnight boundaries.
- Verify Gregorian and Hijri primary/secondary display behavior; do not create a second Hijri implementation.
- Verify recurring occurrences are rendered from the source reminder and do not create accidental duplicate persisted events.

**Acceptance:** deterministic domain tests cover recurrence/date boundaries; browser tests cover calendar rendering and configured preferences; no duplicate source records are created.

#### P2B-03 — Timetable lifecycle and completion history
- Verify create/edit/delete, strict HH:MM validation, overlap/conflict rules and single-active-timetable behavior.
- Verify active schedule selection, daily completion writes, completion history and reset/date behavior.
- Verify malformed persisted values render safely.
- Verify subscription read errors and write failures produce visible retryable feedback.
- Verify completion persists after reload/re-login and is consistent with Calendar where integrated.

**Acceptance:** timetable lifecycle, conflict handling, error feedback and completion persistence pass unit/emulator/browser checks.

### Phase 2C — Focus, Habits, Goals/Analytics, Fitness and Study/Work

**Estimated remaining: 5–9 h. Depends on Phase 1; reuse P2A tool and record contracts.**

#### P2C-01 — Focus sessions / Pomodoro
- Verify start, pause, resume, complete, cancel and manual/expired session handling where supported.
- Verify exactly-once completion/history behavior; avoid side effects inside React state updater callbacks.
- Verify task/Node/Page association and standalone/Page-view consistency.
- Verify timer state across navigation, refresh and session transitions according to the intended persistence contract.
- Preserve legacy `pomodoroSessions` until migration and replacement verification are complete.

**Acceptance:** one intended session produces one durable history record; timer transitions and associations are correct; retry/re-render cannot duplicate completion.

#### P2C-02 — Habits and routines
- Verify habit definition CRUD, cadence/schedule, reminder configuration and supported targets.
- Verify daily logs, missed days, edits, streak calculations, date boundaries and historical views.
- Verify log records preserve history and are not overwritten by summary calculations.
- Verify standalone and Page views use the same habit/log records.
- Preserve legacy `meta/habitList` and `habitLogs` until migration is explicitly validated.

**Acceptance:** habit definition and log lifecycle persist; cadence/streak calculations are deterministic; history survives edits and refresh.

#### P2C-03 — Goals and Analytics
- Verify goal creation/edit/status/target/date range and supported links to Nodes or source records.
- Goal progress logging now retains a unique attempt ID across same-input retries and uses a Firestore create-if-missing transaction (2026-12-06; verification pending); separate intentional logs retain distinct IDs.
- Verify analytics are derived from source records where practical, with no duplicate/stale aggregate totals.
- Verify empty ranges, partial data, date boundaries, and invalid/missing source records.
- Verify filters and date ranges do not mutate source records.

**Acceptance:** goal lifecycle and analytics match source data across refresh; calculations have pure unit tests and representative browser coverage.

#### P2C-04 — Workouts, Measurements and weight history
- Verify workout/session/log CRUD, measurement entry/edit/history and units/date handling.
- New Workout and Measurement creates now retain a unique attempt ID across unchanged-form retries and use a create-if-missing Firestore transaction (2026-12-06; verification pending); separate intentional submissions remain distinct.
- Verify links to relevant Nodes/Goals when supported.
- Verify summaries derive from underlying logs; changing a view does not mutate history. Measurement history deltas now use only the nearest strictly earlier record with the same name and unit (2026-12-06; verification pending).
- Preserve legacy `exerciseLogs` and `weightLogs` until any migration is tested and approved.

**Acceptance:** records and measurement history persist with correct units/dates; summaries reconcile to source records.

#### P2C-05 — Study/Work hierarchy and legacy data
- Verify current generic Node namespace and arbitrary-depth Study/Work hierarchy.
- Verify legacy `subjects`, `studyPrograms`, `studySubjects`, `studyContents` and legacy `study` namespace remain readable/backed up.
- Inspect the existing user-triggered import/migration UI with representative disposable data.
- Verify import is explicit, repeatable/idempotent, preserves stable IDs/history/ownership, and leaves source records intact.
- Verify generic names and nesting; do not hardcode academic levels or fixed content types.
- Retire/redirect legacy routes only after equivalent replacement behavior and data preservation are demonstrated.

**Acceptance:** arbitrary-depth generic hierarchy works; migration rehearsal is non-destructive and retry-safe; no source data is retired prematurely.

### Phase 2D — Dashboard and cross-feature integration

**Estimated remaining: 4–7 h. Depends on 2A–2C workflows.**

#### P2D-01 — Dashboard Builder and saved layouts
- Verify create/rename/switch/delete layout where supported.
- Verify add/remove/enable/disable/configure/reorder/duplicate/collapse widgets and resize/move only where the current layout supports them.
- Verify homepage is a viewer and editing is in the designated Settings/editor surface.
- Verify widget visibility rules and Page-bound capability widgets.
- Verify persistence after refresh and re-login.

**Acceptance:** every visible Builder action works; saved layouts and widget settings restore exactly; no UI-only state is reported as saved.

#### P2D-02 — Dashboard data-source integrity
- Verify each widget references the correct tool, Node or record scope.
- Verify derived metrics reconcile to source records and do not maintain stale duplicate totals.
- Verify deleted/archived/missing source records produce safe empty/fallback states.
- Verify changing widget configuration does not mutate source data or another widget.

**Acceptance:** dashboard source mappings are traceable and data is consistent with the owning tool.

#### P2D-03 — End-to-end cross-feature journeys
- Test Page → Task → Calendar/Reminder → Focus session → Dashboard reflection where supported.
- Test Node → capability → tool view → source record → analytics.
- Test Habit/Workout/Measurement history across standalone and embedded views.
- Verify navigation, back/forward, refresh and re-login do not lose context or duplicate records.
- Verify all visible controls have loading, empty, success, validation and error states.

**Acceptance:** critical user journeys pass authenticated browser tests with Firestore persistence and cross-view consistency.

**Phase 2 exit gate:** all supported workflows have CRUD/archive behavior as applicable, domain validation, persistence after refresh/re-login, shared-record consistency, and targeted emulator/Playwright regression evidence.

---

## 6. Phase 3 — Product quality, settings and compatibility (queued; frozen until Phase 2 exit)

**Current estimate: 25% implementation scope (provisional; frozen until Phase 2 exit). Remaining effort will be reforecast after Phase 2 closes.**  
**Goal:** make implemented workflows reliable across devices, locales and failure conditions.

### P3-01 — Language and localization policy
**Verified slice on PR #91 / CI #474911:** the six non-English catalogue choices are explicitly identified as partial in their native labels and Settings copy; browser coverage verifies language persistence and RTL preference behavior. Full feature-copy translation, fallback/pluralization and comprehensive RTL layout remain open.
- Inventory selector options, locale normalization and actual translation catalogue coverage.
- Ensure the selector offers only languages with a truthful supported experience, or clearly labels partial translations.
- Complete translation coverage for all user-facing shared and feature strings for any language claimed as supported.
- Verify RTL layout for Arabic/Urdu, pluralization, dates, numerals and fallback behavior.
- Do not claim full localization while most application copy remains English.

**Acceptance:** language options match real coverage; language switching persists and updates the interface consistently; RTL is usable.

### P3-02 — Regional preferences and onboarding
- Verify first-login profile/onboarding completion and safe resume after interruption.
- Verify display name and greeting options, clock/date visibility and format.
- Verify language/region, timezone, date/time formats, Gregorian/Hijri primary/secondary settings and week start across Dashboard, Calendar, Timetables and reminders.
- Verify preference normalization for missing/legacy/invalid values and persistence after re-login.

**Acceptance:** onboarding and preferences persist; all relevant surfaces use the same normalized settings and timezone rules.

### P3-03 — Responsive UX
**Verified slice on PR #91 / CI #474911:** primary work surfaces were checked for horizontal overflow at 320px, 375px, 768px and 1280px. Detailed modal/popover, touch-target and device-specific layout review remains open.
- Test narrow mobile, larger mobile, tablet and desktop breakpoints.
- Verify sidebar/mobile navigation, bottom navigation, Page/Node builders, tool forms, Calendar grids, Dashboard layouts and modal/popover overflow.
- Verify touch targets, scrolling, focus behavior and no horizontal overflow on critical screens.
- Fix only reproducible layout defects; do not redesign working screens without evidence.

**Acceptance:** critical workflows remain operable at supported widths without clipped controls, lost actions or horizontal overflow.

### P3-04 — Accessibility
- Audit keyboard-only navigation, logical focus order, visible focus, dialogs, menus, popovers and forms.
- Verify semantic headings/landmarks, accessible names, status announcements and validation/error associations.
- Check contrast, target sizes and reduced-motion behavior.
- Use WCAG 2.2 AA as the review target where applicable; document justified exceptions.
- Test with at least one screen reader on a supported environment.

**Acceptance:** no critical keyboard or screen-reader blocker remains in core workflows; audit findings and exceptions are recorded.

### P3-05 — Reliability and user feedback
**Verified slices on PR #91 / CI #474911:** Node/Study and standalone-tool settings subscriptions now expose read errors; required-field validation blocks incomplete saves; browser tests cover recoverable authentication, Page save and capability-data states. **Additional implementation added 2026-12-06, verification pending:** Settings now reports and retries profile/config/Page/Node/custom-capability subscription failures, preserves unsaved drafts, clears prior-owner state on account switch and blocks dependent writes while source reads are unavailable. Full permission/offline/read/write/retry matrix and actionable lint-warning review remain open.
- Verify loading, empty, success, validation, permission-denied, offline/network, read failure, write failure and retry states.
- Ensure failed saves never appear successful and forms preserve user input after recoverable failures.
- Verify subscriptions clean up on navigation/auth changes and stale async responses do not overwrite newer state.
- Verify destructive actions require confirmation and explain consequences.
- Review existing lint warnings and fix actionable correctness issues; do not silence rules without rationale.

**Acceptance:** core workflows provide truthful feedback and recover safely from expected failure classes; no unhandled promise/page error in tested journeys.

### P3-06 — Performance and compatibility
**Measured baseline on CI #474911:** auth chunk 553.52 kB minified / 162.27 kB gzip, with a Vite >500 kB warning. Study progress currently reads one dated values document per active leaf Node when the Study surface loads. Query/read limits and route timing still need measurement; do not raise the chunk warning limit or optimize without evidence.
- Capture baseline build/chunk sizes, route loading, slow screens and representative Firestore query/read behavior.
- Optimize only measured bottlenecks; verify code splitting does not break auth/route loading.
- Inspect query limits, pagination, indexes and client-side filtering; propose index changes separately for review.
- Revalidate legacy routes, import paths and old data shapes against current requirements.
- Remove legacy code only after callers are absent, replacement behavior is verified and data retention/migration is approved.
- Keep `src/lib/data.js` compatibility API intact until callers/contracts are mapped; no broad extraction for aesthetics.

**Acceptance:** measured bottlenecks are improved without regression; compatibility paths are documented; no required legacy data or workflow is removed.

### P3-07 — User-facing backup and recovery guidance
- Document backup export versioning, v2 warning, v3 completeness, additive restore semantics, skip-existing behavior and limitations.
- Explain that restore does not overwrite existing documents and that the safe-account rehearsal is the evidence of recoverability.
- Verify Settings copy matches actual restore behavior.

**Acceptance:** recovery instructions accurately describe current behavior and do not imply destructive replacement or untested guarantees.

**Phase 3 exit gate:** no known critical/high usability, accessibility, data-loss, security-feedback or performance defect remains; supported languages and compatibility limits are explicit.

---

## 7. Phase 4 — Release candidate and production verification

**Current estimate: 0% complete. Remaining: 4–8 focused hours, excluding owner approval/waiting.**  
**Goal:** prove the exact candidate is safe, approved and actually deployed.

### P4-01 — Release candidate freeze and source verification
- Freeze intended release SHA and branch; inspect full diff against previous release.
- Confirm repository clean state, dependency lockfile consistency and supported Node/npm versions.
- Run `npm ci`, `npm run lint`, `npm test`, all standalone domain/emulator scripts, production build, Firestore rules tests and authenticated Playwright suite.
- Review all warnings/failures and record skipped checks with reasons.
- Verify no secrets, debug artifacts, temporary files or unintended generated files are included.

**Acceptance:** every required CI/release check passes on the exact candidate SHA; no unexplained failure or skipped critical check remains.

### P4-02 — Security, dependency and data-change review
- Review npm audit findings and dependency changes; distinguish exploitable runtime issues from development/transitive advisories.
- Review Firebase config/environment variable handling and public/private key expectations.
- Review Firestore rules/index changes, owner isolation, query authorization and data paths.
- Review any migration/export/restore changes, preconditions, idempotency, backup and rollback.
- Obtain explicit approval for any production data operation, rules change with security impact or irreversible migration.

**Acceptance:** security findings are triaged; data changes have recovery steps; no unapproved production-sensitive operation is scheduled.

### P4-03 — Production provenance baseline
- Determine exact deployed Firebase Hosting release/source SHA using available deployment metadata/logs; do not infer from Cloud Smoke.
- Independently inspect deployed Firestore rules and compare with repository rules at the candidate.
- Record Firebase project `focusos-7cd08`, Hosting target, deployed timestamp/source evidence and rules version.
- If provenance cannot be established safely, state the limitation and use a controlled deployment after approval to establish it.

**Acceptance:** Hosting source and deployed rules are independently known and match the approved release candidate, or the discrepancy is resolved under explicit approval.

### P4-04 — Owner approval and guarded deployment
- Present release SHA, checks, dependency/security findings, data/rules changes, rollback plan and residual risks.
- Obtain explicit owner approval before production deployment.
- Deploy Hosting from the approved SHA. Deploy Firestore rules separately only if required and explicitly approved.
- Never perform destructive production-data migration or restore as part of routine deploy.

**Acceptance:** deployment command/result, project, target, timestamp and exact source SHA are recorded; no unapproved production operation occurs.

### P4-05 — Post-deployment verification and sign-off
- Run Cloud Smoke against the deployed URL and confirm it tests the current release.
- Perform safe authenticated spot checks for login/logout, Dashboard, Pages, Calendar, tool launch, record persistence and backup UI without destructive actions.
- Verify deployed Firestore rules and owner isolation evidence remain aligned.
- Record defects, rollback decision, residual risks and release sign-off.

**Acceptance:** deployed app matches approved candidate; smoke and safe authenticated checks pass; rollback path and residual risks are documented; owner signs off.

**Phase 4 exit gate:** exact source and rules provenance, required checks, explicit approval, successful deployment, post-deployment smoke and documented rollback all exist.

---

## 8. Deferred scope — explicitly not part of completion

- Awwab assistant/voice/memory/autonomous planning layer.
- Multi-user collaboration and sharing.
- Arbitrary executable plugins or user-supplied code.
- Broad rewrite/extraction of mixed compatibility data APIs without a concrete need.
- Historical PR/issue archaeology unrelated to a reproduced current defect.
- Speculative integrations, new feature families and visual redesign without a validated requirement.

## 9. File and implementation discipline

The source audit identifies the current entry surfaces; these are candidate files, not permission to edit without a fresh read:

- Auth: `src/lib/auth.jsx`, route gate/App, profile setup, `firestore.rules`.
- Pages: `src/data/pages.js`, `src/application/pageLifecycle.js`, `src/domain/pageTree.js`, Pages/UserPage/Trash UI.
- Nodes: `src/data/nodes.js`, `src/domain/nodeTree.js`, `src/domain/progress.js`, `src/data/nodeValidation.js`.
- Tools/Tasks: registry, launcher, standalone runtime, Page capability runtime, `src/data/capabilityActivity.js`, activity validation and tool-specific views.
- Calendar/Reminders: Calendar page, reminder/date/Hijri domain helpers and data APIs.
- Timetables: timetable page, `src/lib/timetable.js`, timetable data API and tests.
- Focus/Habits/Fitness/Study: tool runtime, specialist legacy pages/data APIs, migration/import helpers.
- Dashboard: Dashboard page, Dashboard Builder and widget/data binding helpers.
- Settings/localization: Settings, `src/lib/preferences.js`, `src/lib/i18n.js`, shared components.
- Verification: `scripts/`, `.github/workflows/ci.yml`, `.github/workflows/production-smoke.yml`, Firestore rules and Playwright tests.

Before each work package: inspect current branch/head, read AGENTS/rules/CLAUDE and affected source docs, trace callers/tests, then define exact changed files. Do not treat this candidate list as a substitute for that inspection.

## 10. Completion rules

A task is **Implemented** when code is present, **Verified** only when its acceptance evidence passes, and **Deployed** only with deployment evidence. A phase closes only when every required acceptance item has evidence recorded in `CURRENT_VERIFICATION.md`.

Update the task register, phase checklist, current status, changelog and verification record in the same implementation batch. Do not mark planned work complete based on green unrelated CI.

