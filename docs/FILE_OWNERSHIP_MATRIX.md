# FocusOS — File Ownership and Phase Allocation Matrix

**Current phase:** Phase 5 — Authentication and user identity (active).  
**Phase 4:** Parked by product-owner direction; PR #97 remains open/unmerged.  
**Latest application-code commit:** `81da9c36424aa3ed085a0af175e2638f371ac5f4`.  
**Ownership policy:** Phase 5 owns Auth/session/onboarding recovery; Phase 6 owns persistence/security/backup; Phase 7 owns Page/Node/Tool contracts; Phase 8 owns feature workflows; Phase 9 owns Dashboard integration; Phase 10 owns remaining shell, preference presentation, accessibility and hardening. See the master roadmap.

**Phase 4 reassignment rule:** Any former Phase 4 ownership row is superseded for current execution by the owner map above and the task allocation in the master roadmap. Former Phase 4 reopen records below are historical context only; they do not authorize Phase 4 work while it is parked. Update individual ownership rows when each file is next touched, preserving one primary owner.

**Baseline:** 2026-12-08 repository tree at work/phase-2-3-mainline-integration, commit e6acb1df01c7a9d723b5040d23787901aede66b3  
**Baseline inventory:** 150 tracked files; 77 files under src/  
**Rule:** Every baseline file appears exactly once and has one primary owner phase. This is a primary responsibility assignment, not a claim that the file is complete or verified.

## 1. How to use this matrix

- The phase listed for a file owns its planned structural or behavioral changes.
- A file is frozen after its owner phase passes its exit gate.
- Later phases consume its public interface and should not redesign it.
- A frozen file may be reopened only for a reproduced defect, security/data-integrity issue or approved contract change. Record the reason, affected dependants, regression tests and re-freeze decision.
- New files must be assigned to one phase before or in the same change that creates them.
- Cross-cutting contracts for Firebase initialization, user preferences and date/timezone semantics are owned by Phase 1; dependent phases consume these stable interfaces.
- Tests are assigned to the phase that owns the behavior they primarily verify. Broad integration harnesses are assigned to Phase 10.
- The two new planning documents are listed separately below because they were created as part of this transition and are not in the 150-file source baseline. The Phase 3 design-system specification is a new Phase 3-owned implementation document and is assigned below.

## 1.1 Controlled cross-phase reopens — 2026-12-23

Phase 4 required narrow consumer/contract fixes in files whose primary owners are other phases. Primary ownership is unchanged. These files remain reopened only for the listed correction and must be re-frozen after exact-head verification:

| File | Primary owner | Phase 4 reason | Verification required |
|---|---|---|---|
| `architecture.md` | P1 | Record the Phase 4 authenticated route boundary, one shared preference/config provider, readiness/error lifecycle and pre-render timezone application contract. | Documentation/code reconciliation after exact-head CI and Phase 4 acceptance. |
| `src/lib/preferences.js` | P1 | Apply persisted Date Format in the shared formatter (AUD-083) and enforce accepted Gregorian-only primary-calendar behavior (D-023/AUD-086). | Preference contract tests for all four date styles and legacy primary-Hijri normalization. |
| `src/components/TimePicker.jsx` | P3 | Respect the configured 12h/24h preference without changing canonical HH:mm storage (AUD-085). | Browser tests for 12h/24h controls and HH:mm round-trip; existing exhaustive 1,440-value contract remains. |
| `src/lib/data.js` | P6 | Add an optional error callback to `subscribeConfig` so the P4 provider can expose recoverable preference-read failures. | Exact-head CI and provider read-error/retry coverage. |
| `src/pages/Calendar.jsx` | P8 | Consume the shared P4 preference snapshot; remove duplicate config subscription; apply date/time formats. | Authenticated browser checks for saved preference application and route navigation. |
| `src/pages/Timetables.jsx` | P8 | Apply 12h/24h display consistently to Timetable entries and TimePicker controls. | Authenticated browser test verifies both display formats and HH:mm persistence. |
| `src/pages/Dashboard.jsx` | P9 | Consume shared preferences/config rather than independent config reads; apply Date Format and configured activity window. | Authenticated route tests and Dashboard date/time preference checks. |
| `src/pages/NodeDetail.jsx` | P7 | Derive daily Node data keys from the shared configured timezone; retain explicit user-selected date keys. | Authenticated browser checks for initial date and timezone changes. |
| `src/pages/UserPage.jsx` | P7 | Refresh Page field snapshots and activity dates when the configured timezone changes. | Authenticated browser checks for daily Page values and timezone changes. |
| `src/components/PageCapabilityRuntime.jsx` | P7 | Adapt the existing Analytics consumer to the new shared preference-context shape; runtime timezone reads are updated before provider snapshots are published. | Exact-head CI plus Page Tool View regression coverage. |
| `tests/preferences.test.mjs` | P10 | Add regression assertions for Date Format, 12h boundaries and Gregorian-only primary calendar. | `npm test` on exact branch head. |
| `e2e/focusos.spec.mjs` | P10 | Add browser regression coverage for preference drafts, mobile drawer, storage failures, nested Page visibility and 24h Timetable controls. | Authenticated Playwright suite on exact branch head. |

