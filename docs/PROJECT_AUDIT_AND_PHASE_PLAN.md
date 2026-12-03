# FocusOS — Accelerated Completion Plan

**Plan version:** 2026-12-03  
**Baseline:** `main` at `7e78ccc441fdb396e6306a86cca796805c9f82d4`  
**Status:** Phase 0 source audit completed; Phase 1 data-protection slice selected.

Evidence-backed inventory: [Phase 0 Source Audit](PHASE0_SOURCE_AUDIT.md).

## Objective

Complete the existing FocusOS product as a coherent, reliable personal operating system with the fewest necessary implementation cycles. Preserve React + Vite + Firebase, working features, existing user data, and the Pages + Nodes + Tools architecture.

The former 23-package / 128-point portfolio mixed product work, architecture, governance, cleanup, and release tasks. It is retired as an execution schedule. Package IDs remain traceability references, not mandatory separate work packages. Do not calculate overall product completion from those relative points.

No fixed calendar estimate is committed before Phase 0. Reforecast after inspecting the actual source and measuring delivery velocity.

## Execution rules

1. Audit current code and evidence before deciding a feature is missing.
2. Build vertical slices from UI through domain/data persistence and back.
3. Reuse working features; no architecture for its own sake.
4. Standalone tools and Page views must share records and stable IDs.
5. Preserve user data, history, ownership, and associations.
6. Migrations must be explicit, reversible, validated, and approved where production data is affected.
7. Add tests with each behavior change; run full verification at phase gates.
8. ChatGPT owns engineering and GitHub integration. Claude provides documentation, suggestions, and independent review. Perplexity researches only when external evidence materially improves a decision. Antigravity is not used.
9. Keep implementation, automated verification, deployment provenance, and production approval distinct.

## Phase 0 — Current-state audit and scope lock

**Goal:** Establish what is actually complete on current `main`; identify only real blockers.

**Work**
- Confirm current branch/head, recent merges, CI evidence, and repository rules.
- Trace routes, navigation, visible controls, feature screens, tests, and data-access callers.
- Inventory Auth/Profile, Pages, Nodes, Tools, Tasks, Focus, Habits, Goals/Analytics, Workouts/Measurements, Study/Work, Calendar/Reminders, Timetables, Dashboard, and Settings.
- Map Firestore collections, owners, reads/writes, associations, rules, exports, and migrations.
- Revalidate historical findings F-05–F-14 against current source. They are leads, not confirmed current defects.
- Reconcile product/document conflicts against current code and accepted decisions; record unresolved owner decisions rather than guessing.
- Compare stale PRs/issues against current main; never merge historical branches wholesale.
- Classify remaining work as Must-fix, Required workflow, Quality gate, or Deferred.

**Exit:** Evidence-backed feature/data matrix; every requirement has a truthful status; obsolete/duplicate tasks are removed from the active sequence; first implementation slice selected by user impact, dependency, and risk.

**Status:** Completed for the current-source inventory on 2026-12-03. Authenticated manual UX, safe-account backup rehearsal, and deployed-source provenance remain later verification gates. See [Phase 0 Source Audit](PHASE0_SOURCE_AUDIT.md).

## Phase 1 — Secure foundation and core data workflows

**First implementation slice:** complete backup export and make legacy migration retries idempotent. These P0 data-protection defects must be fixed before further migration/legacy retirement.

**Goal:** Make identity, ownership, Page/Node organization, and shared data operations dependable.

**Work**
- Verify sign-in/out, protected routes, profile setup, session restoration, errors, and re-login.
- Verify owner-scoped Firestore access and security rules.
- Verify Page create/edit/nesting/navigation/move/archive/trash/restore/expiry/permanent deletion.
- Verify Node create/edit/nesting/reparent/path repair/fields/values/history.
- Preserve separate Page and Node hierarchies.
- Map data API ownership and verify stable record identity across views.
- Verify export/backup readiness before migrations or legacy retirement.

**Exit:** Identity persists across sessions; owner isolation is tested; Page/Node operations preserve unrelated data and history; multiple views do not duplicate records; migration recovery is documented.

**Existing evidence:** PR #49 is merged in main commit `909080056b4290285e3b5fb9293dcea55618f532`. Its final PR head passed CI run #516, including Page lifecycle emulator, Node path repair emulator, Firestore rules, and Playwright E2E. This closes the documented F-04 emulator gate on that tested PR head. It does not prove deployed Hosting or rules provenance.

## Phase 2 — Complete product workflows

**Goal:** Complete the user-visible product as integrated, persistent workflows. Reuse existing implementations where they meet requirements.

