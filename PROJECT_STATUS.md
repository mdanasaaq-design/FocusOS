# FocusOS — Current Project Status

## 2026-12-23 — Phase 4 implementation in progress

**Current phase:** Phase 4 — Frontend application foundation (implementation in progress; exact-head CI pending)  
**Previous phase:** Phase 3 — UI and design system (complete, merged and frozen)  
**Phase 3 correction:** PR #96 merged as `c1dc9be53ef98b76617a773668d806d283899ca8`.  
**Phase 4 branch:** `phase/4-frontend-application-foundation`  
**Verification:** The owner’s local Windows run on main commit `c1dc9be` passed `npm test`, `npm run lint` (23 warnings, zero errors) and `npm run build` (1,897 modules; Auth chunk 553.74 kB). Phase 4 branch changes have not yet passed CI or local verification.

### Phase 4 implementation currently staged
- Central authenticated PreferenceRuntime provider, kept mounted above the route boundary; shared config snapshot, readiness/error state and acknowledged config writes.
- Expired Trash cleanup is triggered from the persistent authenticated Gate only; the SettingsHub duplicate trigger is removed.
- Dashboard and Calendar migrated from independent config listeners; Settings, Sidebar, NodeDetail and UserPage consume the shared snapshot.
- One global preference editor; duplicate Page editing removed from Dashboard configuration.
- Raw preference draft handling, locale/timezone validation and dirty-path merge against remote snapshots.
- Date format applied by the shared formatter; time format applied to Calendar, Timetable and TimePicker while preserving HH:mm storage.
- Mobile Sidebar focus/inert/backdrop/Escape behavior and guarded storage access.
- Visible child Page promotion past hidden ancestors and active owning Page for Tool View routes.
- Gregorian-only primary calendar contract and partial-language labels.
- Regression tests added for preference formatting, draft validation, navigation accessibility and storage failure.

### Phase 4 verification still required
- Exact-head GitHub Actions CI, including lint, unit/domain tests, build, Firestore emulator suites and authenticated Playwright.
- Review every warning/error and fix Phase 4 regressions.
- Verify RTL desktop/mobile layout and route navigation in browser.
- Verify one preference listener across route transitions and preference hydration/error recovery.
- Reconcile the remaining Phase 4 audit findings and update this record with the verified commit.

### Known technical debt (not Phase 4 test failures)
- 23 lint warnings remain.
- Auth production chunk remains above the 500 kB warning threshold (553.74 kB in the owner’s local build).
- npm audit reported 12 advisories (3 moderate, 7 high, 2 critical) during the owner’s local install; dependency remediation remains assigned to Phase 10.
- No Firebase deployment or production data operation was performed.

---

# Historical phase records

## 2026-12-22 — Phase 3 complete and merged

**Current phase:** Phase 4 — Frontend application foundation (queued; not started)  
**Previous phase:** Phase 3 — UI and design system (complete and merged)  
**Merge:** PR #95 squash commit `24c8b1f0a15dfd80d059338811bfe74b323168bd`  
**Status:** Phase 3 passed its exact-head CI gate and is merged into `main`. No production deployment was performed.

### Phase 3 delivered
- Added semantic CSS colour variables and mapped Tailwind semantic colours to them, preserving the FocusOS identity while enabling a complete high-contrast palette.
- Added shared spacing, radius, elevation, motion, responsive breakpoint, density, text-scale and target-size tokens.
- Added `docs/UI_DESIGN_SYSTEM.md` as the implementation contract for visual tokens, primitives, responsive behavior and accessibility.
- Added shared accessible primitives in `src/components/ui.jsx`: buttons, icon buttons, form controls, labelled fields, cards, badges, alerts, empty/loading states, navigation rows, disclosure menus, native dialogs and semantic responsive tables.
- Improved Logo, LiveClock, ProgressRing and StatCard primitives.
- Corrected TimePicker minute rounding/data loss; all 1,440 valid HH:mm values round-trip and hour/period edits preserve untouched minutes.
- Added automated contrast/presentation contract tests and integrated both new regression suites into `npm test`.
- Reconciled the ownership matrix, roadmap, backlog, README, audit records and verification baseline.