Do not expand these reopens into unrelated refactoring. Re-freeze only after the relevant tests pass and the Phase 4 exit gate is accepted.

## 2. Baseline file allocation

### P0 — Product definition and repository audit (16 files)

- docs/research/docs/research/APP_BENCHMARK.md
- docs/archive/audit/APPENDIX_A_NARRATIVE_AND_SECTIONS.md
- docs/archive/audit/APPENDIX_B_FULL_BACKLOG_FOS-001_to_038.md
- docs/archive/audit/CLAUDE_AUDIT_STATE.md
- docs/archive/audit/FINAL_CLAUDE_AUDIT.md
- docs/archive/audit/FINAL_REMEDIATION_STATUS.md
- CHANGELOG.md
- PRODUCT_DIRECTION.md
- PROJECT_STATUS.md
- README.md
- docs/CONTINUOUS_PRODUCT_AUDIT.md
- docs/archive/audit/PHASE0_SOURCE_AUDIT.md
- docs/archive/planning/PHASE_EXECUTION_CHECKLIST.md
- docs/archive/planning/PROJECT_AUDIT_AND_PHASE_PLAN.md
- prd.md
- tasks.md

### P1 — Architecture and engineering contracts (15 files)

- .gitignore
- .oxlintrc.json
- AGENTS.md
- CLAUDE.md
- architecture.md
- docs/DECISIONS.md
- docs/archive/planning/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md
- memory.md
- package-lock.json
- package.json
- rules.md
- src/lib/dates.js
- src/lib/firebase.js
- src/lib/preferences.js
- vite.config.js

### P2 — UX and information architecture (2 files)

- design.md
- docs/FOCUSOS_SITE_MAP.md

### P3 — UI and design system (15 files)

- postcss.config.js
- public/favicon.svg
- public/icons.svg
- src/components/LiveClock.jsx
- src/components/Logo.jsx
- src/components/ProgressRing.jsx
- src/components/StatCard.jsx
- src/components/TimePicker.jsx
- src/components/ui.jsx
- src/index.css
- src/lib/timePicker.js
- tailwind.config.js
- tests/timePicker.test.js
- tests/uiTokens.test.js
- docs/UI_DESIGN_SYSTEM.md

### P4 — Frontend application foundation (9 files)

- index.html
- src/App.jsx
- src/components/Layout.jsx
- src/components/PreferenceRuntime.jsx
- src/components/Sidebar.jsx
- src/components/SystemPreferences.jsx
- src/main.jsx
- src/pages/Settings.jsx
- src/pages/SettingsHub.jsx

### P5 — Authentication and user identity (4 files)

- .env.example
- src/lib/auth.jsx
- src/pages/Login.jsx
- src/pages/ProfileSetup.jsx

### P6 — Database and backend foundation (12 files)

- firestore.indexes.json
- firestore.rules
- scripts/test-backup-restore-emulator.mjs
- scripts/test-backup-restore.mjs
- scripts/test-firestore-rules.mjs
- scripts/test-legacyMigration.mjs
- src/data/export.js
- src/data/exportManifest.js
- src/data/legacyMigration.js
- src/data/restore.js
- src/lib/data.js
- tests/export-manifest.test.js

### P7 — Core product architecture and reusable platform (36 files)

