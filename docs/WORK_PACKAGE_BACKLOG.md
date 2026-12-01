# FocusOS — Source-Backed Work-Package Backlog

**Baseline:** source tree at branch refactor/source-architecture-foundation, commit 5d1bbda081586aca857864df11210346aa6ffe74 (2026-12-01 planning audit). This is a package-level execution map, not authorization to move every listed file at once. Reconfirm current source and callers before each package.

**Authority:** portfolio dependencies and worker rules are in [MASTER_COMPLETION_PLAN.md](MASTER_COMPLETION_PLAN.md); implementation status is in [tasks.md](tasks.md); observed evidence is in [CURRENT_VERIFICATION.md](CURRENT_VERIFICATION.md). The exhaustive user-facing behavior inventory is [FOCUSOS_SITE_MAP.md](FOCUSOS_SITE_MAP.md), and current surface status is [features.md](features.md).

## 1. Source-backed architectural observations

The current source tree contains 71 JS/JSX source files. The first application-shell move exists under src/app, but most feature code remains in the legacy global src/pages, src/components, src/data and src/lib layout. The target src/features structure is not yet populated.

Important shared integration hotspots:

| Hotspot | Observed responsibility | Delivery treatment |
|---|---|---|
| src/lib/data.js | 356 lines; generic collection subscription plus profile/config and legacy Subjects, Tasks, Habits, Study, Pomodoro, Exercise, Measurements, Prayer, Timetable and Reminder operations | Treat as a dedicated data-ownership extraction package. Map every export and importer before moving; do not let feature workers repeatedly edit this file. |
| src/components/PageCapabilityRuntime.jsx | 305 lines; embeds runtime components for Tasks, Focus, Timer, Habits, Goals, Workouts, Measurements and Analytics | Treat as a dedicated runtime decomposition package after the public tool contract is frozen. Individual tool workers must not concurrently edit this file. |
| src/app/App.jsx | Router, auth/profile gate, lazy route imports, global providers and app error boundary | Reserved integration file. Feature workers provide route components/contracts; ChatGPT integrates route changes once. |
| package.json / package-lock.json | Shared scripts and dependencies | Reserved integration files. Workers propose required script/dependency changes; ChatGPT applies them once per batch. |
| src/index.css, src/components/Sidebar.jsx | Global styling/navigation | Reserved shared UI surfaces; do not let feature packages make unrelated edits. |
| src/modules/capabilities.js | Capability definitions/keys/config normalization; currently imported by Node data code | Separate the stable capability-key contract from tool runtime metadata. Preserve D-009: Node references do not own capability definitions or tool records. |
| src/modules/registry.js | Contains legacy navigation MODULES plus active NODE_MODULE_KEYS contract | Keep NODE_MODULE_KEYS; do not treat MODULES as active navigation. Retire unused pieces only in compatibility audit. |

The Tool Registry currently declares eight keys: tasks, focus, timeTracking, habits, goals, workout, measurements and analytics. Its current helper marks Page and standalone surfaces implemented and stores these records in generic activity using a capability discriminator. This is registry metadata, not proof of dedicated collections or completed migration. Preserve this distinction in every inventory and UI claim.

## 2. Work-package register

### GOV-01 — Baseline and historical disposition

**Outcome:** current, source-backed status for open PRs, historical FOS findings, known warnings and release provenance.

**Inputs:** PROJECT_AUDIT_AND_PHASE_PLAN.md, PROJECT_STATUS.md, CURRENT_VERIFICATION.md, PHASE_EXECUTION_CHECKLIST.md, open PR #21, CI workflow history.

**Acceptance:**
- Reconcile PR #21 item by item against current main; preserve only unique work that is still needed.
- Map FOS-001–FOS-038 to fixed, partial, not reproduced, open or superseded with exact source/test evidence.
- Keep Hosting source SHA and deployed Firestore-rules provenance marked unverified until independently evidenced.
- Classify current lint warnings from the current branch, not historical counts.
- Resolve Node 24 versus Node 22 workflow difference with evidence or record an intentional reason.

**File ownership:** documentation only; ChatGPT owns shared status/verification files. Do not merge PR #21 wholesale.

### ARC-01 — Shared/infrastructure primitives (approved Phase 3)

**Outcome:** one canonical Firebase instance, shared date helper module and shared Logo component.