### Exact-head verification — passed
**PR:** [#95 — Phase 3 UI and design system](https://github.com/mdanasaaq-design/FocusOS/pull/95)  
**Verified PR head:** `a09856aea5669d8c4559b78549614a9ea469b921`  
**GitHub Actions:** [#51079631267](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51079631267)  
**Merged commit:** `24c8b1f0a15dfd80d059338811bfe74b323168bd`

- `npm ci` — passed.
- `npm run lint` — passed, 23 existing warnings and zero errors; no new lint warnings from Phase 3.
- `npm test` — passed, including 1,440 TimePicker round-trips and default/high-contrast WCAG AA token checks.
- `npm run build` — passed; 1,897 modules transformed.
- Five Firestore emulator regression suites — passed.
- Authenticated Playwright — 27 passed, zero failed.

The build continues to report the existing Auth bundle size warning (553.60 kB minified); bundle splitting remains assigned to the later performance-hardening phase. Existing lint warnings and npm advisories are not introduced by Phase 3 and remain tracked by their owner phases.

### Ownership and safety
- No app-shell routes, feature workflows, Firebase configuration, Firestore rules, production data or deployment configuration changed.
- `package.json` was reopened only to register the two Phase 3 regression suites; no dependency or lockfile changes were made. It is re-frozen after the passing CI gate.
- No Firebase deployment or production-data operation was performed.
- Existing UX specification from Phase 2 remains frozen and authoritative.

### Next priority
Begin Phase 4 — Frontend application foundation. Phase 4 owns shell/navigation implementation and adoption of the Phase 3 primitives. Phase 10 retains route-wide visual/accessibility acceptance; Phase 8 retains Timetable persistence/reload integration verification for AUD-095.

### Previous phase
Phase 2 PR #94: https://github.com/mdanasaaq-design/FocusOS/pull/94  
Squash commit: `2b3b918f4cbc859d9eaf5bfb7b83e349b8ec27ab`.

---

## Historical — Phase 0 audit closeout (2026-12-21)

**Current phase:** Phase 0 complete — exit gate passed 2026-12-21; Phase 1 queued, not started

**Current handoff note:** This 2026-12-21 block through the Next priority section is authoritative. All later dated status entries and legacy Next Task notes are historical checkpoints; they do not override the active phase, backlog or audit ledger above. Use tasks.md for remaining work and docs/CONTINUOUS_PRODUCT_AUDIT.md for findings.  
**Status:** Phase 0 exit accepted. D-015–D-024 are accepted; Phase 1 is queued but no implementation phase has started.

### Repository baseline
- Repository: mdanasaaq-design/FocusOS.
- Default branch: main at 1aa2fbf98318c362febf6a767aa2597ab32ab436.
- Audited implementation branch: work/phase-2-3-mainline-integration at e6acb1df01c7a9d723b5040d23787901aede66b3.
- PR #91: open, draft, 70 files changed relative to main; the ownership matrix maps them across nine phases. Preserve it; do not merge as-is or treat it as a single implementation package.
- Audited tree: 150 tracked files, 77 under src/.
- Continuous audit: 98 active implementation findings through AUD-110 (14 P1, 81 P2, 3 P3; no active P0); seven Phase 0 audit/documentation findings are verified and closed; AUD-022, AUD-068 and AUD-109 are withdrawn.
- New active planning authorities: docs/MASTER_DEVELOPMENT_ROADMAP.md and docs/FILE_OWNERSHIP_MATRIX.md.
- New phase percentages have not been calculated. Old Phase 0–4 percentages are not comparable and are superseded.

### Transition progress
- [x] Repository, branches, PR and exact baseline commits checked.
- [x] Complete tracked-file inventory captured.
- [x] Source import graph and unreferenced-code candidates identified.
- [x] Initial feature, route, data-layer and test inventory reviewed.
- [x] New sequential roadmap and one-primary-owner file matrix created.
- [x] Independently validate the matrix against the audited tree: 150/150 files assigned exactly once, no missing or duplicate paths.
- [x] Latest exact-head CI evidence retrieved.
- [x] Full end-to-end line-by-line review of all 77 tracked src/ files on baseline e6acb1d.
- [x] Final line-by-line review of all nine unit/domain test files, 57 E2E declarations/bodies, 16 test/support/config scripts, both workflows, Playwright configs, production smoke test and primary Firebase/Vite/Tailwind/PostCSS/Oxlint/public-asset configuration. The generated package-lock was assessed through dependency-version and npm audit evidence, not manually line-by-line.
- [x] Create an initial requirements-to-code-to-test traceability map across the major product domains.
- [x] Map all 14 PRD acceptance criteria to requirement IDs, source areas, evidence and owner phases.
- [x] Add the per-finding impact/verification matrix and required-correction index for all 105 recorded findings; seven Phase 0 findings are now verified/closed and 98 implementation findings remain active.
- [x] Inspect the exact Goals CI trace and narrow the failure to a timezone/date-boundary mismatch between persisted progress and Goal start date.
- [x] Trace onboarding's profile-first completion race and identify the missing Node deletion/Trash product decision.
- [x] Compare the committed lockfile with the CI dependency preview and confirm verify/E2E use different dependency graphs.
- [x] Resolve product/architecture decisions D-015–D-024; implementation and migration remain assigned to their owning phases.
- [x] Complete final per-finding and source-to-test reconciliation; residual acceptance gaps are assigned to their owner phases.
- [x] Resolve and record delegated product/architecture decisions D-015–D-024; implementation remains assigned to the owning phases.
- [x] Inventory active routes, backup families, migration entry points and Firestore owner boundary.
- [x] Map all 98 active implementation findings to exactly one primary owner phase; verify/close seven Phase 0 findings and withdraw AUD-022/AUD-068/AUD-109.
- [x] Allocate all 70 PR #91 changed files to the new phase model and independently match all 70 changed paths to the ownership matrix; semantic acceptance and re-porting decisions remain open.
- [x] Rechecked App route loading: route modules already use React.lazy; corrected AUD-041's inaccurate static-import attribution.
- [x] Confirmed parent Page restore can untrash descendants that were already in Trash (AUD-043).
- [x] Confirmed Dashboard subscriptions can fail without visible read-error/retry feedback (AUD-044).
- [x] Rechecked onboarding copy: the Page field label is correct, but the subtitle still says “first node” and a card says “Workspace” (AUD-020).
- [x] Confirmed non-idempotent Goal/custom-record/user-capability creation paths (AUD-046).
- [x] Confirmed inconsistent custom-field type rendering for File/Duration across Page and Node views (AUD-047).
- [x] Confirmed Sidebar active-state and nested search expansion gaps for Page Tool Views (AUD-048); PR #91 also removes the extra Page-tree top gap, with visual acceptance still pending.
- [x] Confirmed AuthProvider UID changes can retain prior account state and ToolLauncher can write prior settings into a new account (AUD-049).
- [x] Confirmed Dashboard's 90-day/2,000-record Activity query truncates long-lived open Tasks and habit streak calculations (AUD-050).
- [x] Confirmed the language selector hides partial-translation qualifiers required by the design standard (AUD-051).
- [x] Confirmed the documented Asia/Kolkata default conflicts with the device-timezone implementation (AUD-052).
- [x] Confirmed high-contrast/density preferences only partially affect the UI (AUD-053).
- [x] Confirmed SystemPreferences normalizes raw input on every keystroke and can overwrite unsaved drafts on config snapshots (AUD-054).
- [x] Confirmed Node mutations can commit before activity-log writes and return misleading failures or inconsistent history on retry (AUD-055).
- [x] Confirmed backup restore preflight checks transaction bytes but not Firestore's 1 MiB per-document limit (AUD-056).
- [x] Expanded AUD-030 to include local date arithmetic, reminder recurrence, Calendar grids, Hijri conversion and Dashboard locale/timezone handling.
- [x] Revalidated file ownership semantics and moved Firebase initialization, global preferences and date/timezone contracts to Phase 1 (AUD-045).
- [x] Complete final active-document and internal-link consistency scan across all 29 PR #92 changed documents; no broken relative links or unresolved active decision conflicts found.
- [x] Phase 0 exit gate accepted — 2026-12-21.


### 2026-12-13 source-review batch
- Re-established the exact main, source-integration and documentation-transition baselines; PR #91 and PR #92 remain open and unmerged. PR #92 must remain draft and must not merge until the e6acb1 source baseline is accepted/integrated or its implementation inventory is reconciled against main; the documentation snapshot was audited against PR #91's unmerged branch.
- Completed full-file source reviews for the app/auth/onboarding shell, Page/Node persistence and lifecycle, backup/restore/migration, core domain/date helpers, Firestore owner rules, CI and Hosting preflight; exact file ranges and corroborated findings are recorded in `docs/CONTINUOUS_PRODUCT_AUDIT.md`.
- Reconfirmed account-switch state retention (AUD-049), onboarding partial completion (AUD-028), independently trashed descendant restore (AUD-043), Node mutation/activity partial commits (AUD-055), non-atomic backup export and Timestamp JSON restoration (AUD-061/AUD-064), unbounded Page-scoped activity reads, and unpinned Firebase CLI deploy target (AUD-079).
- Full-file reviews completed for Dashboard, DashboardBuilder, SettingsHub, UserPage, StandaloneTool, ToolLauncher and Tool settings; the complete 1,437-line PageCapabilityRuntime has also been reviewed end to end.
- Added AUD-088: Settings and each Habits runtime download all legacy collections merely to display migration counts. Dashboard binding gaps in AUD-071 now also record that custom capabilities are excluded.
- Added AUD-089/AUD-090: Node snapshot hydration can discard another editor's unsaved draft, and the native/custom Node field editors can overwrite each other's stale values.
- Pages creation feature checklist is present in source; complete create/edit/child-Page acceptance and visual sidebar verification remain pending.
- Completed full-file review of Calendar, Study, Habits, Pomodoro, Exercise, Timetables, Pages and shared UI/build configuration. Added AUD-091 (Study N+1 reads), AUD-092 (Calendar unbounded subscriptions), AUD-094 (Pages draft loss) and AUD-095 (TimePicker minute corruption); expanded AUD-039/AUD-049 with legacy timer and account-state evidence.
- Reviewed the nine pure test modules, all 57 E2E test declarations, migration/backup/rules/lifecycle/Node-tree/shared-record emulator scripts, both workflows and Playwright/Firebase/Vite configuration. The final line-by-line pass over remaining E2E/test/script/configuration ranges and full requirements-to-code-to-test traceability remains open.
- Documentation-only audit update. Confirmed AUD-104: multi-batch Page deletion can remove the root before a later descendant batch fails, preventing the normal retry path. Corrected PRD/rules/design Page/Settings ownership wording under AUD-105, PRD capability scope under AUD-106, Claude architecture/navigation guidance under AUD-107, Page runtime draft handling findings under AUD-108, and primary Hijri calendar evidence merged into AUD-086 (duplicate AUD-109 withdrawn); added least-privilege workflow permission finding AUD-110; aligned the architecture contract with resumable Page deletion. Added an initial 16-area requirements-to-code-to-test matrix and detailed first-pass traceability for Pages, Nodes, Tools/capabilities, Calendar/Timetables, Study/Work, Dashboard, Settings, backup, release and authentication/account isolation; acceptance-level subrequirement/caller/persistence/test traceability remains open. No application code, dependencies, Firestore rules, production data or deployment changed; no new tests/lint/build were run.


### 2026-12-21 audit continuation — final source/traceability reconciliation

- Revalidated the exact e6acb1d recursive Git tree: 150 tracked files. The ownership matrix assigns 150 unique paths exactly once; no tracked path is missing or extra.
- Re-fetched PR #91's complete changed-file list: 70 paths. All 70 map to the ownership matrix. The corrected distribution is Phase 0: 7; Phase 1: 6; Phase 2: 1; Phase 4: 5; Phase 6: 3; Phase 7: 22; Phase 8: 15; Phase 9: 4; Phase 10: 7. This spans nine phases; PR #91 remains draft and must not be merged as one package.
- Re-fetched PR #92's changed-file list: 29 documentation/planning paths only; 27 are existing baseline files and the two new planning authorities are the master roadmap and ownership matrix. No application source, dependency manifest/lockfile, Firebase rules or deployment configuration is changed by PR #92.
- Completed the full line-by-line source review of all 77 tracked src/ files, all nine unit/domain test files, all 57 E2E test bodies/fixtures/helpers, all 16 test/support/config scripts, both GitHub Actions workflows, both Playwright configs, the production smoke test and primary Firebase/Vite/Tailwind/PostCSS/Oxlint/public-asset configuration. The generated package-lock was assessed via dependency-version and npm audit evidence, not manually line by line.
- Added an explicit required-correction index and impact/verification matrix for all 105 recorded findings. Seven Phase 0 findings (AUD-001, AUD-002, AUD-003, AUD-021, AUD-105, AUD-106 and AUD-107) are verified/closed; 98 implementation findings remain active. AUD-022, AUD-068 and AUD-109 are withdrawn; AUD-026 and AUD-093 were never issued.
- Reconfirmed all 14 PRD acceptance criteria have requirement IDs, source areas, existing evidence and owner phases. Detailed per-capability acceptance gaps remain assigned to later phases; this mapping does not claim those features are complete or verified.
- D-015–D-024 are all accepted. D-019 migration remains a Phase 7 implementation responsibility; D-024 password recovery remains a Phase 5 implementation responsibility.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No new tests, lint, build, emulator or browser checks were run. The latest code-verification evidence remains CI #47894059378 on e6acb1d (verify passed; 50 Playwright passed, one Goals timezone/date-boundary failure).



### Next priority
Phase 0 exit gate passed on 2026-12-21. The 150-file inventory is assigned exactly once; all 70 PR #91 changed paths are mapped; all 14 PRD acceptance criteria are traceable; all 98 remaining implementation findings have one owner phase, impact, required correction and closure verification. Seven Phase 0 documentation/audit findings are verified and closed. D-015–D-024 are accepted. Phase 1 is queued, not started. PR #92 remains draft until the e6acb1d source baseline is integrated or source claims are reconciled against main.

### Latest verification evidence
- CI run #47894059378 on e6acb1d: verify job passed; Playwright 50 passed and 1 failed.
- Failure: Goals progress browser test expected 5 / 10 pages but received 0 / 10 pages. The Playwright artifact proves the progress record was saved and appeared in history, but its 2026-12-07 date was excluded by the Goal's 2026-12-08 start-date filter. The browser timezone changed to UTC after the Goal form initialized with an Asia/Kolkata fallback; see AUD-011.
- Lint: 20 warnings, 0 errors.
- Unit tests: passed.
- Production build: passed; App chunk 647.96 KB minified / 196.04 KB gzip, above the 500 KB warning threshold.
- Firestore emulator regressions passed: owner isolation, backup/restore, Node path repair, Page lifecycle and shared-record contracts.
- Six @phase3 Playwright tests are excluded from the standard CI E2E run.
- Scheduled Cloud Smoke run #47835617456 passed on main SHA 1aa2fbf. It does not prove the exact deployed source SHA.
- No local working-tree state was available through the GitHub connection. No production data, rules or Hosting deployment was changed.
- The 2026-12-09 audit continuation changed planning documentation only. No application code, dependencies, Firestore rules, production data or deployment changed; no new local test/lint/build run was performed.

### Highest-priority audit findings
1. Duplicate Page Builder controls in Settings and Pages.
2. Duplicate preference editors in Settings and System Settings write overlapping values to the same user config.
3. Onboarding visibly labels the optional first item as a Page (the older contrary audit note was a false positive), but marks the profile complete before config/first-Page writes finish; Gate exits setup on profile existence. This is a confirmed partial-failure defect (AUD-028).
4. Legacy specialist routes and old MODULES metadata coexist with the fixed navigation and Tool Registry.
5. PageCapabilityRuntime is a large multi-tool component; lib/data.js remains a legacy data gateway beside newer repositories.
6. Latest Goals progress E2E regression is open; the Activity write succeeds, but timezone-inconsistent date initialization causes the aggregate to exclude the entry (AUD-011).
7. Four high production dependency advisories remain unresolved; do not force the Firebase downgrade suggested by npm audit. CI verify also tests a preview lockfile (Firebase 12.19.0) while E2E uses the committed lockfile (12.18.0); see AUD-013.
8. Dashboard date helpers do not consistently use configured locale/time zone.
9. Expired-trash cleanup is triggered from both the authenticated route Gate and Settings.
10. Page-scoped Activity reads do not apply the optional limit/sinceDate server-side.
11. Permanent deletion of a Page subtree larger than 400 documents may strand descendants if a later chunk fails, because the root is deleted first.
12. Dashboard widget configuration can retain Page IDs after Page deletion; Calendar and Dashboard use different deadline sources.
13. Node archive/restore is the approved first-release lifecycle under D-015; Node Trash and permanent deletion are out of scope (AUD-027).
14. Onboarding can exit before preferences/first Page persist because profile completion is written first (AUD-028).
15. Legacy Tasks/Focus/Fitness imports can create duplicate Activity records when repeated into a second Page (AUD-029).
16. Date-sensitive screens can initialize before configured timezone hydration; date helpers, reminder recurrence, Calendar grids, Hijri conversion and Dashboard labels still use device-local timezone/locale in several paths (AUD-030).
17. Page and Page-scoped Node creation lack stable attempt IDs and can duplicate after an ambiguous successful write (AUD-031).
18. A child Page marked visible is not rendered if its parent is hidden from navigation (AUD-032).
19. Settings duplicates preference editors and Page Builder functionality already owned by System Preferences and Pages (AUD-033).
20. Task “Reminder” is actually completion-driven recurrence; Habit reminder time has no delivery mechanism or defined notification scope (AUD-034).
21. Focus Sessions implement only a short break and omit the required long-break cycle (AUD-035).
22. Universal core Nodes cannot be archived/restored from the Page/Node UI; only legacy Study Nodes expose controls (AUD-036).
23. Legacy Habits/Pomodoro/Exercise routes remain writable after migration into Activity, allowing data divergence (AUD-037).
24. Study migration still creates Nodes in the separate legacy `study` namespace rather than universal `core` Nodes (AUD-038).
25. Focus and legacy Pomodoro countdowns use interval decrements and can drift when the browser throttles background timers (AUD-039).
26. Firebase email/password authentication has no in-product password recovery flow (AUD-040).
27. The initial App/shared chunk is 647.96 KB minified despite existing route-level React.lazy imports; its actual dependency composition still needs profiling (AUD-041).
28. Restoring a parent Page also restores independently trashed descendants because restorePage clears every descendant trash marker (AUD-043).
29. Dashboard listeners and config reads can fail without visible per-source loading/error/retry feedback, making failed reads look like empty data (AUD-044).
30. Onboarding's first-Page input label is correct, but the final-step subtitle still says “first node” and the explanatory card uses “Workspace” terminology (AUD-020).
31. The original ownership matrix assigned shared Firebase initialization, preferences and date/timezone contracts to Authentication or Feature Modules; these are now reassigned to Phase 1 before dependent work (AUD-045).
32. Goal/custom Activity and user-defined capability creation still use auto-ID writes; retry after an ambiguous successful write can create duplicates (AUD-046).
33. Node/Page field schemas expose File and Duration types that the three value editors do not implement consistently; File storage does not exist (AUD-047).
34. Sidebar active-state matching fails on embedded Tool View routes, and nested search results remain hidden beneath collapsed ancestors; PR #91 removes the extra Page-tree top gap but still needs visual acceptance (AUD-048).
35. AuthProvider does not clear the old user before validating a changed UID; stale Dashboard/Calendar/Study/Tool/Node/Page and legacy-route state can remain visible, and ToolLauncher can write the previous account's defaults into the new account (AUD-049).
36. Dashboard uses a single 90-day/2,000-record Activity result for active Task totals and habit streaks, omitting older open Tasks and truncating long streaks (AUD-050).
37. System Preferences lists Urdu, Hindi, Arabic, Telugu and Bengali without the partial-translation qualifiers defined in LANGUAGE_OPTIONS/design.md, although most feature copy remains English (AUD-051).
38. The product blueprint/memory specify Asia/Kolkata as the default timezone, but preferences.js defaults to the device timezone; the accepted D-020 policy is device-detected timezone for new accounts with Asia/Kolkata fallback; implementation alignment remains open (AUD-052).
39. High-contrast mode changes only card/input borders and density changes only card padding, despite system-wide accessibility/presentation controls (AUD-053).
40. SystemPreferences normalizes each keystroke, preventing reliable manual entry of timezone/locale/greeting text, and remote config snapshots can overwrite unsaved drafts (AUD-054).
41. Node update/archive/restore/reparent mutations commit separately from their activity-log writes; a failed log can make a committed change appear failed and produce duplicate or missing history on retry (AUD-055).
42. Backup restore checks a 6 MiB transaction budget but not Firestore's 1 MiB document limit; an oversized record can cause a partially applied restore that fails on every retry (AUD-056).
43. Production smoke tests collect console/request/HTTP diagnostics but ignore them on the success path, so application-critical request failures can pass the smoke gate (AUD-057).
44. `.gitignore` does not exclude standard Vite mode files such as `.env.production`; no real environment file is currently tracked, but accidental secret commits are not fully guarded (AUD-058).
45. `updateUserCapability()` can persist an empty custom-capability name, although creation rejects it; the update path needs equivalent validation (AUD-059).
46. Hosting preflight validates `.env` but not Vite's higher-precedence production-mode files, so the Firebase project checked may differ from the one embedded in the build (AUD-060).
47. Backup export reads collections and Node subcollections through independent snapshots, so concurrent changes can produce a mixed-time backup (AUD-061).
48. Habit streak calculation caps at 520 periods even when all check-ins are loaded, under-reporting daily streaks longer than 520 days (AUD-062).
49. Habit creation generates a fresh Activity ID on every retry, so an ambiguous committed write can create duplicate Habits (AUD-063).
50. Backup restore does not rehydrate JSON-serialized Firestore Timestamp values, so restored timestamp fields can become ordinary maps (AUD-064).
51. Timetable activation rewrites all Timetables in one batch and fails when the collection reaches Firestore's 500-write limit (AUD-065).
52. Dashboard and Timetables read the entire date-keyed completion history although both only use today's record (AUD-066).
53. Custom Capability runtime renders typed fields as plain text and does not enforce required fields (AUD-067).
54. Tool Launcher can save registry defaults before its initial settings snapshot, overwriting persisted defaults during slow/failed reads (AUD-069).
55. Standalone/Page Tool runtimes mount before saved settings hydrate; the later Focus configuration snapshot can silently reset an active timer (AUD-070).
56. Dashboard Page/Node capability bindings display metadata placeholders rather than the selected capability's live data (AUD-071).
57. Dashboard reads complete legacy deadlines/reminders/Timetables/Pomodoro/Exercise/Habit collections for widgets that mainly need bounded current/upcoming data (AUD-072).
58. Settings and every Habits runtime can download all legacy collections solely to display migration counts (AUD-088).
59. NodeDetail snapshot hydration can discard another open Node editor's unsaved draft (AUD-089).
60. Native Node fields and custom-capability fields keep independent stale copies of the same dated values document and can overwrite each other (AUD-090).
61. Study performs one dated Node-value read per active leaf and repeats all reads after any Node snapshot (AUD-091).
62. Calendar downloads all Reminder records and broad 365-day Activity history before filtering client-side; recovered subscription errors also remain visible until manual retry (AUD-092).
63. Pages editor snapshot hydration can discard unsaved Page configuration drafts without a dirty-state guard (AUD-094).
64. TimePicker rounds valid non-five-minute timetable values and can wrap 60 minutes without carrying the hour (AUD-095).
65. Focus, Time Tracking and legacy Pomodoro active sessions are held only in component state until completion and can be lost on route change/reload (AUD-096).
66. Custom capability records can be written but have no Page history/edit/archive management surface (AUD-097).
67. Focus Task association query limits the mixed Activity collection to 500 before filtering to Tasks, which can omit older Tasks (AUD-098).
68. Time Tracking accepts zero/negative manual durations and Focus break duration is not clamped at the handler boundary (AUD-099).
69. Node progress-domain tests exist as a manual script but are excluded from npm test and CI; its assertion label is stale (AUD-100).
70. Production-smoke workflow uses Node 22 while primary CI uses Node 24, creating runtime verification drift (AUD-101).
71. E2E scripts require a transient undeclared Playwright dependency and local emulator setup not documented from a clean checkout (AUD-102).
72. Firebase Hosting has no explicit, verified application security-header policy or production smoke assertions (AUD-103).
73. Permanent deletion of a Page subtree larger than 400 Pages can commit the root deletion in the first batch and strand descendants if a later Page-document batch fails; root-based retry then cannot find the deleted root (AUD-104).
74. PRD, rules.md and design.md Page/Settings ownership wording has been corrected; verify cross-document consistency before closing the finding (AUD-105).
75. PRD capability examples and the Timetables scope qualifier have been corrected; verify cross-document consistency before closing the finding (AUD-106).
76. CLAUDE.md misclassified the legacy app-module registry, implied obsolete config/main module toggles, overstated Analytics storage and Calendar's Hijri grid, and misdescribed Settings, Academics and ComingSoon route status; its architecture/navigation/file map is corrected (AUD-107).
77. UserPage replaces local Page field values on every Firestore Page snapshot without checking for dirty edits, so another tab's Page metadata/config change can silently discard unsaved field values (AUD-108).
78. AUD-109 was withdrawn as a duplicate of AUD-086; its onboarding/Settings selector and E2E coverage evidence has been merged into the existing primary-Hijri Calendar finding.
79. The same built-in feature key can be enabled as a Page capability and placed as a Tool View on the same Page, creating potentially duplicate surfaces; accepted D-022 prohibits same-key duplicate capability/Tool View surfaces; implementation remains open.
80. The primary-Hijri selector/grid mismatch remains tracked under AUD-086; accepted D-023 keeps the Gregorian grid primary and disables primary-Hijri selection until a true grid is verified.
81. Neither GitHub Actions workflow declares least-privilege GITHUB_TOKEN permissions; current effective token scope depends on repository defaults (AUD-110).

### Next action
Validate the 105-row correction index against the detailed evidence, complete the final active-document/link consistency scan, and record the formal Phase 0 exit decision. The 150-file ownership inventory and 70-file PR #91 allocation have been independently revalidated; D-015–D-024 are accepted. Carry AUD-104 into Phase 7 deletion-recovery acceptance; do not change lifecycle code during Phase 0. AUD-049 is a P1 account-isolation defect; obtain explicit authorization before changing the Firebase Auth session boundary. Do not start Phase 1 or feature implementation before Phase 0 passes.

---

## 2026-12-07 — Page creation checklist implementation

- Create Page previously accepted only a name/icon and persisted an empty Page; users had to open its editor and find the Capabilities section to choose features.
- Added optional progressive-disclosure “Choose Page features” checklists to root Page creation and both child-Page creation entry points. They use existing built-in and user-defined capability definitions; no selection still creates a blank Page. The selection draft resets on account changes.
- `src/data/pages.js` now accepts optional normalized initial config; `src/pages/Pages.jsx` persists the selected capabilities; `scripts/test-pageLifecycle-data.mjs` now asserts selected capabilities persist and navigation remains opt-in.
- Updated `prd.md`, `design.md`, `CHANGELOG.md` and the continuous audit ledger. Verification is pending on the current PR head.
- Separate audit lead AUD-006 tracks the distinction between dedicated Page capability sections and embedded Tool views; no model or record behavior has been removed. AUD-007 records duplicate Page creation/editing controls in Settings despite Pages being the canonical Page Builder; consolidation is being traced before any controls are removed.

---

## 2026-12-07 — Sidebar navigation consistency correction

- Inspected the live sidebar implementation and confirmed an extra `pt-1` wrapper padding above user-created Pages, in addition to the parent navigation's normal row spacing.
- Removed that redundant padding in `src/components/Sidebar.jsx` (commit `cfb74d29e0e1e472e06f914be42d5ee15c5cdd3d`). Page visibility, hierarchy, ordering and Firestore data are unchanged.
- Added the consistent-navigation rule to `design.md` and recorded AUD-004 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`.
- **Verification pending:** browser visual check and current-head CI. Do not mark AUD-004 verified until those checks pass.
- Product audit also confirms that Page capabilities already exist in the post-create editor, but the create form currently asks only for icon/name and creates an empty Page immediately. The intended choose-capabilities-during-creation flow is not yet implemented; evaluate a progressive creation flow that preserves empty Pages and avoids forcing advanced configuration on every user.

---

## 2026-12-07 — Continuous product audit established

- Established `docs/CONTINUOUS_PRODUCT_AUDIT.md` as the ongoing audit register for product vision, architecture, every frontend/backend file, security, data integrity, tests, accessibility/localization, performance, documentation and release readiness. The 167-path recursive repository inventory is complete; line-by-line file review is explicitly **in progress**, not complete.
- Initial document comparison found stale Node-first / Workspace wording in `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md`. Accepted decision D-002, `prd.md`, `architecture.md` and `PRODUCT_DIRECTION.md` already establish separate Page and Node hierarchies; the older blueprint now carries an explicit supersession note. No owner decision or data migration is required for this settled distinction.
- Audit and blueprint documentation commits: `7710d438`, `a078c320`, `c56d0d1`. Application code, Firestore rules, production data, dependencies and deployment were not changed by this audit setup.
- Baseline implementation head remains `b5df690df8fde1c5259600ce691e13f2671e7292`; exact-head GitHub Actions run ID `47834411513` passed verify and E2E. The audit documentation commits are newer and require their own branch/CI status check.
- Phase 2 order remains P2B → P2C → P2D; Phase 3 remains frozen until Phase 2 exit. The audit runs alongside implementation and does not change that order.
- Next: reconcile remaining product/architecture/design/rules wording; inspect auth, Firestore rules and data-access contracts; then review every route/component and backend module in recorded file-level batches. Update this status and the audit ledger with evidence as each batch is completed.

---

## 2026-12-07 — P2A complete; P2B is next

- Repository: `mdanasaaq-design/FocusOS`; default branch `main` at `1aa2fbf98318c362febf6a767aa2597ab32ab436`; active branch `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged. Verified code head: `1e8e6c36bdfb81f37fa5b7629ba7049356366854`.
- **P2A (Pages, Nodes, Tools and Tasks) is complete and accepted.** CI run [#47822433992](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47822433992) on exact head `1e8e6c36bdfb81f37fa5b7629ba7049356366854` passed both `verify` and `e2e`: `npm ci`, lint, `npm test`, production build, all five Firestore emulator checks, and **49/49 authenticated Phase 2 Playwright tests in 3.6 minutes**.
- P2A coverage includes Page Builder/runtime save and permission failures; Node CRUD, custom schema/capability validation, hierarchy/reparenting, retry-safe create, archive/restore ordering and values/history; Tool Registry/launcher, duplicate/reorder placements and isolated per-view settings; Task lifecycle, recurrence idempotency, filters/search/sort/group/layout, archive/restore and shared record identity; and the integrated Page/Node/Task journey.
- Node lifecycle contract: a parent cannot be archived while active descendants remain. Descendants are archived first; restoring a parent does not implicitly restore independently archived descendants. Restore remains parent-first and per-Node. This behavior is explicitly covered.
- **Execution order:** P2B is now the sole active package. Complete P2B-01 → P2B-02 → P2B-03, then P2C, then P2D. Phase 3 remains frozen until the full Phase 2 exit gate passes. Existing Phase 3 code in PR #91 is preserved but not expanded.
- Phase 2 is **54% provisional** after the P2A package closeout; this is an implementation-scope estimate, not a test pass rate. Phase 3 remains **25% provisional and inactive**.
- Verification notes deferred to the quality/release gates: lint passed with 19 warnings and 0 errors; the production App chunk is 647.97 KB (above Vite's 500 KB warning threshold); the dependency inventory reports HIGH transitive `@grpc/grpc-js` advisories. The automated fix preview would downgrade Firebase to 9.14.0; no downgrade was applied.
- No Firebase rules, production data, dependency versions, migrations or production deployment were changed. User-PC local verification remains pending.

---

## 2026-12-06 — Repository audit and Phase 2 execution checkpoint

- Audited repository identity, branch/PR state, the complete tracked file inventory (167 entries; 85 source files; 28 test/script files; 26 Markdown documents), repository rules, product/architecture/design contracts, phase plan/checklist, backlog, verification history, Firestore rules, CI workflow and Phase 2 source surfaces.
- Repository: `mdanasaaq-design/FocusOS`; default branch `main` at `1aa2fbf98318c362febf6a767aa2597ab32ab436`; active implementation branch `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged; audited head `ad7e131cfd1aefab023607b3ebf75cc42951c8be`.
- PR #88 is a separate stale draft based on an older main SHA. Its overlapping files must not be merged independently or used to overwrite PR #91 work.
- **Owner execution order:** Phase 2 only, in package order P2A → P2B → P2C → P2D. Phase 3 implementation is frozen/queued until every Phase 2 exit criterion is implemented and verified. Existing Phase 3 changes on PR #91 are preserved but not expanded.
- Phase 2 remains **48% provisional**. This is not an acceptance rate; do not increase it until complete packages pass their documented tests and acceptance checks. Phase 3 remains **25% provisional and inactive**.
- Latest exact-head CI run #1237 on exact code head `ad7e131`: `verify` passed (install, dependency-fix preview/audit inventory, lint, unit/domain tests and production build); all five Firestore emulator/regression steps passed; Phase 2 Playwright passed **46/46** in 3.8 minutes. This verifies the Phase 2 browser suite on that code SHA, not whole-package acceptance; remaining package criteria stay open.
- Firestore rules remain owner-scoped at `users/{uid}/...`; no rules, production data, dependency versions, migrations or deployment were changed by this audit.
- Next: finish P2A package acceptance before starting P2B; do not start P2B until P2A is verified and closed. Continue to fix independent Phase 2 issues without beginning Phase 3.

---

## 2026-12-06 — Phase 2-only execution checkpoint

- Repository: `mdanasaaq-design/FocusOS`; active branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged.
- Latest implementation checkpoint before this audit: `05d2fef2357ba8c92c46f05afe369afac93f13ed`. The repository working tree on the user's PC is not accessible through the GitHub connection; this audit covers the remote branch and its committed files.
- **Execution order (owner direction): Phase 2 must be completed and verified before Phase 3 implementation begins.** Phase 3 work already present from the earlier mixed implementation is frozen; do not add or expand Phase 3 scope while any Phase 2 acceptance item remains open.
- Phase 2 remains provisionally estimated at 48% implementation scope; this is not an acceptance rate. Phase 3 remains provisionally estimated at 25% based on prior partial work and is not the active phase. Recalculate Phase 2 only from package-level evidence; do not count code presence as acceptance.
- **Current browser blocker identified:** CI #1226 passed verify, owner-only rules, backup/restore, Node path repair, Page lifecycle and shared-record emulator checks, but all Playwright cases failed at app startup. The trace records `TypeError: ie is not a constructor` in a generated Firebase core chunk, followed by the app's Startup error screen. The common Sign in locator failure was a symptom, not the root cause.
- **Root-cause fix committed:** `f950a7350e375a5d8548090c4ae7c96cf21d3b20` removes the unsafe custom Firebase-internal chunk splitting and restores Vite's known-good default chunking from `main`. CI #1227 is running against this fix; do not mark the browser gate passed until it completes.
- Next: confirm CI #1227, then finish Phase 2 in dependency order: P2A (Pages/Nodes/Tools/Tasks), P2B (Calendar/Reminders/Timetables), P2C (Focus/Habits/Goals/Fitness/Study-Work), and P2D (Dashboard/cross-feature journeys). Update this status after each verified package.

---

## Current implementation checkpoint — 2026-12-06 (Page lifecycle, analytics and runtime recovery)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged.
- Latest inspected implementation commit: `29b5122`.
- Page archive/restore now operates on the full non-trashed Page subtree; the Archived Pages list exposes only subtree roots. Trash remains distinct and preserves its retention timestamps.
- Analytics range generation now uses timezone-local date keys with UTC date-key arithmetic, preventing host-timezone/DST drift. Added DST-boundary and range-clamping assertions.
- Page Capability Runtime now displays activity/Page subscription errors and retries both listeners rather than leaving the error state hidden.
- Regression corrections are in the branch for Page subtree archive/restore, Tasks placement count, Goal target-reached status, Node archive sequencing and reparent selectors. These corrections are not considered verified until the current Playwright rerun passes.
- CI #47650935139: dependency install, lint, unit/domain tests and production build passed; lint reports 16 warnings and 0 errors. The authenticated emulator/Playwright job is still running at this checkpoint.
- Phase estimates remain provisional at 44% / 18%; no percentage increase is claimed until package acceptance evidence is complete.

---

## Current implementation checkpoint — 2026-12-06 (latest reliability batch)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged.
- Latest implementation commit: `a40d662` (separates profile and preference draft state during Settings retries; prior commits add timetable repair/idempotency, Task/Goal/Fitness/Calendar create idempotency, measurement history validation and association-read recovery).
- New Task, Goal progress, Workout, Measurement, Calendar event and Timetable creation now retain attempt/document IDs across unchanged-form retries. Timetable repair IDs also remain stable across retry.
- Settings read recovery preserves independent profile/preference/Page/Dashboard drafts, waits for profile and config hydration before saving, and clears previous-owner state on account change. Focus/Goals/Fitness associations now have independent retryable errors; Page Activity emits only complete association results.
- Regression tests were added but the latest changes remain unverified. CI #47586643562 on older commit `0d49a6a` passed verify but failed in the shared-record emulator script with a 134 MB RESOURCE_EXHAUSTED stream. CI #47587219826 was queued for prior head `b61670e` and had not completed at last inspection.
- Phase estimates remain provisional at 44% / 18%. Consolidated local PC verification remains pending.

---

## Current implementation checkpoint — 2026-12-06 (Phase 2/3 continued)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged.
- Latest code/test commit: `7bfe8fa` (Timetable malformed placeholder regression; preceding code commits include retry-safe Task/Goal/Fitness/Calendar/Timetable creates, Settings subscription recovery, measurement delta correction and Page Activity query completeness).
- New create paths retain IDs across unchanged-form retries; malformed timetable IDs are repairable only through explicit validated save; measurement history comparisons are chronological and unit-safe.
- Settings and embedded capability surfaces now have broader source-specific read recovery and account-state protection. Regression assertions/browser cases were added but are not locally verified.
- CI #47586643562 (older commit `0d49a6a`) passed verify but failed during the shared-record Firestore emulator test with a gRPC RESOURCE_EXHAUSTED 134 MB message; the remaining emulator scripts before it passed. CI #47587219826 was queued for current head `b61670e` at last check.
- Phase estimates remain provisional at 44% / 18%. Consolidated local PC verification remains pending.

---

## Current implementation checkpoint — 2026-12-06 (Timetable create reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `dcf17e8` (Timetable editor uses a preallocated ID and create-if-missing transaction; repaired entry IDs are retained across unchanged-draft retries).
- Timetable malformed/duplicate IDs are surfaced as repair placeholders; explicit save assigns stable IDs only when time/conflict validation passes. New timetable creation is retry-safe and does not duplicate records or regenerate repaired entry IDs after an ambiguous response.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Timetable data integrity)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `3a75060` (Timetable normalization/validation now separates repairable IDs from invalid time ranges and blocks malformed collections; preceding commits wire the repair flow into Timetables UI).
- Duplicate/missing legacy entry IDs now render as unique repair placeholders, remain ineligible for check-ins and can be assigned fresh stable IDs only through explicit save when the schedule otherwise validates.
- Pure regression assertions are added but unverified. Consolidated local PC verification remains pending. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Task create reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `fdbce1a` (Task and Goal create-attempt signatures remain stable across local date rollover; preceding commit adds retry-safe Task create transaction).
- New Task, Goal progress, Workout, Measurement and Calendar event creation now use retained attempt IDs and create-if-missing transactions to prevent duplicates after ambiguous write responses while preserving distinct intentional actions.
- Settings read recovery preserves unsaved drafts and clears prior-account state on account switch. Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Settings draft and account isolation)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `38afeea` (clears prior-account Settings data on authenticated-user change; preceding commits add read retry, draft preservation and guarded saves).
- Settings retries preserve unsaved preferences, Dashboard and Page drafts. Account switching clears previous-owner Settings data before new subscriptions load. Writes remain blocked when required reads fail.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Settings read recovery)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `9c0dd8c` (Settings capability writes are also guarded when their source subscription fails; preceding commits add independent listener errors, Retry, and config-read save protection).
- Settings now surfaces and retries profile/config/Page/Node/custom-capability subscription failures. Writes requiring unavailable source data are blocked instead of proceeding with stale fallback state.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Fitness history correctness)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `e971744` (authenticated Measurement history regression; implementation fixes chronological/unit-safe deltas).
- Workout and Measurement creation is retry-safe; measurement history compares only against the nearest strictly earlier record with the same unit. Goal progress and Calendar event creates also use retry-safe create-if-missing transactions.
- Pure assertions and browser regressions are added but unverified. Consolidated local PC verification remains pending. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Calendar event reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `13abc1d` (Calendar new-event creation now uses a retained reminder ID and transaction create-if-missing; preceding commit adds the data API).
- Calendar, Goal progress, Workout and Measurement create flows now guard against duplicate records after ambiguous write responses while preserving distinct intentional actions.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Fitness record reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `7adfd71` (authenticated Workout regression verifies repeated identical intentional submissions remain distinct; implementation adds retry-safe transactional creates for Workout and Measurement).
- Goal progress, Workout and Measurement create flows now use retained attempt IDs and Firestore create-if-missing transactions, preventing ambiguous-response retries from double-counting while preserving distinct user actions.
- Pure assertions and browser regressions are added but unverified. Consolidated local PC verification remains pending. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Goals progress reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `61f48bc` (Goals browser coverage distinguishes separate same-value logs; implementation commits add unique progress attempt IDs and transactional create-if-missing).
- Goal progress retries now converge on one Activity record after ambiguous write responses. New intentional logs remain distinct, including repeated same-value logs on the same date.
- Pure ID assertions and browser regression are added but unverified. Consolidated local PC verification remains pending. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (consolidated Phase 2/3 batch)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest code commit: `f885350` (recurring Task E2E selector targets the source occurrence deterministically). Subsequent documentation commits record the current verification boundary and architecture contracts.
- Implemented in this batch: Calendar Page/Node filters and subscription retry; Timetable subscription retry; Page Tool View duplicate/reorder; Node Detail reparent; corrected Study ancestor/descendant parent choices; Study/Node/embedded-runtime/Tool Launcher read retries; idempotent recurring Task generation; malformed capability-key normalization; Calendar dialog keyboard focus handling.
- Regression coverage was added across pure and authenticated browser tests. Latest code has not been verified. Earlier CI #47559913871 passed its verify job at commit `833daa5`, but its E2E job was still running at last inspection and does not cover the current head. Full local PC verification remains deferred. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Node Detail error isolation)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `3ef9edc` (dedicated Node activity history retry; preceded by separate Node/capability error channels).
- Node Detail now keeps Node and custom-capability read errors independent and offers a dedicated activity-history retry action.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Calendar keyboard accessibility)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `c888801` (Calendar dialog keyboard-accessibility browser coverage; preceded by focus trap/restore implementation).
- Calendar event dialog now supports initial focus, Tab/Shift+Tab containment, Escape dismissal and focus restoration to the invoking control.
- Browser coverage is added but unverified. Phase estimates remain provisional at 44% / 18%; consolidated local verification remains pending.

---

## Current implementation checkpoint — 2026-12-06 (capability configuration hardening)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `d6d475a` (pure capability-key normalization assertions; preceding commits wire safe normalization through Page and Node configuration and add custom-capability read retry).
- Capability-key arrays now tolerate malformed entries and duplicates while retaining unknown strings for forward compatibility. Node custom-capability data provides read retry.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (recurring Task idempotency)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `7992193` (recurring Task generation uses a transactional create-if-missing helper); preceding commits add deterministic occurrence IDs and browser coverage.
- Completing a recurring Task now derives a stable next-occurrence ID from the source Task and next due date. Transactional create-if-missing prevents duplicates after ambiguous responses and avoids overwriting an already-created occurrence that the user has edited.
- Pure and browser regressions are added but unverified. Phase estimates remain provisional at 44% / 18%; consolidated local verification remains pending.

---

## Current implementation checkpoint — 2026-12-06 (Tool Launcher read recovery)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `a473f30` (Tool Launcher global-settings subscription retry).
- Tool Launcher now separates read failures from save errors and retries its global-settings listener without discarding local edits or writing data.
- Verification is pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (embedded tool read recovery)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `4687922` (Page Capability Runtime activity/Page association read-error and retry handling).
- Embedded tool views now surface capability activity and Page association listener failures with a shared Retry action. Successful snapshots clear read errors; retry is read-only.
- Implementation is unverified pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Node read recovery)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `1df6a7a` (clears Node activity subscription errors after recovery; preceded by Study/Node Detail read-retry controls).
- Study and Node Detail now provide explicit Retry actions for subscription read failures. Node Detail re-subscribes Node, custom-capability and activity listeners; Study re-subscribes its Node listener. These retries are read-only.
- Verification remains pending the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Study hierarchy correction)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `7c7f601` (browser coverage for moving a nested Node to an ancestor; preceded by the Study parent-choice fix).
- Fixed a Study UI bug that hid valid ancestor destinations and failed to exclude descendants from the parent selector. Study now derives allowed destinations from the actual descendant graph; the data layer still validates all moves and repairs descendant paths.
- Added a nested ancestor-move browser regression. It is unverified pending the consolidated local run. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Node hierarchy controls)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `3999a8a` (preserves move feedback across Firestore snapshots; preceded by Node Detail parent selector/action and browser persistence coverage).
- Node Detail now exposes explicit reparent controls, with same-module/active-parent filtering and descendant exclusion. The data layer remains authoritative for cycle/ancestry validation and descendant path repair; Node values and history remain untouched.
- Browser coverage is extended but unverified. Phase estimates remain provisional at 44% / 18%; full verification remains deferred to the consolidated PC session.

---

## Current implementation checkpoint — 2026-12-06 (Page Tool View placements)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `6edef5f` (corrected the new browser scenario's Tool selector); preceding commits add placement duplication and ordering in Pages.
- Page Tool Views can now be duplicated with a fresh stable ID and moved up/down. Duplicates copy only placement configuration and continue to reference the same tool records.
- Browser coverage has been extended but is unverified. Phase estimates remain provisional at 44% / 18%; full local verification remains deferred to the consolidated PC session.

---

## Current implementation checkpoint — 2026-12-06 (Calendar/Timetable reliability)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commits: `7ad4dcd` (Timetable subscription retry) and `0ab11b0` (Calendar subscription retry), following Calendar filter implementation and regression coverage.
- Calendar supports independent Page/Node filters for events and open Task deadlines. Calendar and Timetables now expose dedicated read-failure alerts and retry their Firestore subscriptions without changing persisted records.
- Pure and browser filter coverage is added; read-retry behavior is not yet browser-verified. Full verification remains deferred to the consolidated local PC session. Phase estimates remain provisional at 44% / 18%.

---

## Current implementation checkpoint — 2026-12-06 (Calendar filters)

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit before this documentation update: `6cfd81e` (Calendar Page/Node filter browser coverage; preceded by filter helper, UI and domain-test commits).
- Calendar now supports independent Page and Node filters across linked events and open Task deadlines; selecting both applies both constraints without mutating records. Pure and browser regression coverage is added but not run yet.
- Full verification remains deferred to the user's consolidated local PC session. Phase 2/3 percentages remain provisional at 44% / 18%; no phase acceptance gate is closed by this implementation alone.

---

## Current implementation checkpoint — 2026-12-06

- Active branch: `work/phase-2-3-mainline-integration`; PR #91 remains draft and unmerged.
- Latest implementation commit: `df1f79f` (Node restore hierarchy validation and regression coverage; preceded by E2E archive selector corrections).
- Latest known CI before these changes: #47541826419, verify passed; browser suite 44 passed / 3 failed. The failures were traced to one undefined Page archive fixture variable and two Study archived-row locator mistakes; fixes are committed but not yet verified.
- New Node lifecycle invariant: a Node cannot be restored while an ancestor remains archived. Restore parent-first. Missing ancestors and cycles fail closed; values/activity remain preserved.
- The user requested implementation-first work and one consolidated local PC verification session. Do not run repeated full CI/test cycles during routine coding; continue independent implementation and clearly label new changes as unverified until the consolidated local run.
- Phase 2/3 percentages remain provisional at 44% / 18% until acceptance criteria are reconciled consistently. Do not imply that these are freshly recalculated figures.

# FocusOS — Project Status

**Last updated:** 2026-12-05  
**Verified application baseline:** `1aa2fbf98318c362febf6a767aa2597ab32ab436`  
**Implementation branch:** `work/phase-2-3-mainline-integration` — draft PR #91; current head `86620b5`; CI #475412 and #475413 verify jobs and all five emulator regressions passed, while both browser suites are still running with the selected-Node wait and scoped archive-row locator fixes. Earlier CI #475395 passed all jobs with 46/46 Playwright and 17 lint warnings / 0 errors.
**Planning:** PR #64 merged; task-level plan and acceptance checklist are on main

This is the current handoff. Historical sections below are retained for traceability only; they do not override this snapshot. The task-level execution sequence is defined by the accelerated plan, phase checklist, and tasks.md.

## Current security risk — 2026-12-05

CI audit reports four high vulnerabilities in production Firebase/Firestore dependencies through the pinned gRPC 1.9.x line. The automated proposed Firebase 9.14.0 fix is a semver-major downgrade and has not been accepted. Evaluate a compatible SDK update or a tested narrow override before changing dependencies; no dependency/lockfile change or deployment was made.

## Current execution state — 2026-12-05

| Phase | Estimate complete | Status | Remaining effort |
|---|---:|---|---:|
| 0 — Audit and scope lock | 100% | Complete | 0 h |
| 1 — Secure foundation and data integrity | 100% | Complete; P1-01–P1-05 verified | 0 h |
| 2 — Integrated product workflows | 48% (provisional) | **Only active phase**; P2A–P2D acceptance remains open; latest Playwright run failed at startup and fix f950a73 is under CI #1227 | Reforecast after each verified package |
| 3 — Product quality and compatibility | 25% (provisional) | **Frozen / queued**; partial implementation already exists in PR #91, but no further Phase 3 work until Phase 2 exit | Reforecast after Phase 2 closes |
| 4 — Release candidate and production verification | 0% | Blocked by prior gates and owner approval | 4–8 h |

**Remaining engineering effort:** not yet reforecast. The earlier 28–50 hour estimate predates the full source-level Phase 2/3 audit and is no longer treated as reliable. Remaining scope will be estimated package by package. Percentages are phase-scope estimates, not a weighted product completion score.

### Latest completed milestone — P2C-02 Habits

P2C-02 — Habits is complete on PR #90. CI #836 passed lint, full unit/domain tests, production build, Firestore emulator regressions and all Playwright browser tests. Verified definition add/edit/archive/restore; daily/weekly/monthly cadence and targets; saved week-start and timezone-safe streak/history; idempotent per-day check-ins; optional reminder configuration; shared stable records between standalone and Page views; and additive legacy import with injected partial-failure/retry and cross-Page association reuse. Original `meta/habitList`, `habitLogs` and legacy `/habits` route remain intact. Reminder delivery remains in the P2B Reminders workflow. This was the 2026-12-05 checkpoint at 44% / 18%; it is superseded by the provisional 48% / 25% snapshot above.

**Latest completed regression:** [CI #47537472785](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47537472785) passed verify, all five emulator regressions and **46/46 Playwright tests**. It verified the Task Priority accessible-name correction, Focus Task/Node association, malformed reminder-date guards, and timetable deletion confirmation/cancel behavior. Newer malformed-timetable normalization and the emulator-test lint cleanup passed the verify job in CI #47538117159; its browser suite is pending. Sidebar navigation subscription error/retry handling is under CI #47538555091.

The verified Node slice now includes schema/tracking editing, required-field validation, built-in/custom capability assignment and configuration, Node presentation independence, dated leaf progress/derived child aggregation, activity history and archive/restore. Calendar events now persist independent Page and Node associations. Tool launcher/settings error handling, timer reset/pause/resume/break transitions and four responsive viewport widths are covered.

### Current next execution

Phase 2 is the only active phase. Complete P2A-01 through P2A-05, then P2B-01 through P2B-03, then P2C-01 through P2C-05, then P2D-01 through P2D-03. Do not start Phase 3 implementation until every Phase 2 exit criterion is verified. Existing partial Phase 3 work on PR #91 is frozen. First resolve and verify the Firebase startup regression; the correction is commit f950a73 and CI #1227 is running. Phase estimates remain provisional and do not close acceptance gates.

### Latest evidence and known gaps

- PR #64 merged the complete task-level plan and 33 work packages.
- PR #67 merged backup/restore emulator coverage; PR #78 added the clean-account restore and association assertions. CI #644 and #667 passed.
- PR #72 merged the Auth/session and Firestore owner-isolation matrix; PR #76 added network-failure UI coverage. CI #656 and #665 passed.
- PR #77 merged authenticated Node lifecycle, cross-owner parent rejection and 451-record failure/retry coverage. CI #666 passed.
- PR #81 merged a Firestore Emulator contract for shared record identity across two Page views and standalone, edit propagation, unassociated records, isolated view configuration and Page/Node hierarchy separation. Main CI #679 passed.
- PR #83 merged the Settings UI legacy v2 warning-before-restore test; CI #680 passed.
- Page lifecycle and shared-record regression scenarios passed in PR #49 CI #516, PR #67 CI #644 and PR #72 CI #656.
- PR #70 merged Task completion/reopen reliability and persistence coverage as bdef475; its broader P2A-04 acceptance remains open.
- Main CI #679 and Cloud Smoke #84 passed on application baseline a47cd8e. Main CI #682 verify/lint/test/build passed on eefc354; browser E2E was still running at the closeout snapshot and Cloud Smoke #85 passed on that application baseline. The later 283fb2f main commit is the docs/Phase 1 closeout; the user's Windows verification passed on 283fb2f.
- Local Windows verification on main 283fb2f: `npm ci`, `npm test` and `npm run build` passed; lint completed with 25 warnings and 0 errors. The install audit reported 11 vulnerabilities (1 critical); detailed advisories still need inspection.
- PR #87 is merged to main as `8024862f392fd21ac9066cc222a0dc1db99d6dcf`; CI #726 passed verify, emulator regression and 24 Playwright tests. P2A-01 remains open only for explicit save-error and permission-state UI verification.
- A full source-level Phase 2/3 audit on main `8024862` estimates Phase 2 at 40% and Phase 3 at 18%. These are acceptance-scope estimates, not code-volume or checklist ratios; partially implemented packages remain open until their gates are verified.
- PR #91 (`work/phase-2-3-mainline-integration`) is based on current main `1aa2fbf`. Exact head `1def93f` passed CI #474911: verify, emulator and all 42 Playwright tests. Verified slices include Node schema/required values/capability configuration/progress/archive restore, Calendar Page+Node associations, Tool launcher, Focus timer transitions and responsive checks. Remaining package acceptance is recorded in the phase checklist; phase estimates remain 44% / 18%.
- PR #89 implements P2C-01 timer reliability: pure countdown updaters, guarded completion effects, stable Firestore session IDs, retry-safe idempotent writes and focused unit tests. CI #818 passed verify, emulator and browser regression; both standalone and Page Focus sessions were persisted exactly once and survived reload. P2C-01 remains partial for failure/retry injection, pause/resume/reset, associations and legacy preservation.
- Production Hosting source SHA and deployed Firestore rules are not independently established.
- No production deployment or production-data operation was performed.

### Current risks

1. Phase 2 feature workflows remain incomplete: Node reparent/subtree lifecycle and error states, Tool placement parity, Tasks residuals, Calendar/Reminder filters/date boundaries, Timetable residuals, Focus retry/association checks and cross-feature integration.
2. Translation catalogue remains partial; language options and Settings copy now state this explicitly. Full feature-copy translation and RTL layout audit remain open.
3. Responsive primary surfaces passed four viewport widths; screen-reader/contrast/touch-target, broader offline/error-state and measured query/performance checks remain.
4. Phase 4 must independently verify production source/rules provenance and obtain owner approval before deployment.
5. Cloud Smoke is not deployment provenance; production source and rules remain unknown.

### Phase 1 closeout

All five Phase 1 work packages have implementation/test evidence merged to main. Backup recovery, Auth/owner isolation, Page lifecycle, Node lifecycle and shared-record/hierarchy invariants were exercised with disposable Firebase Emulator accounts and automated browser tests. No production user data was touched.


## Historical status and verification records

## Verified repository status — 2026-11-24 (Phase 0 reconciliation; local inspection 2026-11-23)

Evidence classes used below: **Source** = read in the repository at the base commit; **Local run** = executed in the inspection session; **GitHub (reported)** = recorded from ChatGPT's independent check of GitHub (supplied to the implementation engineer; not observed directly in this session); **Inference** = reasoned, not demonstrated; **Owner** = needs an owner decision.

**Repository**
- Base commit: `beb203dc228be035b3ea8f69c4038fb351f6fda6` (2026-11-06, "Complete Node path repair recovery verification"). `main` still pointed at this commit when checked on 2026-11-24, and the inspected archive and a read-only clone had zero file differences.

**CI evidence (GitHub, reported)**
- FocusOS CI [run 42239431949](https://github.com/mdanasaaq-design/FocusOS/actions/runs/42239431949) on `beb203d`: **success**. `verify` passed (npm ci, lint, `npm test`, production build). `e2e` passed (Firebase emulator startup, Firestore owner-only rules test, Node path repair failure/retry emulator test, Playwright browser regression tests).
- FocusOS Cloud Smoke Tests [run 43860969078](https://github.com/mdanasaaq-design/FocusOS/actions/runs/43860969078) on `beb203d`: **failure**. npm tests, production build and Playwright installation passed; **Chromium installation failed** and the production website test was **skipped**. This is a runner/browser-installation failure. It is not evidence that the production site passed or failed. **Historical, pre-fix:** the runner was pinned to `ubuntu-24.04` in `c6bd4f0` (F-03); see the post-fix evidence below.
- **Post-fix evidence on `c6bd4f0` (GitHub, reported by ChatGPT's independent check; not observed directly by the implementation engineer):** FocusOS Cloud Smoke Tests run #59 [45370002384](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45370002384): **success**, including Chromium installation and the deployed-website (existing Hosting URL) test. FocusOS CI run #507 [45370002403](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45370002403): **success**.
- CI success is not deployed-production verification. The **deployed Hosting SHA and the deployed Firestore rules are not verified**.

**Local run (Node 22.23.5, which is not the documented standard)**
- `npm ci` passed; `npm run lint` 0 errors and 25 warning diagnostics (the 2026-10-18 records say 24); `npm test` passed; `npm run build` passed with placeholder Firebase env values (the `auth` chunk is 547.63 kB, so the chunk-size warning remains). Emulator and E2E checks were not run locally; CI covers them (above).

**Decisions applied:** Node 24 is the documented standard, matching the primary CI workflow. Cloud Smoke uses Node 22 (audit item REL-06, Phase 1). **Historical (2026-11-24):** it then ran on `ubuntu-latest` and no workflow had been changed; since F-03 (`c6bd4f0`) it runs on `ubuntu-24.04` with Node 22 unchanged. The Node difference has not been shown to cause the pre-fix Chromium installation failure.

**PR #21 (GitHub, reported):** open, not mergeable (merge state DIRTY). Head `01ee6657caef719ec898a6efd672af9088ab766e`, base `a8541fd5391272c845fecef6b973b8a56d553b02`, 66 commits, 23 files changed, +1172/−82. It is not to be merged wholesale; it stays open for commit-by-commit review and selective triage. It is outside this documentation change.

**Audit backlog (not implemented by this change)**

F-01 is this documentation reconciliation and F-02 is PR #21 above. F-03 to F-14 stay separate backlog items.

| ID | Item | Evidence class | Owner input |
|---|---|---|---|
| F-03 | Cloud Smoke job failed at Chromium installation on `beb203d` (run 43860969078, historical) while `production-smoke.yml` used `ubuntu-latest` and Node 22. **Resolved and merged:** base commit `c6bd4f0` ("fix(ci): pin cloud smoke runner to Ubuntu 24.04") sets `runs-on: ubuntu-24.04`; Node 22 is unchanged. **Post-fix evidence on `c6bd4f0` (reported):** Cloud Smoke run #59 [45370002384](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45370002384) succeeded, including Chromium installation and the deployed-website test; CI run #507 [45370002403](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45370002403) succeeded. A Cloud Smoke run does not deploy source and does not verify the deployed Hosting SHA or Firestore rules. | Pre-fix failure: GitHub (reported). Workflow setting: Source. Post-fix runs: GitHub (reported) | None for F-03; the Node 22 versus 24 decision (REL-06) and Phase 1 deployed-SHA/rules verification stay open |
| F-04 | Page lifecycle recovery and reference-integrity test gaps (`src/application/pageLifecycle.js`); a top-level `habits` writer was not found. **Update 2026-11-25:** failure-injection, shape-tolerant legacy-association, Page reorder and reparent, Node reparent and 30-day Trash tests added (fixture-backed; passing locally; CI pending; contract-level retry asserted for all 11 collections, data-level retry at three representative points). Not complete: no emulator-backed F-04 test exists, and none of the emulator suites was run in the authoring environment. See `CURRENT_VERIFICATION.md`. | Test gaps: Source and checklist. `habits` writer: unverified | No |
| F-05 | Export omits `config/tools`, `weightLogs`, `prayerLogs`, `meta`, `subjects`, `tasks`, `studyPrograms`, `studySubjects`, `studyContents`, `migrations` (`src/data/export.js`) | Source | No |
| F-06 | Legacy migration writes its completion marker only after all rows, with random document IDs (`src/data/legacyMigration.js`) | Source. Duplicates after a partial failure: Inference (not executed) | No |
| F-07 | Calendar shows events only on their stored date and does not use `occursOnDate` (`src/pages/Calendar.jsx`) | Source. Not executed in a browser | No |
| F-08 | Language selector (34 options), preference normalization (3) and translations (6) disagree | Source | Owner: language policy |
| F-09 | `weekStartsOn` is stored but never read; the month grid is Sunday-first (`src/lib/dates.js`) | Source | No |
| F-10 | Legacy redirect uses the literal `/pages/node/:nodeId` (`src/App.jsx:68`) | Source. Resulting behavior: Inference | No |
| F-11 | Timer completion runs inside a state updater (`src/pages/Pomodoro.jsx`, `src/components/PageCapabilityRuntime.jsx`) | Source. Duplicate records: Inference (not executed) | No |
| F-12 | Page-scoped activity queries apply date and count limits only in the client (`src/data/capabilityActivity.js`) | Source. Cost impact: Inference | Approve any index deploy |
| F-13 | Node update validation is weaker than create (`src/data/nodes.js`) | Source | No |
| F-14 | `scripts/test-nodeValidation.mjs` fails one assertion and, with `scripts/test-progress.mjs`, is not run by `npm test` or CI | Local run and Source | No |

**Owner decisions pending (recorded, not resolved)**
1. Capabilities versus Nodes: `memory.md` locked decision 5 ("Capabilities attach to Nodes") versus `rules.md` section 1, item 7 ("Capabilities must remain separate from Nodes").
2. Page navigation default: the 2026-09-30 decision says sidebar visibility is opt-in; source creates new Pages with `showInNavigation: true`.
3. Page creation surface: Pages are created and configured in `/pages` and also in `/settings/configuration`.
4. PR #21 direction, including whether a specialized `tasks` collection becomes the primary Task store.

**Phase 0 still open:** the PR #21 commit-by-commit triage record and the FOS-001 to FOS-038 disposition map. Checklist boxes are not ticked by this documentation change.

## Current repository status — 2026-10-18

- Phase 0 plan merged as `a0496ae`; Phase 1 baseline docs merged as `6c52a22`. Main CI and configured cloud smoke passed on the Phase 0 merge commit. The live deployed SHA and deployed Firestore rules remain unverified.
- Phase 2A (Page-linked record preservation) merged as `07935d4`; final PR CI passed, including emulator-backed E2E for all known top-level record families and Node history/value preservation. Current Tasks storage remains generic `activity`; the `tasks` collection check is defensive.
- Phase 2B (Node path repair and chunked hierarchy writes) merged via PR #40. The `audit/node-path-repair-retry` branch extracts shared chunk execution for repair/reparent writes and adds deterministic injected failure/retry coverage. This test seam does not prove actual Firestore emulator recovery; that gate remains open until branch CI and a real data-layer failure injection pass. **Superseded:** see "Phase 2B — Node hierarchy and recovery (2026-11-06)" below.
- Product UX alignment from stale PR #8 was reimplemented and merged via PR #43 (`b7b5260`). PR-head CI [run 39126690766](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39126690766) passed `verify` and emulator-backed `e2e`; no production deployment was included. Post-merge main CI was still running at this update; Cloud Smoke [run 39126957655](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39126957655) passed against the existing site.

- Phase 0 plan merged into `main` as [`a0496ae27bac65c28e93d850489feeba05a66240`](https://github.com/mdanasaaq-design/FocusOS/commit/a0496ae27bac65c28e93d850489feeba05a66240) via PR #36; both PR CI runs passed.
- Main CI [run 39115347759](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39115347759) passed both `verify` and emulator-backed `e2e` jobs. Cloud smoke [run 39115347777](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39115347777) passed, including its deployed-website smoke test.
- PR #33 (Page reference safety), #34 (repository rules/docs), and #35 (Page E2E/docs alignment) are merged.
- Permanent Page-subtree deletion detaches references from Nodes, legacy activity, and specialist Tasks before deleting Page documents; specialist records and associations to surviving Pages are intended to remain.
- The current source revision is **not confirmed deployed** to Firebase Hosting. The successful smoke workflow tests the existing deployed URL and does not deploy source.
- PR #43 adds source-level UX corrections: the live clock is outside the Dashboard widget grid, Calendar selected-day details are visible, Task priority is explicit, Task estimates are optional, and Habit reminder time is required. CI verified the PR head; no production deployment was performed.
- Open stale-work item requiring triage: PR #21. PR #8 was closed as superseded after its useful UX changes were reimplemented in PR #43; PR #14 is also closed, and issue #7 is closed. Do not merge PR #21 without comparing its unique changes against current main.
- Current phase: Phase 1 remains incomplete — source CI baseline and existing-site smoke are observed, but production deployment SHA and deployed Firestore rules remain unverified because no deployment-provenance evidence is available through the inspected GitHub workflows/API. Do not deploy merely to force a match.

## Current status summary

| Area | Status | Next action |
|---|---|---|
| Tool Registry, launcher, Page tool-view placements, global defaults | Implemented foundation; broader parity incomplete | Inventory actual runtime and record model for every tool |
| Task views and specialist Task storage/migration | Partially implemented; CI coverage exists | Verify migration edge cases and define migration contracts for other tools |
| Page lifecycle and Task reference cleanup | Implemented and CI-verified | Expand Node/history/other-record preservation coverage |
| Page and Node hierarchy integrity | Domain safeguards exist | Verify emulator-backed edge cases, path repair and partial-write recovery |
| Firestore owner-only rules | Emulator-verified in recent CI | Verify deployed rules match intended repository rules |
| Automated CI | PR #43 head and post-merge main CI passed `verify` and emulator-backed `e2e` | Keep full CI as phase/release gate |
| Production deployment provenance | Unverified for audited main SHA | Establish exact deployed revision before release claims |
| Mobile/accessibility/localization | Partial remediation; broad verification outstanding | Execute responsive and accessibility matrix |
| Specialist collection migration | Tasks foundation only; other models remain mixed/legacy | Inventory and migrate one domain at a time, reversibly |
| Awwab | Deferred | Revisit only after stable permission-checked domain APIs |

## Planning documents

- `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md` — findings register, confidence/status distinctions, dependencies, and Phase 0–9 plan.
- `docs/PHASE_EXECUTION_CHECKLIST.md` — concrete exit gates for each phase.
- `CURRENT_VERIFICATION.md` — evidence and release/deployment facts.
- `tasks.md` — implementation backlog.
- `docs/DECISIONS.md` — durable product/architecture/process decisions.
- `CHANGELOG.md` — meaningful changes, including this documentation-only planning update.

---

## Architecture foundation (2026-09-03) — READ THIS FIRST

FocusOS's direction changed: it is no longer a fixed student-productivity
app but a customizable personal operating system (see CLAUDE.md's "What
this project is"). This followed a multi-round architecture design
process and an audit of a commit (`99fb1ca`, "feat: implement study
pomodoro and exercise modules") that had built Study/Work, Pomodoro, and
Exercise using the *old* architectural assumption (a fixed
`studyPrograms → studySubjects → studyContents` schema) because that old
assumption was still what `CLAUDE.md` documented at the time — this was
not a mistake by whoever built it, it was a documentation gap. This
session corrects that gap and lays the foundation for the real rebuild.

**What this session did:**
1. Removed the unconditional, automatic `migrateAcademicsToStudy()` call
   from `App.jsx`'s login/startup flow (`Gate`). It ran on every login
   with no user consent and wrote hardcoded labels ("B.Tech", "(Backlog)",
   "(Sem 5)") into new documents. The function itself was renamed to
   `migrateAcademicsToStudy_DISABLED_DO_NOT_CALL` in `src/lib/data.js` and
   heavily commented — kept as a reference for what NOT to do, not deleted,
   in case any of its logic is useful to look at when building the real
   import feature later.
2. Added `src/domain/progress.js` and `src/domain/nodeTree.js` — pure,
   `node`-testable contracts for the generic node hierarchy and progress
   calculation (see CLAUDE.md "Generic node system"). Verified with
   `scripts/test-progress.mjs` and `scripts/test-nodeTree.mjs` — all
   passing (41 assertions total).
3. Added `src/modules/registry.js` — the closed, FocusOS-controlled list
   of toggleable capabilities. Metadata only; not yet wired into
   `Sidebar.jsx` or `Dashboard.jsx`.
4. Corrected `CLAUDE.md` throughout — removed the stale "Study Program →
   Subject → Content" instruction, added the locked architecture
   decisions (generic nodes, module registry, configuration, layering
   direction), corrected the architecture map and data model sections to
   match what's actually in the repo.

**What this session deliberately did NOT do** (out of scope for this
pass — see "Next Task" below for who does this and when):
- Did not build `src/data/nodes.js` (Firestore CRUD for `nodes`).
- Did not touch `Study.jsx`, `Pomodoro.jsx`, `Exercise.jsx`, or
  `Dashboard.jsx` — all still function exactly as before, on the old
  fixed schema, unchanged and unbroken.
- Did not delete `studyPrograms`/`studySubjects`/`studyContents` or any
  data within them.
- Did not touch `subjects` (Academics data) — never at risk, confirmed
  again this session.
- Did not restore Tasks to navigation — that's a config-driven decision
  pending `config/main` existing (Next Task).
- Did not build `config/main` or wire the module registry into any UI.

**Data risk needing your action, not mine:** if `migrateAcademicsToStudy`
already ran against your real account before this fix (check for
`users/{your-uid}/meta/studyMigrated` in the Firebase console — I don't
have credentials to check this myself), there may already be an
auto-created "B.Tech" `studyPrograms` document with corresponding
`studySubjects`/`studyContents` in your live data. It's inert now (the
function can't run again since it's no longer called), but you should
decide whether to leave it in place (harmless, unused) or delete it
(safe to delete — it's not `subjects`, which is never touched). See
CHANGELOG.md for the full context.

---

## Current stabilization status (2026-10-06)

- [x] Configured timezone is propagated into Page runtime dates and field-value day selection.
- [x] Page activity subscriptions are scoped by `pageId` at the Firestore query layer.
- [x] Composite Firestore index added for Page activity `pageId + date`.
- [x] FocusOS backup export restored to include profile, Pages, activity, Nodes and Node history, capabilities, reminders, timetables, habits, legacy specialist records, and config.
- [x] Accidental literal `\\n` source corruption found in runtime/export files was repaired.
- [x] Page Builder renamed from legacy Workspace module to Pages; /workspace retained only as a compatibility redirect.
- [x] Page Builder capability toggle fixed; unsupported legacy presets removed.
- [x] Node Detail configuration navigation fixed to target the owning Page.
- [x] Dashboard Builder Node capability selector fixed and widget removal added.
- [x] Legacy Settings route, obsolete Settings node query handling, and misnamed StatCard component cleaned up.
- [x] Pomodoro supports both universal `core` nodes and legacy `study` nodes without losing either subscription.
- [x] GitHub CI: lint, tests, and production build pass on the latest `main` commit.
- [x] Active Settings route is `/settings/configuration`; `/settings/legacy` redirects for compatibility.
- [ ] Pull latest main into the local checkout and run the complete current test/lint/build suite.
- [ ] Manually click-test Pages, Dashboard Builder, Settings, Node Detail, Calendar, Timetables and specialist surfaces.
- [ ] Deploy latest main commit to Firebase Hosting and perform production smoke testing.
- [ ] Add Firestore emulator/rules integration tests to CI. (Superseded: emulator-backed rules, Node-repair and Playwright E2E steps are present in `.github/workflows/ci.yml` at `beb203d`.)

## Completed

### Phase 1 (original build)
- [x] React + Vite + Tailwind + Firebase (Auth + Firestore + Hosting) scaffold
- [x] Command Center dashboard (deadlines, task/habit progress rings, streaks)
- [x] Academics: Subjects -> Units -> Notes, Backlog/Sem5 tagging
- [x] Tasks: categorized, due-dated, completed-history view
- [x] Habits: 30-day grid, auto streaks
- [x] Firestore security rules (per-uid isolation)
- [x] Deployed to Firebase Hosting, connected to GitHub

### Phase 2 — Batch 1: Profile, Home rebuild, Sidebar
- [x] First-login profile setup (name capture), Firestore-backed
- [x] Dynamic greeting (no hardcoded name)
- [x] Live configurable clock on Home (24-hour format by default; leading-zero seconds supported)
- [x] Hijri date display (with adjustable offset in Settings)
- [x] Collapsible sidebar (desktop toggle + localStorage persistence),
      mobile drawer
- [x] Settings page (name, Hijri adjustment)

### Phase 2 — Batch 2: Calendar
- [x] Gregorian month-grid calendar with Hijri date under every day
- [x] Month navigation, today highlighted
- [x] Hijri math verified against reference date (1 Muharram 1447 AH ≈ late June 2025)

### Phase 2 — Batch 3: Reminders + Recurrence
- [x] Reminder types: birthday, anniversary, exam, assignment, payment,
      personal, custom
- [x] Recurrence: never/daily/weekly/monthly/yearly, stored as structured
      data (not duplicated documents) — recurrence math unit-tested with
      5 scenarios before shipping
- [x] Calendar day markers (colored dots) for reminders, click-day panel,
      add/edit/delete modal
- [x] "Upcoming" reminders on both Calendar page and Home dashboard

### Phase 2 — Batch 4: Timetable system — CONFIRMED COMPLETE
Verified directly against current code (`src/lib/timetable.js`,
`src/pages/Timetables.jsx`, `src/components/TimePicker.jsx`,
`src/lib/data.js`).
- [x] Timetable creation: any number of named timetables, only one active
      at a time (`setActiveTimetable` batch-deactivates the rest)
- [x] Timetable editor: From / To / Task Name / Duration rows; duration is
      always derived (`entryDuration()`), never manually entered
- [x] Validation: scheduled vs unscheduled minutes out of 24h computed by
      `validateEntries()`; overlapping entries detected and flagged with a
      "Schedule Conflict" warning; gaps allowed
- [x] Completion is date-based history: `timetableCompletions/{date}`,
      keyed `${timetableId}:${entryId}` — not stored on the timetable
      document itself
- [x] Dedicated 12-hour `TimePicker` component for entry rows

New Firestore collections confirmed live:
`users/{uid}/timetables/{id}`, `users/{uid}/timetableCompletions/{date}`.

### Phase 2 — Batch 5A: FocusOS rebrand + Home/Dashboard redesign — CONFIRMED COMPLETE
- [x] Product renamed to "FocusOS" in the Sidebar header (old "Command
      Center" branding removed)
- [x] Dashboard rebuilt around a `StatCard`-based grid: Habits, Timetable
      Follow, Tasks, and a new Namaz (5 daily prayers) tracker
- [x] Namaz tracking added: `prayerLogs/{date}` collection, `PRAYERS`
      constant, `setPrayerLog()` — not previously documented in CLAUDE.md's
      data model section
- [x] Dashboard now also surfaces "Timetable Follow" progress for today's
      active timetable, pulling from `timetableCompletions`

### Phase 2 — Batch 5B: Calendar compaction — CONFIRMED COMPLETE (no prior changelog entry)
No changelog entry exists for this batch; the following is inferred from
reading the current `src/pages/Calendar.jsx` and cannot be attributed to a
specific date.
- [x] Calendar grid uses compact cell sizing (`h-11 sm:h-12`) and small
      text (`text-[11px]` day numbers)
- [x] Two-column layout: month grid + side panel (selected-day detail,
      Upcoming list) fit together without excess whitespace

### Phase 2 — Batch 5C: Timetable UX — CONFIRMED COMPLETE (no prior changelog entry)
No changelog entry exists for this batch; the following is inferred from
reading the current `src/pages/Timetables.jsx`,
`src/components/TimePicker.jsx`, and `src/lib/timetable.js`.
- [x] Dedicated hour/minute/AM-PM `TimePicker` component replacing raw
      time inputs
- [x] Conflict/validation summary bar in the timetable editor: scheduled /
      unscheduled / conflict minutes shown as a segmented progress bar,
      plus inline warning text for conflicts and invalid rows

### Phase 2 — Study/Pomodoro/Exercise — ARCHITECTURE MIGRATION COMPLETE
- [x] Pomodoro retains its feature-specific session history and now links focus sessions to Universal Nodes through `linkedNodeId`.
- [x] Study/Work rebuilt on the generic `nodes` hierarchy with arbitrary nesting and recursive tree management.
- [x] Existing legacy study collections remain untouched as a compatibility/data-preservation fallback.
- [x] Automatic Academics→Study migration remains disabled and is never triggered during login.
- [x] Tasks remain available in their existing Firestore collection but are not forced into navigation; module visibility is configuration-driven.

### Branding
- [x] Logo mark designed (geometric "A" monogram, brass/teal, matches
      progress-ring visual language) — applied to Sidebar, Login,
      ProfileSetup, and favicon.svg
- [x] Removed leftover "Command Center" / old tagline branding from Login
      page (was missed in Batch 1, caught during logo work)

### Infrastructure / process
- [x] Git repo cleaned up and re-established at
      `C:\Users\rexy2\anas-os` (previous folder/history chaos resolved —
      see CHANGELOG.md for what happened)
- [x] Multi-session collaboration docs created (this file, CLAUDE.md, CHANGELOG.md)

### Architecture foundation (2026-09-03) — see full note above
- [x] Automatic Study migration removed from startup flow
- [x] `src/domain/progress.js` — generic progress calculation contract, tested
- [x] `src/domain/nodeTree.js` — generic hierarchy/path contract, tested
- [x] `src/modules/registry.js` — closed module registry (metadata only)
- [x] `CLAUDE.md` corrected to reflect the approved FocusOS architecture

---

## Audit implementation status — FocusOS GPT audit follow-through

The audit implementation pass is complete on branch `fix/page-deletion-integrity`.

- [x] Page deletion removes Page activity, descendant Pages, related Nodes, nested Node activity, and nested Node values with bounded Firestore batches.
- [x] Error feedback was added to the main Page/runtime and legacy specialist write flows touched by the audit.
- [x] Accessibility fixes were added for key search, form, checkbox, and destructive-action controls.
- [x] Shared Page capability activity exists as the canonical activity path for the generic Page runtime while specialist feature-specific collections remain intact.
- [x] Specialist surfaces remain preserved; no feature data was deleted merely to simplify navigation.
- [x] Documentation now reflects that the generic Node data layer exists.
- [x] Local verification completed after the latest pull: `npm run lint` = 0 errors / 13 warnings; `npm run build` = successful.

Known non-blocking limitations remain: the 30-day trash purge is app-triggered rather than server-scheduled, and a full Firestore integration test/emulator has not been added. The legacy Study/Work UI and `config/main` migration remain separate architectural follow-up work rather than being silently replaced during the audit.

## In Progress

Nothing actively in progress.

---

## Known Issues / Bugs

Identified during a documentation-sync inspection on 2026-09-02. Original text is preserved for history. Items 1–4 were re-checked on 2026-11-23 against source at `beb203d` and carry a status note; items 5–8 were not re-verified in that pass.

1. **Case-mismatched Logo import.** `src/components/Sidebar.jsx` imports
   `./Logo`, but the committed file is `src/components/logo.jsx`
   (lowercase). Currently works because it's being built on a
   case-insensitive filesystem (Windows), but is a latent break risk on
   case-sensitive builds/CI/deploy environments.
   **Status 2026-11-23: Resolved (Source).** The file is `src/components/Logo.jsx` and `Sidebar.jsx` imports `./Logo`.
2. **Inconsistent StatCard filename.** `src/components/StartCard.jsx`
   exports a component named `StatCard`. The filename ("Start") doesn't
   match the export name ("Stat") — likely a typo from whenever this file
   was created during the 5A redesign.
   **Status 2026-11-23: Resolved (Source).** The file is `src/components/StatCard.jsx` and `Dashboard.jsx` imports it.
3. **Possible dead code: ProgressRing.** `src/components/ProgressRing.jsx`
   is fully implemented and styled but is not imported anywhere in the
   current codebase. It appears to have been superseded by `StatCard`
   during the Batch 5A dashboard redesign and may now be dead code —
   needs a decision (remove vs. re-use) rather than a silent deletion.
   **Status 2026-11-23: Still open (Source).** `ProgressRing.jsx` is still not imported anywhere in `src/`.
4. **Stale environment reference info.** The "Environment Reference"
   section below previously listed the GitHub repo as
   `github.com/anasarsalan753-dev/anas-command-center`. The actual repo
   is `anasarsalan753-dev/anas-os`. Corrected below.
   **Status 2026-11-23: Superseded.** The current repository is `mdanasaaq-design/FocusOS` (see Environment Reference); the identifiers above are kept only as history.
5. **Study/Work data model needs a full rebuild**, not a patch — see the
   "Study/Pomodoro/Exercise" entry above. Fixed 2-level schema, cannot
   represent required depth.
6. **`studyPrograms`/`studySubjects`/`studyContents` may already contain
   auto-migrated data** if `migrateAcademicsToStudy` ran against the live
   account before this session's fix. Needs a manual check — see
   "Architecture foundation" note above.
7. **Pomodoro's `programId`/`subjectId` fields** are coupled to the
   flawed Study schema (see issue 5) and will need to become
   `linkedNodeId` once Study/Work is rebuilt.
8. **Tasks unrouted.** `Tasks.jsx` and its `data.js` functions are intact
   but not reachable from the UI. Correct fix is a `config/main`-driven
   toggle (once built), not simply re-adding the route/nav link
   unconditionally.

---

## Phase 1 complete (2026-09-03) — Generic Node Data Layer

Account 1 had not yet started `src/data/nodes.js` when it hit its usage
limit. This session (a temporary takeover, per explicit instruction)
implemented it from scratch against the existing, already-tested
`src/domain/nodeTree.js` and `src/domain/progress.js` contracts.

**Added:**
- `src/data/nodes.js` — full Firestore CRUD for `users/{uid}/nodes/{id}`
  and `users/{uid}/nodes/{id}/values/{date}`: `addNode`, `getNode`,
  `updateNode`, `archiveNode`, `deleteNode`, `getNodes`/`subscribeNodes`
  (module + archived filtering), `rootNodes`, `reparentNode` (cycle
  prevention, descendant path updates, cross-module-move prevention),
  `setNodeValue`/`getNodeValue`/`subscribeNodeValue`/`getNodeValueRange`.
  Delegates all hierarchy/path math to `domain/nodeTree.js` and all
  tracking-type validation to the new `data/nodeValidation.js` — does not
  reimplement either.
- `src/data/nodeValidation.js` — pure (`node`-testable) validation split
  out of `nodes.js` specifically for testability: `assertValidModuleKey`,
  `assertValidTracking`, `normalizeTracking`, `isValidNodeName`.
- `scripts/test-nodeValidation.mjs` — 19 assertions, all passing.

**Changed:**
- `src/modules/registry.js` — added `isNodeModule` flag to `MODULES`
  entries (only `study` is currently `true`) and derived
  `NODE_MODULE_KEYS`/`isValidNodeModuleKey()` from it. This was necessary
  to give `nodes.js` a real source of truth for valid node `moduleKey`
  values without creating a second, competing list — `registry.js`'s
  original `MODULES` list is nav-level capabilities (includes
  `pomodoro`, `tasks`, etc.), which is a different, broader set than
  valid node `moduleKey`s; validating against the wrong list would have
  let a node be created with `moduleKey: "pomodoro"`. See the file's
  updated header comment for the full explanation.

**Known, honestly-recorded test gap:** `nodes.js` itself (the actual
Firestore calls) has NOT been executed against a live or emulated
Firestore — there is no test framework or Firestore emulator set up in
this environment, and setting one up was judged out of scope for this
pass. It was verified by: (1) `node --check` (syntax), (2) a temporary,
reverted import into `main.jsx` to confirm Vite's actual build pipeline
resolves the full import chain (`nodeValidation.js` → `domain/nodeTree.js`
+ `domain/progress.js` + `modules/registry.js`, plus `lib/firebase.js` +
`lib/dates.js`) with zero errors, and (3) code review against the
already-tested `nodeTree.js`/`progress.js` contracts it delegates to.
The genuinely pure, extractable parts (moduleKey validation, tracking
validation/normalization, name validation) ARE unit-tested — see
`scripts/test-nodeValidation.mjs`. This mirrors existing project
precedent: `src/lib/data.js` has never had direct unit tests for the
same underlying reason (it also transitively depends on
`import.meta.env` via `lib/firebase.js`); only its pure logic
(`dates.js`, `reminders.js`, `timetable.js`) was ever testable this way.
**A real integration test against Firestore (emulator or a scratch
project) is recommended before `nodes.js` is relied on for anything
user-facing** — flagging this explicitly rather than overstating
confidence.

**Verification performed:** `npm run build` (0 errors, both with and
without a temporary forced import to confirm bundling — see above),
`npx oxlint src/ scripts/` (0 errors, 4 pre-existing warnings, unchanged
from before this session), all 4 test scripts passing
(`test-nodeTree.mjs`, `test-progress.mjs` — both unchanged from last
session and still passing — plus the new `test-nodeValidation.mjs`).

**Explicitly not touched this session** (per instruction — Phase 2+):
`Study.jsx`, `Pomodoro.jsx`, `Exercise.jsx`, `Dashboard.jsx`,
`Sidebar.jsx`, `Tasks.jsx`, `App.jsx`, `config/main`, `firestore.rules`,
any migration/import feature, any UI wiring of the module registry.

---

## Next Task

Follow the current dependency-ordered plan in [`docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and its [phase execution checklist](docs/PHASE_EXECUTION_CHECKLIST.md).

**Reconciled 2026-11-24:** step 1 below is done (audit plan merged as PR #36). Current order: finish Phase 0 (PR #21 triage record, FOS-001 to FOS-038 disposition map), then Phase 1 (deployment provenance and deployed rules, the Cloud Smoke Chromium-installation failure (resolved by the F-03 runner pin; Cloud Smoke run #59 and CI run #507 succeeded on `c6bd4f0`; Phase 1 stays open for the deployed Hosting SHA and deployed Firestore rules) and Node 22 versus 24, lint-warning classification), then the remaining Phase 2 items listed in the checklist. The F-05 to F-14 backlog above needs separate, owner-approved work.

**Immediate next steps after this documentation-only change (original text):**
1. Review and merge the docs-only audit plan.
2. Reconcile stale open PRs #21, #14, #8 and issue #7 against current `main`; preserve useful unique work and do not merge stale branches blindly.
3. Establish the release/deployment/rules baseline (Phase 1).
4. Complete Page/Node/record preservation and recovery coverage (Phase 2).
5. Continue to tool/record architecture and functional workflow phases only after those gates.

No application code, build, or deployment is part of this planning change.

## Environment Reference

- Firebase project: `focusos-7cd08` (alias `default`)
- Live URL: `https://focusos-7cd08.web.app`
- GitHub repo: `github.com/mdanasaaq-design/FocusOS`
- Local project folder: environment-specific; do not assume a fixed path.
- Node.js: 24 is the documented standard (primary CI). Cloud Smoke currently uses Node 22 (Phase 1 item).


## Execution checkpoint — 2026-10-18

- Current main: `b7b5260f2ed899f222376065e347f0725fbda652` after PR #43 merged.
- PR #39 and #40 are merged after successful CI; actual Firestore partial-failure/retry coverage remains open.
- PR #43 product UX alignment is merged. Its head CI [run 39126690766](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39126690766) passed `verify` and emulator-backed `e2e`; post-merge main CI [run 39126957561](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39126957561) passed both `verify` and emulator-backed `e2e`. Cloud Smoke [run 39126957655](https://github.com/mdanasaaq-design/FocusOS/actions/runs/39126957655) passed against the existing site.
- No production deploy was performed. Deployed Hosting source SHA and deployed Firestore rules remain unverified. PR #21 remains open for item-level comparison; PR #8 was closed as superseded.


## Phase 2B — Node hierarchy and recovery (2026-11-06)

**Status: Complete.** PR #45 adds a real Firestore emulator failure/retry test around the actual `repairNodePaths()` data-layer API. It proves a 450-write chunk commits, an injected second chunk fails, the partial persisted state can be read back, and a fresh repair reconciles the remaining stale path without modifying unrelated Node fields. The fast adapter-level failure test remains in the pure Node test suite. CI lint, unit tests, and production build pass; the first emulator run exposed Playwright 1.55 incompatibility with Ubuntu 26.04, so the CI workflow is pinned to Ubuntu 24.04 and revalidation is in progress.

**Scope boundary:** this closes Phase 2B only. Phase 2 overall remains open. **Update 2026-11-25 (F-04):** fixture-backed checks for multi-Page association survival, legacy association formats, Trash retention timestamps and Page reparent/reorder preservation were added; Page reference-detachment failure/retry still needs emulator-backed verification. See `docs/PHASE_EXECUTION_CHECKLIST.md`. No production deploy or release sign-off is implied.


## F-04 / Phase 2 verification checkpoint — 2026-11-27

- PR #49 adds the real Firestore Page lifecycle emulator test and CI step. Its final docs-updated head `19016ca21c51be211e141317957aacb38b715cf1` passed FocusOS CI run #516 ([45992427893](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45992427893)): `verify` and `e2e`, including Firestore rules, Node path repair emulator, Page lifecycle emulator and Playwright browser regression.
- The Page lifecycle emulator test verifies legacy association query shapes, Page reparent/reorder preservation, a real partial detach after an injected batch failure, persisted partial state, retry, and preservation of Node/activity/Habit records and surviving associations.
- **F-04 verification:** complete on PR #49's head; PR merge is pending. **Phase 2:** all listed verification gates now pass on the PR head and will be marked complete after the PR is merged.
- **Phase 1 remains open:** deployed Hosting source SHA and deployed Firestore rules have not been independently verified. No deployment or production-data operation was performed.


## 2026-12-08 — Phase 0 audit batch: Goal regression diagnosis

- Inspected the full relevant Goal runtime and Activity repository paths, preference runtime, date utilities, and the exact Playwright failure artifact for CI run #47894059378.
- Confirmed the progress event is persisted and shown in history. The defect is aggregation: the event is dated 2026-12-07 while the Goal start date is 2026-12-08, so the current date-range filter excludes it.
- Traced the mismatch to Goal date state initializing with the Asia/Kolkata fallback before asynchronous preference hydration applies UTC in CI. Progress logging then uses UTC.
- Added the deterministic correction and regression requirements to AUD-011. Source implementation remains untouched until the owning phase.
- Independently validated the ownership matrix against the exact 150-file Git tree: 150 assignments, 150 unique, zero missing, zero duplicates or extra paths.
- Phase 0 remains active. No Phase 1 implementation, merge, deployment or production data operation was started.


## 2026-12-08 — Phase 0 audit batch: Node lifecycle and onboarding

- Confirmed the Node data layer and UI currently support archive/restore but no permanent deletion or Trash. The PRD requires explicit deletion semantics; no Node deletion policy is approved. Recorded AUD-027 as an owner decision, not an implementation assumption.
- Confirmed ProfileSetup writes `onboardingCompleted: true` before preferences and the optional first Page, while App Gate exits setup as soon as any profile document exists. A later write failure can leave the user in a partially configured app. Recorded AUD-028 for Phase 5.
- No application source, Firestore rules, production data or deployment changed.


## 2026-12-08 — Phase 0 audit batch: CI dependency provenance

- Compared the committed package lock with the exact CI dependency-fix preview artifact. Verify tests against Firebase 12.19.0 / Firestore 4.17.2; E2E tests against Firebase 12.18.0 / Firestore 4.17.1. Both retain @grpc/grpc-js 1.9.16.
- Exact CI audit still reports four high production advisories and suggests a breaking Firebase 9.14.0 downgrade. No package or lockfile change was made.
- Recorded the split dependency graph as AUD-013 for Phase 10 correction. Main verification must use the committed lockfile.


## 2026-12-08 — Phase 0 audit batch: legacy migration and date readiness

- Confirmed cross-Page migration duplication paths for legacy Tasks, Focus sessions and Fitness records. The migration IDs and markers include target Page ID; cross-Page sharing is implemented/tested only for Habits. Recorded AUD-029.
- Reviewed all 19 page modules for date-key calls. PreferenceRuntime applies timezone asynchronously after child mount; several screens do not depend on preference readiness/timeZone, and Dashboard's activity query uses a different timezone source from its displayed current day. Recorded AUD-030.
- Refined the Page lifecycle emulator evidence: existing failure injection covers a two-Page subtree and 403 Activity docs, but failure occurs during reference detachment, not Page-document deletion.


## 2026-12-08 — Phase 0 audit batch: creation retry semantics

- Confirmed root/child Page creation uses auto-generated Firestore IDs with no retained attempt ID. A retry after a committed write with a lost response can create another Page.
- Confirmed Page-scoped Node creation omits `nodeId` and therefore uses the auto-ID path. The Study Node flow already uses stable IDs and has a passing response-loss retry test.
- Recorded AUD-031 for Phase 7. No source code changed.


## 2026-12-08 — Phase 0 audit batch: navigation and Settings UX

- Verified the sidebar spacing correction in PR #91 source: fixed links and custom Page links now share one consistent navigation stack. It remains unmerged and still needs visual browser verification.
- Confirmed visible child Pages are silently omitted when their parent is hidden; record AUD-032 for a clear visibility rule and browser test.
- Confirmed SettingsHub/SystemPreferences and Settings contain overlapping preference controls, while Settings duplicates Page Builder functions already available in Pages. Record AUD-033 for consolidation; no UI code changed.


## 2026-12-08 — Phase 0 audit batch: capability behavior

- Confirmed Task's “Reminder” field is persisted as recurrence and generates a next Task on completion; no notification is delivered. Habit reminder time is stored/displayed only, with no notification delivery module. Record AUD-034 for UX semantics and product scope.
- Confirmed Focus supports only focus and short-break phases; long-break duration and sessions-until-long-break are absent from runtime and Tool Registry config despite the Product Direction requirement. Record AUD-035.
- Verified Measurements already shows change since previous entry and Workout shows recent volume; no gap recorded for those requirements.


## Owner decisions required before Phase 0 exit

The following decisions are recorded as proposals, not accepted product behavior:

- **D-015 / AUD-027 — Node deletion:** archive-only versus 30-day Trash/permanent deletion, including descendants and history retention.
- **D-016 / AUD-034 — Reminder semantics:** Task recurrence label and whether Task/Habit reminder settings should deliver actual notifications or remain display-only.
- **D-017 / AUD-032 — Child Page navigation:** promote a visible child when its parent is hidden, or require visible ancestors and enforce that rule in the editor.

No implementation decision has been made on the owner's behalf.


## 2026-12-08 — Phase 0 audit batch: Node lifecycle and legacy convergence

- Confirmed the Node archive API is exposed only by the legacy Study UI; Page-created core Nodes cannot be archived/restored from their primary surface (AUD-036).
- Confirmed legacy Habits, Pomodoro and Exercise routes remain writable after additive migration into Activity, with no synchronization or deprecation behavior (AUD-037).
- Confirmed Study migration still creates `study` namespace Nodes while universal Page Nodes use `core`; the old MODULES navigation registry is not the active Sidebar source (AUD-038).


## Additional owner decisions required before Phase 0 exit

- **D-018 / AUD-037 — Legacy route compatibility:** decide redirect, read-only or supported dual-write behavior after each data family migrates.
- **D-019 / AUD-038 — Study namespace:** decide whether Study Nodes move into universal `core` while preserving IDs and history, or remain a separately justified namespace.


## 2026-12-08 — Phase 0 audit batch: Focus timer accuracy

- Confirmed Focus timer decrements by interval callback count instead of computing remaining time from an absolute deadline. Background throttling/device sleep can delay completion (AUD-039).
- Time Tracking uses wall-clock elapsed time and is not affected in the same way.
- No source code changed.


## 2026-12-08 — Phase 0 audit batch: authentication recovery

- Confirmed AuthProvider exposes sign-in, account creation and logout only; Login has no Forgot Password flow or password-reset test.
- Recorded AUD-040 for Phase 5. No Firebase Auth settings or production accounts were changed.


## 2026-12-08 — Phase 0 audit batch: initial bundle

- Confirmed App.jsx statically imports every route; CI build emits a 647.96 KB minified / 196.04 KB gzip App chunk and Vite warns above 500 KB.
- Recorded AUD-041 for Phase 4 route-level lazy loading and measurable bundle budgets.


## Additional audit finding — legacy timetable cleanup

- AUD-042 (P2): deleting a Timetable leaves date-keyed completion map entries referencing the deleted timetable. Resolve if Timetables remains supported; preserve/export history if retired.


## 2026-12-21 decision checkpoint

The project owner explicitly delegated the remaining Phase 0 product decisions to the project lead. D-015–D-024 are now accepted in docs/DECISIONS.md and reflected in PRODUCT_DIRECTION.md, prd.md, architecture.md and design.md. D-019 migration is owned by Phase 7; D-024 account recovery is owned by Phase 5. This is documentation and product-definition work only; it does not implement the associated application behavior or close the related audit findings.