- scripts/test-nodePathRepair-emulator.mjs
- scripts/test-nodeTree.mjs
- scripts/test-nodeValidation.mjs
- scripts/test-pageLifecycle-data.mjs
- scripts/test-pageLifecycle-emulator.mjs
- scripts/test-pageLifecycle.mjs
- scripts/test-pageTree.mjs
- scripts/test-progress.mjs
- scripts/test-shared-records-emulator.mjs
- src/application/nodePathWrites.js
- src/application/pageLifecycle.js
- src/components/NodeCapabilityDataEditor.jsx
- src/components/NodeFieldBuilder.jsx
- src/components/NodeFieldValueEditor.jsx
- src/components/PageCapabilityRuntime.jsx
- src/data/capabilityActivity.js
- src/data/nodeActivity.js
- src/data/nodeValidation.js
- src/data/nodeValues.js
- src/data/nodes.js
- src/data/pages.js
- src/data/toolSettings.js
- src/data/userCapabilities.js
- src/domain/nodeTree.js
- src/domain/pageLifecycle.js
- src/domain/pageTree.js
- src/domain/progress.js
- src/modules/capabilities.js
- src/modules/registry.js
- src/pages/NodeDetail.jsx
- src/pages/Pages.jsx
- src/pages/StandaloneTool.jsx
- src/pages/ToolLauncher.jsx
- src/pages/UserPage.jsx
- src/tools/registry.js
- tests/tool-registry.test.js

### P8 — Product feature modules (24 files)

- src/application/focusTimer.js
- src/data/habitRules.js
- src/data/planning.js
- src/domain/activityAttempt.js
- src/domain/goalProgress.js
- src/domain/measurement.js
- src/domain/taskSchedule.js
- src/lib/hijri.js
- src/lib/reminders.js
- src/lib/study.js
- src/lib/timetable.js
- src/pages/Academics.jsx
- src/pages/Calendar.jsx
- src/pages/ComingSoon.jsx
- src/pages/Exercise.jsx
- src/pages/Habits.jsx
- src/pages/Pomodoro.jsx
- src/pages/Study.jsx
- src/pages/Tasks.jsx
- src/pages/Timetables.jsx
- tests/focusTimer.test.js
- tests/habitRules.test.js
- tests/planning.test.js
- tests/timetable.test.js

### P9 — Dashboard and cross-feature integration (6 files)

- src/components/DashboardBuilder.jsx
- src/components/DraggableDashboardGrid.jsx
- src/domain/dashboardMetrics.js
- src/modules/dashboard.js
- src/pages/Dashboard.jsx
- tests/dashboardMetrics.test.mjs

### P10 — Product-wide quality and hardening (11 files)

- .github/workflows/ci.yml
- CURRENT_VERIFICATION.md
- docs/testing.md
- e2e/focusos.spec.mjs
- playwright.config.mjs
- playwright.smoke.config.mjs
- scripts/support/fakeFirestore.mjs
- scripts/support/firebaseAppStub.mjs
- src/lib/i18n.js
- tests/core.test.js
- tests/preferences.test.mjs

### P11 — Release and production readiness (5 files)

- .firebaserc
- .github/workflows/production-smoke.yml
- firebase.json
- scripts/check-production-firebase-config.mjs
- tests/production-smoke.spec.js

## 3. New planning documents

- docs/MASTER_DEVELOPMENT_ROADMAP.md — Phase 0, product definition and audit authority.
- docs/FILE_OWNERSHIP_MATRIX.md — Phase 1, architecture and engineering ownership contract.


## 3B. Phase 3 design-system assignments

- src/components/ui.jsx — Phase 3; shared accessible UI primitives.
- src/lib/timePicker.js — Phase 3; lossless HH:mm parsing/formatting and minute options.
- tests/timePicker.test.js — Phase 3; exhaustive 1,440-value TimePicker regression coverage.
- tests/uiTokens.test.js — Phase 3; semantic token, WCAG AA contrast and presentation-preference contract regression coverage.
- docs/UI_DESIGN_SYSTEM.md — Phase 3; visual tokens, primitive contracts and accessibility baseline.

## 3A. New implementation/test file assignments

- scripts/test-dateContracts.mjs — Phase 1; regression coverage for canonical date keys, configured-timezone arithmetic, locale formatting and preference normalization.

## 3A. New implementation/test file assignments

- scripts/test-dateContracts.mjs — Phase 1; regression coverage for canonical date keys, configured-timezone arithmetic, locale formatting and preference normalization.

## 4. Files requiring special handling