**Exact scope:**
- Move src/lib/firebase.js implementation to src/infrastructure/firebase/firebase.js.
- Move src/lib/dates.js implementation to src/shared/lib/dates.js.
- Move src/components/Logo.jsx implementation to src/shared/ui/Logo.jsx.
- Keep old paths as logic-free compatibility re-exports.
- Update exact consumers and the existing Vite emulator/test aliases as approved.

**Acceptance:** old/new export compatibility; Firebase app/Auth/Firestore object identity; exactly one app; Vite module graph proves old wrapper imports only canonical module; dates exports and Logo component identity match; tests/lint/build pass. Do not touch auth ownership, feature data, capabilities, preferences, Hijri, registries, routes, Firebase configuration, Firestore schemas/rules/indexes or user data.

### TEST-01 — Node test gate repair

**Outcome:** ensure Node validation/progress regressions execute in CI before Node feature migration.

**Files:** scripts/test-nodeValidation.mjs, package.json (ChatGPT integration-owned), existing scripts/test-progress.mjs.

**Acceptance:** replace the stale assertion expecting MODULES entries with isNodeModule using the current NODE_MODULE_KEYS contract; retain meaningful negative tests; add the corrected Node validation and progress scripts to npm test; confirm both pass in the full suite. Do not change product registry behavior to satisfy a stale assertion.

### DATA-01 — Legacy data API ownership map and extraction

**Outcome:** remove repeated feature dependence on the mixed src/lib/data.js module by assigning each operation to a single feature-owned data boundary.

**Initial source inventory:** src/lib/data.js, src/data/capabilityActivity.js, src/data/nodeActivity.js, src/data/nodeValues.js, src/data/toolSettings.js, src/data/userCapabilities.js, src/data/legacyMigration.js and all importers.

**Subdomains to map explicitly:** profile, config/preferences, generic subscriptions, legacy Tasks/Subjects, Habits and habit logs, Study/Work records, Pomodoro sessions, Exercise logs, weight/measurement logs, prayer logs, Timetables/completions, Reminders and Deadlines.

**Acceptance:**
- Produce an export → collection/path → caller → target owner matrix for every public export.
- Decide which functions remain shared infrastructure versus move to auth, settings, calendar/planning or individual tool data modules.
- Keep owner-scoped paths, collection names, field shapes, IDs, timestamps and query semantics unchanged.
- Preserve the disabled legacy migration as disabled; do not activate it.
- Update all importers in one coordinated extraction batch and retain temporary wrappers only where script/legacy consumers require them.
- Add contract tests and emulator tests for changed data boundaries; no schema migration is implied.

**Conflict rule:** this package owns src/lib/data.js. Feature workers must not edit it independently. Do not begin the specialist data migrations until this map is accepted.

### AUTH-01 — Authentication, profile and route boundary

**Likely current sources:** src/lib/auth.jsx, src/pages/Login.jsx, src/pages/ProfileSetup.jsx, profile functions currently in src/lib/data.js, src/app/App.jsx.

**Target:** feature-owned auth/profile code with app-level routing and providers kept in src/app.

**Acceptance:** sign-in, account creation, persistence choice, sign-out, auth loading, protected routes, profile subscription/setup, refresh and re-login remain correct; auth errors and expired/missing profile states are explicit. Preserve Firebase Auth identity and current routes. App.jsx is integration-owned; ChatGPT performs the final route/provider wiring once.

### PAGE-01 — Pages domain/data/UI

**Likely current sources:** src/data/pages.js, src/domain/pageTree.js, src/domain/pageLifecycle.js, src/application/pageLifecycle.js, src/pages/Pages.jsx, src/pages/UserPage.jsx.

**Target:** src/features/pages with Page domain, use cases, persistence and UI as justified.

**Acceptance:** preserve Page parentId hierarchy, navigation order/visibility, Page configuration, tool-view placements, trash/restore/expiry/permanent-delete behavior and all Page-reference detachment guarantees. Page reparenting must not rewrite Node hierarchy or operational record ownership. Keep lifecycle emulator tests and route compatibility. Do not absorb Node logic or tool runtime implementation into Pages.

### NODE-01 — Nodes domain/data/UI and Study ownership

**Likely current sources:** src/data/nodes.js, src/data/nodeActivity.js, src/data/nodeValues.js, src/data/nodeValidation.js, src/domain/nodeTree.js, src/application/nodePathWrites.js, src/pages/NodeDetail.jsx, Node-specific components and src/pages/Study.jsx.