### Slice A — Pages, Nodes, Tools, Tasks
- Verify Page Builder/runtime and Node management.
- Verify tool launcher, standalone use, Page placements, multiple views, and shared records.
- Complete Tasks CRUD, status/priority/due dates, filters, sorting/grouping, associations, and history.
- Verify per-view settings do not mutate records or leak into other views.

### Slice B — Calendar and planning
- Complete Calendar events, reminders, recurrence, selected-day details, and navigation.
- Complete Timetable CRUD, validation, active schedule, and completion history.
- Verify timezone, date boundaries, first-day-of-week, Gregorian/Hijri, and recurrence behavior.

### Slice C — Tracking and specialist tools
- Complete Focus/Pomodoro sessions and task/Node associations.
- Complete Habits cadence, reminders, logs, streaks, and history.
- Complete Workouts, Measurements, and weight history.
- Complete Goals/Analytics using source records without duplicate totals.
- Verify Study/Work hierarchy and preserve legacy records.

### Slice D — Dashboard and cross-feature integration
- Verify widgets, configuration, layout persistence, and source-data correctness.
- Verify cross-feature links/history without duplicate records.
- Ensure every visible control works and has loading, empty, success, validation, and error states.

**Exit:** Each supported workflow passes create/read/update/delete or archive where applicable, refresh/re-login persistence, and targeted automated/browser regression checks.

## Phase 3 — Product quality, settings, and compatibility

**Goal:** Make completed workflows usable and robust across real environments.

**Work**
- Align language choices with actual translation coverage.
- Verify locale, timezone, date/time, calendar, Hijri, and week-start behavior.
- Verify narrow mobile, tablet, and desktop layouts.
- Verify keyboard access, visible focus, labels, contrast, touch targets, and reduced motion.
- Standardize offline, permission-denied, validation, and save-failure handling.
- Measure bundle/routes/Firestore queries before optimizing.
- Verify export/backup and recovery instructions.
- Revalidate legacy routes/migrations; retire only after replacement and data preservation are verified.
- Fix only historical findings reproduced on current source.

**Exit:** No known critical/high UX, data, accessibility, or performance defect remains; limitations and legacy decisions are explicit.

## Phase 4 — Release candidate and production verification

**Goal:** Prove the exact release candidate is safe to deploy.

**Work**
- Run clean install, lint, all tests/domain scripts, production build, Firestore rules, emulator integration, and authenticated Playwright E2E.
- Review diff, dependencies/security findings, environment handling, rules/index changes, and migration/rollback plans.
- Record exact release SHA and CI run IDs.
- Independently establish deployed Hosting SHA and deployed Firestore rules.
- Obtain explicit owner approval before deployment or production-data operations.
- Deploy guarded Hosting build; deploy rules separately only if changed and approved.
- Run production smoke and safe authenticated spot checks; record actual results.

**Exit:** Required checks pass; owner isolation and critical workflows pass; deployed source/rules match the approved release candidate; smoke and authenticated checks pass; rollback and residual risks are documented.

Awwab remains out of scope until FocusOS has stable, permission-checked domain APIs and has passed release sign-off.

## Mapping the old work packages

| Existing item | New phase | Treatment |
|---|---:|---|
| GOV-01 | 0 / Deferred | Triage stale PRs/issues only where relevant |
| ARC-01, TEST-01 | Complete per prior evidence | Recheck only if Phase 0 finds regression |
| DATA-01, AUTH-01, PAGE-01, NODE-01, CAP-01 | 1 | One foundation/data-contract workstream |
| TOOL-01, TOOL-02 | 2A | Tool runtime and Tasks |
| CAL-01, CAL-02 | 2B | Calendar, Reminders, Timetables |
| TOOL-03–TOOL-07 | 2C | Focus, Habits, Goals, Fitness, Study/Work |
| DASH-01 | 2D | Dashboard and integration |
| SET-01, QUA-01 | 3 | Settings, accessibility, responsive UX, states |
| PERF-01 | 3 | Measure first; optimize demonstrated bottlenecks |
| MIG-01 | 3 | Only necessary, reversible compatibility work |
| REL-01 | 4 | Release and production verification |

A task already meeting its acceptance criteria is closed with evidence, not reimplemented. Obsolete or low-value work is deferred with a reason.

## Working cadence

Work one dependency-ready vertical slice at a time. Keep changes focused, add tests and documentation in the same work package, run targeted checks continuously and full checks at phase gates. Ask the owner only for material product, security, cost, production-data, or irreversible decisions.

A phase is complete only when its exit gate is met and evidence is recorded in `../CURRENT_VERIFICATION.md`. Code existing, a document saying it exists, or unrelated green CI is not sufficient.