| File or group | Current finding | Required disposition |
|---|---|---|
| src/components/PageCapabilityRuntime.jsx | Large shared runtime containing multiple tool implementations | Phase 7 must split stable shared runtime contracts from feature-specific modules before Phase 8 expands tools |
| src/lib/data.js | Legacy data gateway still used by multiple active and legacy screens | Phase 6 defines a compatibility boundary; do not add new feature APIs here |
| src/pages/Settings.jsx and src/pages/SettingsHub.jsx | Page Builder and preference controls overlap across Settings surfaces | Phase 4 consolidates responsibilities; Pages is the canonical Page Builder |
| src/components/SystemPreferences.jsx and src/pages/Settings.jsx | Both edit overlapping preferences stored in the same user config document | Phase 4 establishes one authoritative editor and shared preference state |
| src/modules/registry.js | Legacy app-module metadata coexists with active Node namespace validation | Phase 7 preserves NODE_MODULE_KEYS and retires obsolete navigation metadata only after full reference verification |
| src/pages/Academics.jsx, src/pages/ComingSoon.jsx, src/pages/Tasks.jsx, src/components/ProgressRing.jsx, src/components/NodeFieldValueEditor.jsx, src/lib/study.js | No incoming imports were found in the reviewed source graph; /tasks redirects to the canonical Tools route | Candidate dead code only; verify route, compatibility, test and data responsibilities before removal |
| src/pages/Pomodoro.jsx, src/pages/Exercise.jsx, src/pages/Habits.jsx, src/pages/Study.jsx and src/pages/Timetables.jsx | Legacy/specialist routes remain in App.jsx while the sidebar uses the fixed system areas and Tool launcher | Phase 0 decides retained product purpose; later redirect or retire only after data preservation and replacement verification |
| src/domain/nodeTree.js, src/domain/pageTree.js, src/domain/pageLifecycle.js, src/domain/progress.js | Pure domain contracts with existing test/CI evidence | Interim freeze; reuse and do not rewrite without a reproduced defect |
| src/data/export.js, src/data/exportManifest.js, src/data/restore.js | Explicit backup inventory and additive restore contract with emulator/unit coverage | Interim freeze; preserve current recovery semantics |
| firestore.rules | Owner-scoped user subtree rules with emulator owner-isolation evidence | Interim freeze; no weakening; Phase 6 owns any security review/change |
| package.json | Phase 3 regression-suite registration for AUD-095 and AUD-053 | Reopened only to add `tests/timePicker.test.js` and `tests/uiTokens.test.js` to `npm test`; no dependency or lockfile changes. Exact-head CI #51079631267 passed; re-frozen after Phase 3 acceptance and PR #95 merge. |
| src/pages/ProfileSetup.jsx | The visible first-setup label correctly says Page; the internal state variable is still named firstNode. Profile completion is written before config/first-Page writes finish | Phase 5 fixes the completion contract and verifies partial-failure/retry/idempotency behavior; do not change user-facing terminology without new evidence |
| src/data/nodes.js, src/pages/NodeDetail.jsx, src/pages/Study.jsx | Node archive/restore exists, but no permanent-delete or Trash operation; the PRD requires explicit deletion rules without defining the Node policy | Phase 0 records the owner decision; Phase 7 must implement only the approved lifecycle and preserve Node values/activity and linked records |
| src/data/legacyMigration.js and src/pages/SettingsHub.jsx | Tasks/Focus/Fitness migration IDs and completion markers are scoped to target Page; cross-Page import can duplicate Activity records | Phase 6 defines source-level identity and shared Page association semantics; add cross-Page idempotency tests before freeze |
| src/components/PreferenceRuntime.jsx, src/lib/dates.js and date-dependent screens | Timezone is applied asynchronously after child mount; screens may initialize date state or subscriptions before configured preferences resolve | Phase 4 establishes preference readiness; Phase 8 date helpers and owning screens pass explicit timezone and test midnight/timezone changes |
| src/data/pages.js, src/pages/Pages.jsx, src/pages/UserPage.jsx and src/data/nodes.js | Page creation and Page-scoped Node creation use auto-generated IDs without retry identity; Study Node creation is already idempotent but does not cover these callers | Phase 7 standardizes stable attempt IDs/create-if-missing and adds lost-response tests for root/child Pages and Page-scoped Nodes |
| src/components/Sidebar.jsx | PageTree filters hidden ancestors before recursive rendering, so a visible child can disappear if its parent is hidden | Phase 2 defines ancestor visibility semantics; Phase 4 implements the rule and adds hidden-parent/visible-child browser tests |
| src/pages/SettingsHub.jsx, src/components/SystemPreferences.jsx, src/pages/Settings.jsx and src/pages/Pages.jsx | Overlapping preferences and duplicate Page Builder controls exist across Settings routes and Pages | Phase 2 settles information architecture; Phase 4 consolidates without removing Settings-only Dashboard/data-management capabilities |
| src/components/PageCapabilityRuntime.jsx and src/tools/registry.js | Focus supports only focus/short-break; Task recurrence is labeled Reminder and Habit reminder time has no delivery contract | Phase 2 defines reminder semantics; Phase 8 completes the Focus long-break cycle and implements only the approved reminder scope |
| src/components/PageCapabilityRuntime.jsx and src/application/focusTimer.js | Focus countdown decrements per interval callback and drifts when browser timers are throttled | Phase 8 uses absolute end timestamps and verifies pause/resume/background behavior while preserving exactly-once persistence |
| src/data/nodes.js, src/pages/UserPage.jsx, src/pages/NodeDetail.jsx and src/pages/Study.jsx | Archive API exists but only legacy Study UI exposes it; core Page-created Nodes cannot archive/restore | Phase 7 exposes a consistent universal Node lifecycle and tests descendant constraints |
| src/lib/auth.jsx and src/pages/Login.jsx | Email/password sign-in and account creation exist, but there is no password reset or recovery UI | Phase 5 adds Firebase password recovery with anti-enumeration behavior and emulator/browser tests |
| src/App.jsx and route-level pages | Route modules already use React.lazy; the 647.96 KB App chunk remains oversized, but its dependency composition is not yet isolated | Phase 4 profiles the initial/shared chunk and route chunks; do not repeat route-level lazy loading already present |
| src/pages/Habits.jsx, src/pages/Pomodoro.jsx, src/pages/Exercise.jsx, src/data/legacyMigration.js and src/App.jsx | Legacy routes continue writing source collections after one-way migration to Activity; no redirect/read-only/sync | Phase 6 defines migration completion and source retention; Phase 8/9 retire or adapt old routes without losing data |
| src/lib/data.js and src/pages/Timetables.jsx | Timetable deletion removes the parent doc but leaves date-keyed completion map entries | Phase 8/10 either cleans completion references with retry-safe writes or defines retained historical data as an explicit archive |
| src/data/legacyMigration.js, src/pages/Study.jsx and src/modules/registry.js | Study migration remains in moduleKey=study, separate from universal core Nodes; legacy MODULES list is not active navigation | Phase 7 defines and verifies Study-to-core migration and removes obsolete registry only after callers are migrated |
| src/pages/Dashboard.jsx and src/lib/dates.js | Some Dashboard date helpers use hardcoded en-IN formatting and browser-local day math | Phase 8/9 verifies configured locale and time-zone consistency |
| src/data/capabilityActivity.js | Page-scoped activity listeners merge direct and array associations; current Page queries do not apply the optional limit/sinceDate server-side | Phase 7 measures read volume and defines safe pagination/query behavior before scaling |
| src/data/pages.js | Permanent Page deletion deletes the root before later descendant chunks; a failure after the first 400-document chunk can strand descendants and make root-based retry fail | Phase 7 makes subtree deletion resumable and tests a >400-Page injected failure; do not freeze this file before that acceptance |
| Dashboard configuration and Page lifecycle | Global Dashboard widgets retain Page IDs after permanent Page deletion | Phase 7/9 defines and tests safe cleanup of stale Page widget references |