**Target:** src/features/nodes with hierarchy, validation, history/values, use cases and Node UI. Study moves with Nodes only to the extent it is the Node hierarchy explorer; Study/Work specialist data remains separately assessed.

**Acceptance:** parentId remains authoritative; path remains derived; namespace validation uses NODE_MODULE_KEYS; create/reparent/repair/chunk retry preserves descendants, fields, values and history; Page and Node hierarchies remain separate. Correct TEST-01 before starting. Audit NodeFieldValueEditor and other apparent dead code before moving them; do not delete based on filename.

### CAP-01 — Capability contract separation

**Current sources:** src/modules/capabilities.js, src/modules/registry.js, src/tools/registry.js, Node validation/data callers, Page config callers.

**Outcome:** stable capability keys/config validation independent from tool runtime metadata and navigation metadata.

**Acceptance:** preserve D-009; Node domain/data must not depend upward on a React/runtime registry; user-created capability definitions remain under users/{uid}/capabilities; validate key consistency without conflating capability catalog, Tool Registry, Node namespace and Page placement. Keep NODE_MODULE_KEYS as its own contract. This package precedes TOOL-01.

### TOOL-01 — Tool platform and runtime decomposition

**Current sources:** src/tools/registry.js, src/data/toolSettings.js, src/data/capabilityActivity.js, src/data/userCapabilities.js, src/modules/capabilities.js, src/pages/ToolLauncher.jsx, src/pages/StandaloneTool.jsx, src/components/PageCapabilityRuntime.jsx.

**Target:** distinct catalog/registry, runtime resolution, launcher/discovery, Page placements, global/per-view settings and tool data interfaces. Each feature owns its tool implementation; the platform owns contracts, not every tool's UI or records.

**Acceptance:** registry key inventory truthfully records runtime, context, actual storage, config schema and test evidence; standalone and Page views use the same record IDs; filters/layout do not mutate records or other views; global defaults and per-view overrides remain separate; launcher and placements preserve stable keys/routes. Decompose PageCapabilityRuntime into tool-owned implementations before parallel tool-specific work. The monolithic runtime file is reserved to this package.

### TOOL-02 — Tasks

**Current sources:** active Tasks UI in PageCapabilityRuntime and StandaloneTool, src/data/capabilityActivity.js, Task-related exports in src/lib/data.js, registry entry tasks. src/pages/Tasks.jsx was identified in the Phase 2 inventory as having no active route/importer; retain it as a legacy/dead-code audit candidate, not as the assumed active implementation.

**Acceptance:** establish actual primary/legacy record store; create/edit/complete/reopen, status/priority/due-date/reminder/estimate, multi-Page associations, standalone/embedded parity, refresh/re-login, stable identity and migration dry-run/idempotency/deduplication/rollback. Do not assume the tasks collection is authoritative; verify current registry and callers first.

### TOOL-03 — Focus sessions and Timer

**Current sources:** Page runtime Focus/Timer, src/pages/Pomodoro.jsx, src/lib/data.js Pomodoro functions, src/data/capabilityActivity.js.

**Acceptance:** pause/resume/reset/expiry/reload/completion semantics; no duplicate completion records; distinguish structured Focus sessions from general elapsed-time tracking and legacy Pomodoro; preserve history and stable IDs.

### TOOL-04 — Habits

**Current sources:** Page runtime Habits, src/pages/Habits.jsx, legacy habit functions in src/lib/data.js, registry entry habits.

**Acceptance:** definition/check-in/history/streak/reminder semantics; configured timezone/day boundary; legacy and Page capability behavior clearly mapped; no duplicate habit sources or destructive migration.

### TOOL-05 — Goals and Analytics

**Current sources:** Page runtime Goals/Analytics, src/data/planning.js, capability activity data, registry entries goals/analytics.

**Acceptance:** target/progress identity, date range, aggregation formulas, source deduplication, empty states and timezone correctness; analytics is read-only over source records unless a distinct write contract is specified.

### TOOL-06 — Workouts and Measurements / Exercise

**Current sources:** Page runtime Workout/Measurements, src/pages/Exercise.jsx, legacy exercise/weight exports in src/lib/data.js, registry entries workout/measurements.

**Acceptance:** preserve workout logs, exercises/sets/reps/load/duration and weight/height/measurement history; explicitly map legacy versus new record models; verify units, date semantics, export and recovery before any migration. Keep Exercise as one legacy surface until replacement and reversible migration are proven.

### TOOL-07 — Study/Work

