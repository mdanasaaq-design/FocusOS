# FocusOS — Execution Backlog

**Reconciled:** 2026-12-06  
**Baseline:** main at 1aa2fbf98318c362febf6a767aa2597ab32ab436  
**Authority:** [Accelerated Completion Plan](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Acceptance checklist:** [Phase Execution Checklist](docs/PHASE_EXECUTION_CHECKLIST.md)

This file is the ordered task register. Product requirements remain in `prd.md`, architecture/data contracts in `architecture.md`, UI contracts in `design.md`, and observed verification in `CURRENT_VERIFICATION.md`.

**Status discipline:** `[x]` means implemented and verified to the stated scope; `[ ]` means open. Do not check an item based on code presence or unrelated green CI. Phase percentages are scope estimates, not checkbox ratios.

## Phase estimates

| Phase | Estimate complete | Status | Remaining effort |
|---|---:|---|---:|
| 0 — Audit/scope lock | 100% | Complete | 0 h |
| 1 — Secure foundation/data integrity | 100% | Complete | 0 h |
| 2 — Integrated workflows | 48% (provisional) | **Only active phase**; CI #1237 passed verify, all emulator steps and Phase 2 Playwright 46/46 on code SHA `ad7e131`; P2A–P2D acceptance gates remain open | Reforecast package by package |
| 3 — Quality/compatibility | 25% (provisional) | **Frozen / queued**; prior partial work remains in the branch; no further Phase 3 implementation until Phase 2 exit | Reforecast after Phase 2 closes |
| 4 — Release verification | 0% | Blocked by prior gates/approval | 4–8 h |

## Immediate security triage

- [ ] **SEC-01 npm dependency audit:** current CI audit preview reports **4 high vulnerabilities**, all in production dependencies: `firebase@12.18.0` resolves `@firebase/firestore@4.17.1`, which pins `@grpc/grpc-js@~1.9.0` (locked `1.9.16`). The reported gRPC advisories affect versions through `1.13.5`; npm's suggested `firebase@9.14.0` remediation is a semver-major downgrade and is not acceptable without compatibility review. Investigate a supported Firebase SDK upgrade or a narrowly scoped, tested override; do not use `npm audit fix --force`. No dependency change has been applied.

## Phase 0 — Audit and scope lock

- [x] P0-01 Confirm current source baseline, repository rules and recent merged CI evidence.
- [x] P0-02 Inventory product surfaces, routes, principal data APIs and Firestore data families.
- [x] P0-03 Reconcile Page/Node/capability and Page navigation decisions.
- [x] P0-04 Map remaining work to dependency-ordered phases and acceptance gates.
- [x] P0-05 Expand all remaining phases into task-level scenarios, source areas and acceptance criteria.
- [ ] P0-D01 Historical PR/issue archaeology and old FOS-ID disposition — deferred unless an active task depends on it.

## Phase 1 — Secure foundation and data integrity (100%, complete)

### P1-01 Disposable-account backup/restore rehearsal
- [x] Seed every current/compatibility export manifest family, profile/config documents and nested Node values/activity.
- [x] Verify v3 export completeness, manifest IDs, configuration and nested Node data.
- [x] Verify legacy v2 preview and incomplete-inventory warning.
- [x] Restore into a clean disposable Auth account and verify every family, singleton document and Page association.
- [x] Restore into a second account with a same-ID existing Page; prove additive no-overwrite behavior.
- [x] Repeat restore; prove idempotency and no duplicate records.
- [x] Exercise partial transaction failure/retry and verify convergence without duplicate writes.
- [x] Record evidence; no production data used.

**Evidence:** PR #67 / CI #644 and PR #78 / CI #667. The emulator rehearsal verifies all 21 manifest collections, three singleton documents, two nested Node records, Page associations, clean restore counts, existing-record preservation and repeat-restore skip counts. The standard fake-Firestore test injects partial failure and verifies retry. Settings UI legacy-warning visibility before restore is covered by PR #83 / CI #680 (passed).

### P1-02 Authentication and owner isolation
- [x] Authenticated sign-in/out, protected routes, profile setup, refresh/session restoration and re-login.
- [x] Invalid-credential and network-failure UI states.
- [x] Emulator rules: unauthenticated reads/writes denied.
- [x] Cross-owner get/list/create/update/delete denied; owner CRUD/list remains allowed.
- [x] Cross-owner Page/Node parent references rejected by the data layer.

**Evidence:** PR #72 / CI #656 and PR #76 / CI #665; cross-owner Page/Node parent checks also run in PR #77 / CI #666.

### P1-03 Page lifecycle
- [x] Create/edit/nest/reorder/reparent Pages and reject invalid parents/cycles.
- [x] Verify opt-in navigation/Dashboard defaults and preservation of existing settings.
- [x] Archive/trash/restore/expiry/permanent deletion and 30-day retention.
- [x] Malformed/missing timestamps fail safe.
- [x] Page moves preserve Node hierarchy and record associations.
- [x] Page deletion detaches only deleted IDs; preserves records/history/surviving associations.
- [x] Partial detach failure and retry preserve unrelated data.

**Evidence:** PR #49 / CI #516; Page lifecycle emulator and browser regression also passed in PR #67 / CI #644 and PR #72 / CI #656.

### P1-04 Node lifecycle
- [x] Create/edit/order/archive/restore and authenticated persistence.
- [x] Validate names, module keys, tracking, parent ownership/existence and cycles.
- [x] Verify parentId/path invariant and descendant updates.
- [x] Emulator partial chunk failure/readback/retry.
- [x] Preserve custom fields, capability configuration, values and activity/history.

**Evidence:** PR #77 / CI #666. The emulator test covers a 451-record partial-chunk failure/retry, authenticated Node CRUD, invalid-name rejection, archive/restore, recursive reparenting, path reconstruction, nested-data preservation and cross-owner parent rejection.

### P1-05 Shared-record and hierarchy separation
- [x] Page and Node hierarchies independently mutable.
- [x] Page association defaults and general/unassociated records.
- [x] One stable record shared by standalone and multiple Page views.
- [x] Record edits propagate; per-view configuration remains isolated.
- [x] Page move/delete does not orphan or duplicate records.

**Evidence:** PR #81 adds an authenticated Firestore Emulator contract for one stable Task record across two Page views and standalone, edit propagation, unassociated records, isolated placement configuration and independent Page/Node trees; PR #81 / main CI #679 passed. Existing browser scenarios passed in PR #67 / CI #644 and PR #72 / CI #656.

**Phase 1 exit:** all P1-01–P1-05 acceptance checks have automated evidence. No production account, production data, production rules or deployment was used for Phase 1 verification.


## Phase 2 — Integrated workflows (48%)

> **Execution order (owner direction, 2026-12-06):** Phase 2 is the sole active phase. Complete 2A, then 2B, then 2C, then 2D and verify the Phase 2 exit gate. Phase 3 implementation is frozen until then. Existing Phase 3 changes already present in PR #91 are historical partial work, not permission to develop both phases in parallel.


### 2A — Pages, Nodes, Tools and Tasks

- [ ] P2A-01 Page Builder/runtime (**merged in PR #87 — 4/5 acceptance bullets verified**): empty Page, configuration, fields/capabilities/placements, visibility, navigation, persistence and UI states. PR #87 CI #726 passed (verify, emulator and 24 Playwright tests). Remaining: explicit save-error and permission-state verification.
  - 2026-12-06: Page archive/restore was hardened to operate on the full non-trashed subtree, with root-only Archived Pages entries; the authenticated browser regression now restores the root and verifies child hierarchy. Awaiting CI browser verification.
- [ ] P2A-02 Node management: recursive hierarchy, fields, capability binding/configuration, values/history and presentation separation. Verified slices: custom schema/tracking editing; strict schema and required-value validation; built-in/custom capability assignment and Tasks configuration; independent Node presentation; dated leaf progress and derived child aggregation; activity/history; archive/restore after reload; Study reparent after snapshot-confirmed update (CI #475374 passed 46/46); 2026-12-06 corrected Study parent choices to allow ancestor destinations and exclude descendants, with nested ancestor-move browser coverage added (verification pending). A new guard now prevents archiving a Node with active descendants; the browser test verifies the error and archive discoverability after archiving descendants first. CI pending. Node Detail now also exposes an explicit same-module parent selector/Move action with descendant exclusion; browser persistence coverage added (2026-12-06, verification pending). Remaining: remaining malformed legacy config shapes, subtree restore semantics and complete mutation error/retry coverage. Capability-key arrays now drop malformed non-string/blank entries and deduplicate safely while preserving unknown string keys (2026-12-06; verification pending). Node custom-capability data now has a read retry action. Study and Node Detail now expose listener read-error Retry actions (2026-12-06; verification pending); mutation write/permission retry coverage remains.
- [ ] P2A-03 Tool Registry/launcher: stable keys, discovery, standalone runtime, Page placements, multiple views, global defaults and isolated per-view overrides. **Implemented 2026-12-06, verification pending:** Page placements now support duplicate with fresh IDs and move up/down ordering; browser regression added.
- [ ] P2A-04 Tasks: CRUD/status/priority/due date/archive, filters/search/sort/group/layout, associations, history, errors and persistence. **Implemented 2026-12-06, verification pending:** new Task creates retain an attempt ID across unchanged-form retries and use transaction create-if-missing, preventing duplicates after ambiguous writes; distinct submissions remain separate. **Implemented 2026-12-06, verification pending:** recurring next-occurrence IDs are deterministic by source Task/date and a transaction creates the occurrence only if absent, preventing duplicate retries and preserving user edits; pure and browser regression coverage added.
- **PR #70 is merged:** Task completion/reopen reliability and persistence coverage passed CI #47313103294; broader P2A-04 acceptance remains open.
- [ ] P2A-05 Integrated Page/Node/Task journey proving stable shared record IDs, independent hierarchies and no configuration leakage.

**Storage constraint:** current Tasks registry runtime uses generic `activity`; legacy `tasks` remains a compatibility/backup input. Do not introduce a second active store without an approved architecture decision.

### 2B — Calendar, Reminders and Timetables

- [ ] P2B-01 Event/reminder CRUD, selected-day details, navigation, visibility filters, associations and persistence. CI #474911 verifies standalone and Page+Node-associated event create/edit/delete with both associations persisting independently; explicit read/write error states remain. **Implemented 2026-12-06, verification pending:** Calendar and Timetables now show dedicated subscription read errors with Retry actions that re-establish listeners. New Calendar event creation also retains a reminder ID across unchanged-form retries and uses a transaction create-if-missing to prevent duplicate events. **Implemented 2026-12-06, verification pending:** independent Page and Node filters now constrain Calendar events and open Task deadlines; pure and browser coverage added.
- [ ] P2B-02 Recurrence (daily/weekly/monthly/yearly), month/leap-year boundaries, timezone, DST, locale, week start and Gregorian/Hijri behavior. Additional guard now rejects missing reminders and malformed anchor/reference dates without throwing; core regression assertions added. CI verification pending; full recurrence/UI matrix remains open. Task recurrence now also uses deterministic create-once occurrence IDs to prevent duplicate next Tasks after retries (2026-12-06; verification pending).
- [ ] P2B-03 Timetable CRUD, strict time validation, conflict rules, single-active behavior, completion history, malformed data and read/write errors. Browser coverage already exercises create/edit, conflicts, activation switching and completion persistence; deletion now has cancel/confirm coverage and verifies active-panel cleanup. Timetable normalization/tests also fail safely on malformed collection shapes and null rows; missing/duplicate entry IDs now become unique invalid repair placeholders, cannot receive check-ins and are assigned fresh stable IDs only on explicit save when time/conflict validation passes. New timetable saves now retain a preallocated document ID and repaired entry IDs across unchanged-form retries using transaction create-if-missing (2026-12-06; verification pending). CI pending; read/write failure coverage remains.

### 2C — Focus, Habits, Goals/Analytics, Fitness and Study/Work

**PR #91 integration state:** Goals CRUD/progress/status/archive, Workout/Measurement dated CRUD with Node/Goal associations, Dashboard layout/widget editing, Calendar/regional-quality slices and retry-safe Study/Work-to-Node import are integrated. Dashboard metrics suppress legacy rows already represented by additive imports; a domain regression test covers the contract. CI #47414028362 passed `verify` and all emulator regressions; Playwright reported 37 passed / 2 failed due to a Dashboard save-wait race in the test and ambiguous Study text locators. Both assertions are corrected on the PR branch; keep all acceptance items unchecked until the complete rerun passes. Phase estimate at this package checkpoint: 48%.

- [ ] P2C-01 Focus/Pomodoro transitions, exactly-once session history, associations and legacy preservation. **Partial — implementation and completion/reload E2E verified on PR #89:** pure countdown updaters, guarded completion effects, stable session IDs and idempotent Firestore writes. CI #818 passed standalone and Page Focus completion with one persisted session after reload. CI #475374 passed 46/46 browser tests, including Focus Task/Node association. A new emulator scenario repeats a Focus session write with the same stable ID and checks one durable document, original `createdAt` and associations; verified by CI #47538792879 (verify, emulator and Playwright 46/46 passed). This simulates an ambiguous response at the data layer but does not yet inject a transport failure at the SDK boundary. Remaining: true network-failure injection and legacy pomodoroSessions preservation.
- [x] P2C-02 Habit definitions, cadence, reminders, logs, missed days, streaks, history and shared views. **Verified CI #836:** definition add/edit/archive/restore; daily/weekly/monthly periods and targets; saved week-start and timezone-safe streak/history; deterministic per-day check-ins; optional reminder configuration; standalone/Page shared records; explicit additive legacy import with partial failure/retry and cross-Page association reuse. Original `meta/habitList` and `habitLogs` remain intact. Reminder delivery itself remains part of P2B Reminders.
- [ ] P2C-03 Goals and source-derived Analytics with no duplicate/stale totals. **Implemented 2026-12-06, verification pending:** Goal progress writes now retain a unique attempt ID across retries and use a Firestore create-if-missing transaction, preventing ambiguous-response retries from double-counting while allowing separate intentional same-value logs; pure ID contract and browser repeated-log coverage added.
- [ ] P2C-04 Workouts, Measurements, units, date handling, history and legacy preservation. **Implemented 2026-12-06, verification pending:** new Workout and Measurement creates retain a unique attempt ID across unchanged-form retries and use transaction create-if-missing; separate intentional submissions create distinct records. Measurement deltas now compare only with the nearest strictly earlier record using the same unit. Pure ID/delta assertions and repeated-workout/measurement-history browser coverage added.
- [ ] P2C-05 Arbitrary-depth Study/Work Nodes; explicit idempotent legacy import preserving IDs/history/sources.

### 2D — Dashboard and cross-feature integration

- [ ] P2D-01 Dashboard layouts/widgets, supported editing actions, viewer/editor separation and persistence.
- [ ] P2D-02 Widget source mapping and derived metric integrity; no source record mutation.
- [ ] P2D-03 Cross-feature journeys and authenticated browser regression across refresh/re-login.

**Phase 2 exit:** every supported workflow passes CRUD/archive, persistence, associations, shared-record and targeted browser/emulator checks.

## Phase 3 — Quality and compatibility (25%, frozen until Phase 2 exit)

- [ ] P3-01 Language selector accurately reflects translation coverage; verify RTL/fallback/persistence. **Additional pure assertions added 2026-12-06, verification pending:** non-English options must disclose partial coverage; missing keys return the key and unsupported languages fall back to English.
- [ ] P3-02 Onboarding and regional preferences consistent across all relevant surfaces.
- [ ] P3-03 Responsive verification at narrow mobile, large mobile, tablet and desktop.
- [ ] P3-04 Keyboard, focus, semantic labels, screen reader, contrast, touch targets and reduced motion (WCAG 2.2 AA review target). **Implemented 2026-12-06, verification pending:** Calendar event dialog now handles initial focus, Tab/Shift+Tab trapping, Escape dismissal and focus restoration; browser regression added.
- [ ] P3-05 Loading/empty/success/validation/permission/offline/read/write/retry states; actionable lint-warning review. **Implemented 2026-12-06, verification pending:** Calendar, Timetables, Study, Node Detail and Page Capability Runtime now surface selected Firestore subscription read failures with Retry actions; write/permission/offline matrix remains open; Tool Launcher retries global settings reads without discarding local edits. Settings now reports independent profile/config/Page/Node/capability subscription errors, retries all listeners, preserves drafts, clears prior-owner data on account switch and blocks writes when required source reads failed (2026-12-06; verification pending). Focus, Goals, Workout and Measurement association listeners now have source-specific retry actions; Page-scoped Activity waits for both association queries before publishing complete results.
- [ ] P3-06 Measure performance/query behavior; optimize only demonstrated bottlenecks; preserve legacy compatibility.
- [ ] P3-07 Backup/restore help copy accurately explains v2/v3 and additive restore.

**Phase 3 exit:** no known critical/high usability, accessibility, data-loss, reliability or performance defect remains.

## Phase 4 — Release candidate and production verification (0%)

- [ ] P4-01 Freeze exact release SHA; clean install, lint, tests, standalone domain scripts, build, emulator and authenticated E2E.
- [ ] P4-02 Dependency/security/environment/rules/data-migration/rollback review.
- [ ] P4-03 Independently verify deployed Hosting SHA and deployed Firestore rules.
- [ ] P4-04 Obtain explicit owner approval; guarded Hosting deployment; rules deployment separately only if approved.
- [ ] P4-05 Post-deployment Cloud Smoke, safe authenticated spot checks, rollback readiness and sign-off.

## Deferred / not part of this completion

- Awwab assistant layer, voice, memory and autonomous planning.
- Multi-user collaboration and sharing.
- Arbitrary executable plugins.
- Speculative integrations and feature families.
- Broad `src/lib/data.js` extraction without a concrete need/caller map.
- Historical PR/issue archaeology unrelated to a reproduced current defect.

## Implementation protocol

Before each work package, inspect the current branch/head, AGENTS.md, rules.md, CLAUDE.md, source-of-truth docs, affected callers and tests. Define exact files only after inspection. Implement a vertical slice, add regression tests, review the diff, run relevant checks, update affected docs, then commit/push through a focused PR. Never perform production data operations or deployment without explicit approval.


## 2026-12-06 implementation update

- [ ] **P2A-02 Node lifecycle — restore ordering hardening (Implemented; local verification pending):** restoring a child beneath an archived ancestor is blocked using the authoritative parentId chain; missing ancestors and cycles fail closed. Added pure regression cases. Restore archived hierarchies parent-first. Existing Node values/activity are preserved.
- [ ] **E2E archive regression corrections (Implemented; local verification pending):** corrected the Page child fixture reference and Study archived-row Restore locators. Do not mark the archive package verified until the consolidated local test session passes.


## 2026-12-06 — Consolidated Phase 2/3 progress note

- **Page lifecycle:** archive/restore now preserves independent descendant archive state and pre-existing Trash state. New authenticated browser scenarios cover root-only archive listing, restoring independent descendants and preserving archive state through Trash restore.
- **Shared views and history:** Task view tests assert the same persisted Activity record ID across views; Goal history preserves two intentional same-value logs; Workout edit persistence waits for the save acknowledgement before reload.
- **Reliability:** Page Runtime, Page Builder, Settings Hub and the profile gate now surface read failures with retry actions. Page/Settings state is cleared on UID changes; retrying the same user's read preserves unsaved drafts.
- **Accessibility:** accessible names were added to primary form controls and an expanded browser audit now covers core and legacy routes. Its current CI run is still pending.
- **Build regression correction:** the custom Firebase internal-package chunk split was removed after CI #1226 exposed a runtime initialization crash (`TypeError: ie is not a constructor`). The earlier ~647 KB to ~77 KB App-chunk measurement is no longer the current build baseline; remeasure after the default-chunking build passes CI #1229.
- **Phase 2 estimate: 48% (provisional); Phase 3 estimate: 25% (provisional, frozen).** Estimates include earlier implementation work but do not imply every package is accepted or release-ready. Phase 2 must pass its exit gate before Phase 3 work resumes.
