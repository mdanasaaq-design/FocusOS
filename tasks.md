# FocusOS — Execution Backlog

**Reconciled:** 2026-12-04  
**Baseline:** main at 283fb2f68dbc4472d81357a3939917da2f1d4c7b  
**Authority:** [Accelerated Completion Plan](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Acceptance checklist:** [Phase Execution Checklist](docs/PHASE_EXECUTION_CHECKLIST.md)

This file is the ordered task register. Product requirements remain in `prd.md`, architecture/data contracts in `architecture.md`, UI contracts in `design.md`, and observed verification in `CURRENT_VERIFICATION.md`.

**Status discipline:** `[x]` means implemented and verified to the stated scope; `[ ]` means open. Do not check an item based on code presence or unrelated green CI. Phase percentages are scope estimates, not checkbox ratios.

## Phase estimates

| Phase | Estimate complete | Status | Remaining effort |
|---|---:|---|---:|
| 0 — Audit/scope lock | 100% | Complete | 0 h |
| 1 — Secure foundation/data integrity | 100% | Complete | 0 h |
| 2 — Integrated workflows | 40% | Active; Phase 2A/2B/2C vertical slices underway | 16–28 h |
| 3 — Quality/compatibility | 10% | Active; localization, regional, responsive and accessibility checks underway | 8–14 h |
| 4 — Release verification | 0% | Blocked by prior gates/approval | 4–8 h |

## Immediate security triage

- [ ] **SEC-01 npm dependency audit:** inspect the full `npm audit` advisory output and safely remediate the reported 11 vulnerabilities (2 moderate, 8 high, 1 critical). The Windows `npm ci` output reported counts only; affected packages, advisory IDs and compatible fixed versions are not yet known. Do not run `npm audit fix --force` or approve install scripts without reviewing the exact changes.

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


## Phase 2 — Integrated workflows (40%)

### 2A — Pages, Nodes, Tools and Tasks

- [ ] P2A-01 Page Builder/runtime (**4/5 previously verified; closeout E2E added**): empty Page, configuration, fields/capabilities/placements, visibility, navigation and persistence. PR #87 CI #726 passed; PR #88 adds a permission-denied save regression that must pass before closing the final state gate.
- [ ] P2A-02 Node management: recursive hierarchy, fields, capability binding/configuration, values/history and presentation separation. PR #88 improves Node detail identity/loading/error states and adds authenticated Node navigation coverage; full Node CRUD/capability acceptance remains open.
- [ ] P2A-03 Tool Registry/launcher: stable keys, discovery, standalone runtime, Page placements, multiple views, global defaults and isolated per-view overrides.
- [ ] P2A-04 Tasks: CRUD/status/priority/due date/archive, filters/search/sort/group/layout, associations, history, errors and persistence.
- **PR #70 implementation:** Task complete/reopen transitions are serialized, completion failures are surfaced, and authenticated E2E covers complete/reopen persistence across reloads. CI #47313103294 passed; broader P2A-04 acceptance remains open until merged and the remaining lifecycle cases are covered.
- [ ] P2A-05 Integrated Page/Node/Task journey proving stable shared record IDs, independent hierarchies and no configuration leakage.

**Storage constraint:** current Tasks registry runtime uses generic `activity`; legacy `tasks` remains a compatibility/backup input. Do not introduce a second active store without an approved architecture decision.

### 2B — Calendar, Reminders and Timetables

- [ ] P2B-01 Event/reminder CRUD, selected-day details, navigation, visibility filters, associations and persistence. PR #88 adds Calendar Page filtering, subscription/write error feedback, and recurring event create/edit/delete persistence coverage; remaining reminder association and error cases are open.
- [ ] P2B-02 Recurrence (daily/weekly/monthly/yearly), month/leap-year boundaries, timezone, DST, locale, week start and Gregorian/Hijri behavior.
- [ ] P2B-03 Timetable CRUD, strict time validation, conflict rules, single-active behavior, completion history, malformed data and read/write errors.

### 2C — Focus, Habits, Goals/Analytics, Fitness and Study/Work

- [ ] P2C-01 Focus/Pomodoro transitions, exactly-once session history, associations and legacy preservation. PR #88 removes side effects from React state updaters, uses stable idempotent activity IDs, adds retry for failed saves and tests timer completion/persistence; E2E acceptance is pending.
- [ ] P2C-02 Habit definitions, cadence, reminders, logs, missed days, streaks, history and shared views. PR #88 adds edit/archive, preserved check-in history, cadence-aware daily/weekly/monthly rules and unit tests; authenticated E2E is pending.
- [ ] P2C-03 Goals and source-derived Analytics with no duplicate/stale totals. PR #88 adds goal edit/status/archive, validated progress entries and preserved history; E2E acceptance is pending.
- [ ] P2C-04 Workouts, Measurements, units, date handling, history and legacy preservation. PR #88 adds dated create/edit/archive flows, unit-aware workout volume and optional Node/Goal links; E2E acceptance is pending.
- [ ] P2C-05 Arbitrary-depth Study/Work Nodes; explicit idempotent legacy import preserving IDs/history/sources.

### 2D — Dashboard and cross-feature integration

- [ ] P2D-01 Dashboard layouts/widgets, supported editing actions, viewer/editor separation and persistence. PR #88 adds create/delete layout, widget duplicate/remove/configure/collapse controls and accessible labels; authenticated layout persistence E2E is pending.
- [ ] P2D-02 Widget source mapping and derived metric integrity; no source record mutation. PR #88 updates Dashboard summaries/analytics to include owner-scoped Page activity for Focus, Habits and Workouts alongside legacy records, without writing duplicate specialist records; integration E2E remains open.
- [ ] P2D-03 Cross-feature journeys and authenticated browser regression across refresh/re-login.

**Phase 2 exit:** every supported workflow passes CRUD/archive, persistence, associations, shared-record and targeted browser/emulator checks.

## Phase 3 — Quality and compatibility (10%)

- [ ] P3-01 Language selector accurately reflects translation coverage; verify RTL/fallback/persistence. PR #88 limits options to six translated languages and adds preference/RTL E2E coverage; CI pending.
- [ ] P3-02 Onboarding and regional preferences consistent across all relevant surfaces.
- [ ] P3-03 Responsive verification at narrow mobile, large mobile, tablet and desktop. PR #88 adds a 375px core-surface overflow regression; broader breakpoints remain.
- [ ] P3-04 Keyboard, focus, semantic labels, screen reader, contrast, touch targets and reduced motion (WCAG 2.2 AA review target). PR #88 adds keyboard-visible focus and reduced-motion checks; full manual/automated accessibility review remains.
- [ ] P3-05 Loading/empty/success/validation/permission/offline/read/write/retry states; actionable lint-warning review. PR #88 expands recoverable error handling in Calendar, Nodes, Habits, Goals, Workouts and Measurements and removes several lint warnings; full error matrix remains.
- [ ] P3-06 Measure performance/query behavior; optimize only demonstrated bottlenecks; preserve legacy compatibility.
- [ ] P3-07 Backup/restore help copy accurately explains v2/v3 and additive restore. PR #88 clarifies v3 completeness, legacy v2 inventory warnings, additive/no-overwrite semantics and safe retry; UI copy assertion added.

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