**Current sources:** src/pages/Study.jsx, src/pages/Academics.jsx, src/lib/study.js, Study namespace in Nodes, Study legacy exports in src/lib/data.js, legacy collections subjects/studyPrograms/studySubjects/studyContents.

**Acceptance:** decide import/retention mapping using disposable data; preserve arbitrary-depth Node hierarchy and all old records; no automatic migration; keep legacy collections until validated and explicitly retired. src/lib/study.js and Academics are audit candidates, not automatic deletion targets.

### CAL-01 — Calendar and Reminders

**Current sources:** src/pages/Calendar.jsx, src/lib/dates.js, src/lib/hijri.js, src/lib/reminders.js, Reminder exports in src/lib/data.js, src/data/planning.js.

**Acceptance:** standalone and Node/Page-linked events, recurrence, filtering, selected-day details, configured timezone, first day of week, Gregorian/Hijri behavior, adjustment/fallback and persisted preferences. Verify date keys around UTC and Asia/Kolkata midnight. Keep Hijri conversion Calendar-owned; Dashboard consumes a deliberate Calendar interface.

### CAL-02 — Timetables

**Current sources:** src/pages/Timetables.jsx, src/lib/timetable.js, timetable/completion exports in src/lib/data.js, TimePicker component.

**Acceptance:** create/edit/delete, active timetable, conflict detection, recurrence, completion history, timezone/date semantics and relationship to Calendar. Preserve current data model until a separately approved migration.

### DASH-01 — Dashboard

**Current sources:** src/pages/Dashboard.jsx, src/modules/dashboard.js, DashboardBuilder, DraggableDashboardGrid, LiveClock, StatCard, ProgressRing candidate, capability activity and Node/Page subscriptions.

**Acceptance:** configurable widget/layout persistence, add/remove/reorder/enable/disable/configure, multiple layouts, metrics scoped to source records, no duplicate legacy/new activity, empty/error/loading states, responsive layout. Dashboard must consume Calendar-owned date/Hijri interfaces rather than owning calendar conversion.

### SET-01 — Settings and preferences

**Current sources:** src/pages/Settings.jsx, src/pages/SettingsHub.jsx, src/components/SystemPreferences.jsx, src/lib/preferences.js, src/lib/i18n.js, app PreferenceRuntime, profile/config functions in src/lib/data.js, capability/page/node configuration interfaces.

**Acceptance:** settings save/restore, normalization of malformed existing preferences, language/locale policy, timezone, date/time, calendar, Hijri adjustment, theme/contrast/density/scale/reduced motion, dashboard layouts and unsaved/error states. Current language selector (34 choices), preference normalization (3 supported languages) and translation catalog (6 languages) are inconsistent; define supported-language policy before claiming full translation support. App PreferenceRuntime remains app-owned; Settings owns definitions/normalization/persistence.

### QUA-01 — Cross-feature UX and accessibility

**Scope:** all routes and interactive surfaces after feature ownership stabilizes.

**Acceptance:** test 320/375/768/desktop; keyboard-only operation and focus; semantic labels/headings/dialogs; contrast/target size/reduced motion; loading/empty/success/validation/offline/permission-denied/save-failure states; verify all visible controls perform a real action. Record manual and automated evidence separately.

### PERF-01 — Measured performance

**Scope:** production build output, route loading, large components and Firebase query patterns.

**Acceptance:** record current bundle and route-level measurements first; only then choose lazy loading, splitting or query optimization. Do not split the auth chunk solely to silence a warning. Firestore indexes and production deployment require separate approval.

### MIG-01 — Compatibility and legacy retirement

**Scope:** wrappers, old route aliases, unused module metadata, dead-code candidates, legacy collections and import references.

**Acceptance:** static/dynamic/script/emulator/E2E reference audit; classify each item keep/adapt/redirect/retire; replacement parity and reversible data migration proven; no legacy data deletion without explicit approval. Run only after all owning feature packages are verified.

### REL-01 — Release candidate and production sign-off

**Scope:** main integration, security rules, CI, export/backup readiness, deployment workflow, Hosting and production smoke.

**Acceptance:** P0/P1 blockers closed or explicitly accepted; exact source SHA and deployed rules provenance established; full lint/test/build/rules/emulator/browser checks pass; approved deployment performed only with owner authorization; post-deploy smoke and authenticated spot checks recorded. Cloud Smoke alone is not deployment proof.

## 3. Dependency order and parallel allocation