## 5. Interim freeze policy

The following files are protected against incidental edits immediately. This is not phase acceptance:

- Pure Node/Page hierarchy and lifecycle domain modules listed above.
- Backup export, manifest and additive restore contracts.
- Firestore owner-isolation rules.
- Firebase/Auth initialization and provider, except a reproduced access/security defect.
- Legacy data gateway: no new feature APIs until Phase 6 defines the adapter boundary.

The frontend shell, Settings, Dashboard, Page runtime and legacy specialist routes are deliberately not frozen; they have known consolidation or architecture work in their assigned phases.

## 6. Inventory validation

- Baseline tracked files mapped: 150.
- Source files under src/: 77.
- Files assigned exactly once: 150.
- Unassigned files: 0.
- Duplicate assignments: 0.

If the repository tree changes, update this matrix in the same commit that adds, removes or reassigns a file.

## Phase completion freeze record

- Phase 0 documentation and audit ownership was accepted on 2026-12-21.
- Phase 1 architecture/engineering-contract ownership was accepted on 2026-12-21 after CI run #50818074771 passed. All P1 baseline files listed above and the post-baseline Phase 1 file scripts/test-dateContracts.mjs are frozen.
- Reopen a frozen file only for a documented cross-phase dependency, a new audit finding or a verified regression, with a focused diff and regression coverage. Do not reopen files for unrelated refactoring.