1. GOV-01 and ARC-01 planning; integrate Phase 3 first.
2. TEST-01 before NODE-01.
3. DATA-01 and CAP-01 establish stable data/capability boundaries before feature-specific data migrations.
4. AUTH-01, PAGE-01 and NODE-01 can be parallelized after shared app/data contracts are frozen. App.jsx, package manifests and global providers remain integration-owned.
5. TOOL-01 follows PAGE/NODE contracts and CAP-01. Do not parallelize tool implementations while PageCapabilityRuntime remains a shared monolith.
6. After TOOL-01 decomposes runtime and freezes tool APIs, TOOL-02 through TOOL-07 may be assigned to separate workers where their files do not overlap.
7. CAL-01/CAL-02, DASH-01 and SET-01 can be parallelized after date, preference and data interfaces are agreed. Shared date, global preference and route files have one owner.
8. QUA-01, PERF-01 and MIG-01 follow feature integration; REL-01 is last.

## 4. Worker allocation rules

- One package, one primary worker, one file allowlist.
- A Claude account hitting its limit hands off the same package ID and exact diff to the next account.
- Parallel accounts must have non-overlapping files and frozen interfaces.
- ChatGPT owns app/router, shared integration surfaces, manifests, global docs, final tests and GitHub integration.
- No worker receives the whole repository as an open-ended refactor request. Supply only relevant current files and enough neighboring context to verify integration.
- A worker may identify adjacent defects, but must report them separately rather than silently expanding scope.

## 5. Completion tracking

Assign effort points only after each package has a final acceptance checklist and a known file scope. Points include implementation, integration and verification. Report package states and verified points after each integrated batch. Do not mark a package complete because Claude returned code or because a commit exists.


## 6. Initial remaining-work effort baseline

Effort points are relative estimates for the remaining implementation, integration and verification—not hours. The denominator excludes already accepted/completed foundations (product/data-integrity Phase 2 and source-architecture Phases 1–2) and deferred Awwab work. Re-estimate only when source inspection changes the package scope.

| Package | Points | Initial status |
|---|---:|---|
| GOV-01 | 5 | Planned — historical disposition work remains |
| ARC-01 | 5 | Verified — CI run #570 passed verify and e2e |
| TEST-01 | 2 | Verified — CI run #571 verify passed; full e2e job pending at documentation checkpoint |
| DATA-01 | 8 | Planned — export/caller matrix required |
| AUTH-01 | 5 | Planned |
| PAGE-01 | 8 | Planned |
| NODE-01 | 8 | Planned |
| CAP-01 | 3 | Planned |
| TOOL-01 | 8 | Planned |
| TOOL-02 | 5 | Planned |
| TOOL-03 | 4 | Planned |
| TOOL-04 | 4 | Planned |
| TOOL-05 | 4 | Planned |
| TOOL-06 | 6 | Planned |
| TOOL-07 | 7 | Planned |
| CAL-01 | 6 | Planned |
| CAL-02 | 4 | Planned |
| DASH-01 | 6 | Planned |
| SET-01 | 6 | Planned |
| QUA-01 | 8 | Planned |
| PERF-01 | 3 | Planned |
| MIG-01 | 7 | Planned |
| REL-01 | 6 | Planned |
| **Total remaining scope** | **128** | **0 verified points at baseline** |

This is a baseline for the *remaining work-package portfolio*, not a claim that FocusOS has 0% product functionality. Existing completed foundations are explicitly excluded. A package earns points only when integrated and its acceptance criteria are verified. Report both verified points and package counts after each batch.


## 7. Current progress — 2026-12-01

- **ARC-01:** verified on commit `27a80246c7c6250fc977c5c8b624a9c00bcf1613`; CI run [#570](https://github.com/mdanasaaq-design/FocusOS/actions/runs/46646421307) passed both `verify` and `e2e`.
- **TEST-01:** integrated and verified on commit `e2dc037d803ba2338802fcdb4df2bf162f6ad203`; CI run [#571](https://github.com/mdanasaaq-design/FocusOS/actions/runs/46662986395) passed `npm ci`, lint, `npm test` and build. The additional emulator/Playwright `e2e` job was still running at this documentation checkpoint.
- **Verified remaining-work progress:** 7 / 128 points (ARC-01: 5; TEST-01: 2). The initial denominator and exclusions in §6 remain unchanged; 121 points remain.
- **Next package:** DATA-01 — map the mixed `src/lib/data.js` exports, Firestore paths/collections, callers and target feature owners before feature-specific data migrations.
