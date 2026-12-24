# FocusOS — Active Execution Backlog

**Execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md  
**File ownership:** docs/FILE_OWNERSHIP_MATRIX.md  
**Current active phase:** Phase 4 — Frontend application foundation (implementation on phase/4-frontend-application-foundation, PR #97; current PR head 9fb1aab; exact-head browser acceptance failed). Phase 3 is complete and merged; Phase 3 correction PR #96 is merged as c1dc9be.
**Last reconciled:** 2026-12-24

Old Phase 0–4 package percentages and task ordering are superseded. Historical package IDs remain traceability references only. Do not calculate an overall completion percentage; report each phase against its own measurable exit criteria.

## Phase 0 — Product definition and repository audit
**Status: Complete — exit gate passed 2026-12-21**

- [x] Verify repository, default branch, integration branch, PR #91 and exact baseline commits.
- [x] Inventory the audited branch tree: 150 tracked files, including 77 files under src/.
- [x] Build a structural import map and identify unreferenced code candidates.
- [x] Create the new sequential roadmap and primary file ownership matrix.
- [x] Identify the latest exact-head CI result and current Goals browser regression.
- [x] Inspect the Playwright artifact and trace the Goals failure to a persisted progress date falling before the Goal start date after timezone preference hydration.
- [x] Complete end-to-end line-by-line review of all 77 tracked src/ files on baseline e6acb1d; record findings in docs/CONTINUOUS_PRODUCT_AUDIT.md.
- [x] Complete the final line-by-line review of all nine unit/domain test files, all 57 E2E declarations, all 16 test/support/config scripts, both workflows, both Playwright configs, production smoke test, and primary Firebase/Vite/Tailwind/PostCSS/Oxlint/public-asset configuration. The generated package-lock was reviewed through dependency-version and npm audit evidence rather than manually line-by-line; no test command was run during this source-review pass.
- [x] Create an initial requirements-to-code-to-test traceability map across the major product domains in docs/CONTINUOUS_PRODUCT_AUDIT.md.
- [x] Complete detailed first-pass requirements/source/test mapping for Pages, Nodes, Tools/capabilities, Calendar/Timetables, Study/Work, Dashboard, Settings, backup, release and authentication/account isolation.
- [x] Map all 14 PRD §14 acceptance criteria to requirement IDs, source areas, evidence and owner phases in docs/CONTINUOUS_PRODUCT_AUDIT.md. Detailed implementation gaps remain explicitly open in their owner phases.
- [x] Assign all 98 active implementation findings to exactly one primary owner phase; verify/close seven Phase 0 findings and withdraw AUD-022, AUD-068 and AUD-109.
- [x] Inventory all active routes, 21 backup collection families, three fixed documents, nested Node values/activity, migration entry points and owner-scoped Firestore boundary in docs/CONTINUOUS_PRODUCT_AUDIT.md.
- [x] Review Page permanent deletion for >400-descendant chunk failure/retry; record confirmed root-first partial-commit defect as AUD-104, including the existing test that codifies root-first deletion order, and add its recovery test to Phase 7 acceptance.
- [x] Record Page deletion/Dashboard widget and Task dueDate/Calendar integration findings with evidence and later owning phases in the continuous audit.
- [x] Allocate all 70 PR #91 changed files to new owner phases; independently match 70/70 changed paths against the ownership matrix. Semantic acceptance and re-porting decisions remain open.
- [x] Correct PRD, rules.md and design.md Settings/Page Builder ownership statements to match PRODUCT_DIRECTION and architecture (AUD-105).
- [x] Align PRD capability families/examples with PRODUCT_DIRECTION: Focus Sessions, record-linked reminders, tracking primitives rather than a generic Tracking tool, no Routines example, and Timetables retained as non-primary compatibility surface under accepted D-018 (AUD-106).
- [x] Correct CLAUDE.md's legacy module/capability registry map, obsolete enabledModules navigation guidance, Analytics storage claim, Calendar Hijri description, Settings duplicate Page controls and Academics/ComingSoon route status against source (AUD-107).
- [x] Record product ownership direction: Pages is the sole Page Builder; Settings owns global configuration. Same-key capability/Tool View duplication is prohibited (D-022); implementation remains assigned to owning phases.
- [x] Resolve legacy route and Timetable first-release disposition: compatibility retained until replacement is verified; Timetables remain non-primary and no further standalone expansion is approved (D-018).
- [x] Resolve Node deletion/Trash/retention: archive/restore only for the first release; no Node Trash or permanent deletion (D-015).
- [x] Trace onboarding completion and confirm the profile-first write can unmount setup before config/first-Page persistence (AUD-028).
- [x] Compare the committed lockfile with the CI dependency-fix artifact; confirm verify and E2E use different dependency graphs and record AUD-013.
- [x] Trace legacy Tasks/Focus/Fitness migration IDs and markers; confirm cross-Page imports can duplicate Activity records (AUD-029).
- [x] Audit date-key call sites across all 19 page modules and confirm timezone readiness gaps (AUD-030).
- [x] Trace Page and Page-scoped Node creation paths; confirm missing stable IDs and missing ambiguous-response tests (AUD-031).
- [x] Verify sidebar spacing correction on source: fixed and custom links share the same spacing stack; PR #91 remains unmerged and visual verification is pending.
- [x] Trace hidden-parent/visible-child sidebar behavior and duplicate Settings/Pages surfaces (AUD-032/AUD-033).
- [x] Resolve visible-child navigation semantics without changing parentId (D-017); implementation and browser verification remain assigned to Phase 2/4.
- [x] Compare Task/Habit reminder behavior and Focus cycle against Product Direction; record recurrence/reminder mismatch and missing long-break cycle (AUD-034/AUD-035).
- [x] Resolve recurrence versus reminder semantics: Repeat is recurrence; reminder time is metadata only until real delivery is implemented (D-016).
- [x] Trace Node archive/restore UI, legacy route writes after migration, and Study/core namespace separation (AUD-036/AUD-037/AUD-038).
- [x] Review authentication entry points and E2E coverage; confirm no password-reset flow exists (AUD-040).
- [x] Recheck App route imports: route modules already use React.lazy; the 647.96 KB initial/shared chunk still requires dependency profiling (AUD-041).
- [x] Compare Focus countdown with Time Tracking wall-clock calculation; confirm background interval drift risk (AUD-039).
- [x] Trace Timetable deletion and completion storage; confirm orphaned completion keys remain (AUD-042).
- [x] Record per-route compatibility dispositions under D-018; verify replacement and migration before any route retirement.
- [x] Confirmed Settings and each Habits runtime can download every legacy collection solely to display migration counts (AUD-088).
- [x] Confirmed Dashboard Page binding excludes user-created `custom:` capabilities and built-in Page/Node widgets render metadata placeholders rather than selected capability data (AUD-071).
- [x] Confirmed Node detail snapshot hydration can discard another open editor's dirty draft (AUD-089).
- [x] Confirmed native Node fields and custom-capability fields maintain independent copies of one dated values document and can overwrite one another (AUD-090).
- [x] Confirmed Study progress loads one dated Node values document per active leaf and repeats the full set after Node snapshots (AUD-091).
- [x] Confirmed Calendar subscribes to all Reminder records and broad 365-day Activity history before filtering client-side (AUD-092).
- [x] Reviewed Calendar and legacy specialist route implementations against D-018; accepted route dispositions are recorded; replacement verification remains in owning phases.
- [x] Confirmed Pages editor snapshot hydration can discard unsaved configuration drafts when selectedPage object changes (AUD-094).
- [x] Confirmed Page runtime field values are reset on every Page document snapshot without a dirty-state guard, allowing cross-tab metadata/config changes to discard unsaved field edits (AUD-108).
- [x] Merged the additional primary-Hijri selector and E2E evidence into existing AUD-086; withdrew duplicate AUD-109. Phase 4 acceptance remains tracked under AUD-086.
- [x] Resolve first-release calendar policy: Gregorian primary grid with secondary Hijri; disable primary Hijri selection until a true grid is verified (D-023).
- [x] Confirmed both GitHub Actions workflows omit explicit least-privilege token permissions; Phase 1 defines the security policy, Phase 10 owns ci.yml implementation and Phase 11 owns production-smoke.yml implementation (AUD-110).
- [x] Confirmed TimePicker rounds valid non-five-minute values and can wrap 60 minutes without carrying the hour (AUD-095).
- [x] Confirmed Focus/Time Tracking/Pomodoro active sessions are component-local until completion and can be lost on unmount/reload (AUD-096).
- [x] Confirmed custom capability records persist but have no Page history/edit/archive management surface (AUD-097).
- [x] Confirmed Focus Task association applies its 500-record limit before filtering to Tasks, which can omit older Tasks (AUD-098).
- [x] Confirmed Time Tracking accepts zero/negative manual durations and Focus break duration is not clamped at the handler boundary (AUD-099).
- [x] Confirmed the Node progress-domain script is excluded from npm test and CI (AUD-100).
- [x] Confirmed production-smoke workflow uses Node 22 while primary CI uses Node 24 (AUD-101).
- [x] Confirmed local E2E scripts require an undeclared transient Playwright dependency and undocumented emulator setup (AUD-102).
- [x] Confirmed Firebase Hosting has no explicit, verified application security-header policy (AUD-103).
- [x] Confirmed Page deletion can remove the root in the first 400-document batch and strand descendants after a later batch failure (AUD-104).
- [x] Confirmed and corrected PRD wording that assigned Page Builder responsibility to Settings despite the approved Pages-only ownership contract (AUD-105).
- [x] Completed full line-by-line review of PageCapabilityRuntime.jsx across Tasks, Focus, Timer, Habits, Goals, Workouts, Measurements, Analytics and Custom Capability.
- [x] Reviewed shared UI primitives and primary Vite/Firebase/Playwright/Tailwind configuration files; remaining configuration and full test traceability are still open.

- [x] Recheck App route imports and correct AUD-041: route modules already use React.lazy; oversized initial/shared chunk still requires profiling.
- [x] Recheck onboarding terminology: the Page input label is correct, but the final-step subtitle and Workspace card remain inconsistent (AUD-020).
- [x] Identify Page Trash restore behavior that can untrash independently trashed descendants (AUD-043).
- [x] Identify Dashboard listeners that can fail without visible loading/error/retry feedback (AUD-044).
- [x] Confirm Goal/custom-record/user-capability creation paths that can duplicate after ambiguous write acknowledgements (AUD-046).
- [x] Compare custom-field schema types with Page/Node renderers and identify File/Duration mismatches (AUD-047).
- [x] Trace Sidebar active route matching and nested search expansion gaps (AUD-048).
- [x] Trace AuthProvider UID transitions and cross-surface state retention; identify the ToolLauncher cross-account settings write risk (AUD-049).
- [x] Trace Dashboard Activity query limits against long-lived Tasks and habit streak semantics; identify 90-day truncation (AUD-050).
- [x] Trace Node update/archive/restore/reparent writes against activity-log writes; confirm partial-commit and retry-history gaps (AUD-055).
- [x] Inspect backup restore chunk sizing and compare transaction limits with Firestore's per-document size limit (AUD-056).
- [x] Audit production smoke assertions and confirm captured console/request/HTTP diagnostics are ignored on the success path (AUD-057).
- [x] Audit `.gitignore` against Vite's standard environment-file names; confirm `.env.production` is not excluded and no real env file is tracked (AUD-058).
- [x] Compare user-created capability create/update validation and confirm update accepts empty names (AUD-059).
- [x] Trace Hosting preflight versus Vite production environment loading; confirm `.env.production` can override the configuration the preflight validates (AUD-060).
- [x] Trace backup export read ordering and confirm collections, singleton documents and Node subcollections are not captured as one consistent snapshot (AUD-061).
- [x] Trace Habit streak helper limits and confirm the hard 520-period cap under-reports long-running streaks (AUD-062).
- [x] Compare Habit creation with other Activity creation flows and confirm retry attempts allocate different IDs (AUD-063).
- [x] Trace Firestore Timestamp serialization through JSON export and restore; confirm tagged objects are not revived before writes (AUD-064).
- [x] Inspect Timetable activation write strategy and confirm one batch includes every document with no 500-write guard (AUD-065).
- [x] Trace Timetable completion subscriptions and confirm current-day screens read the full unbounded date history (AUD-066).
- [x] Compare custom capability field definitions with runtime rendering; confirm type and required metadata are ignored (AUD-067).
- [x] Trace Tool Launcher initial settings load and confirm Save defaults remains enabled before persisted values arrive (AUD-069).
- [x] Trace StandaloneTool/Page runtime config hydration and confirm a late Focus config snapshot triggers a timer reset (AUD-070).
- [x] Compare DashboardBuilder live-binding promises with Page/Node widget renderers; confirm only metadata/links/counts are rendered (AUD-071).
- [x] Audit Dashboard legacy collection listeners and confirm current/upcoming widgets subscribe without server-side bounds (AUD-072).
- [x] Trace preference consumers and confirm Sidebar/PreferenceRuntime create independent config listeners that remount across routes (AUD-073).
- [x] Inspect mobile Sidebar visibility/focus behavior and confirm hidden controls remain tabbable with no focus trap/Escape/restore behavior (AUD-074).
- [x] Inspect Dashboard chart renderers and confirm visual chart values lack accessible text alternatives (AUD-075).
- [x] Inspect Sidebar storage access and confirm collapsed-state read/write operations are not consistently guarded (AUD-076).
- [x] Compare App routes and active imports with Academics/ComingSoon/Tasks/NodeFieldValueEditor/study.js; identify unreachable or unreferenced legacy candidates (AUD-077).
- [x] Compare standard CI E2E script with the six @phase3 quality tests and confirm the suite is excluded (AUD-078).
- [x] Trace deploy:hosting and confirm Firebase CLI target is not explicitly pinned despite .firebaserc's current default (AUD-079).
- [x] Inspect required-field validation and confirm whitespace-only strings pass (AUD-080).
- [x] Compare Page/Node/custom field input values with persistence and confirm numeric types are stored as strings (AUD-081).
- [x] Trace Page daily-value persistence and confirm date-keyed values accumulate on the Page document rather than in bounded per-date documents (AUD-082).
- [x] Compare Date Format preference options with the shared formatter and confirm dateFormat is never applied (AUD-083).
- [x] Compare Reminder monthly recurrence with planning recurrence and confirm short months are skipped for anchors on days 29–31 (AUD-084).
- [x] Compare Time Format preference with active Timetable and TimePicker surfaces; confirm they remain 12-hour (AUD-085).
- [x] Compare Primary Calendar preference with Calendar grid behavior; confirm Hijri setting changes only the caption, not the grid (AUD-086).
- [x] Trace Arabic/Urdu direction preference into Layout/Sidebar and confirm physical LTR positioning remains unchanged (AUD-087).
- [x] Verify language selector omits partial-translation labels and explanatory copy (AUD-051).
- [x] Compare default timezone policy in product blueprint with device-timezone implementation (AUD-052).
- [x] Inspect accessibility preference application and identify high-contrast/density implementation gaps (AUD-053).
- [x] Trace SystemPreferences draft normalization and config subscription; identify keystroke reset and unsaved-draft overwrite risks (AUD-054).
- [x] Validate semantic owner assignments and move shared Firebase/preferences/date contracts to Phase 1 (AUD-045).
- [x] Record the parent/independently-trashed-child restore defect and its owning Phase 7 regression acceptance (AUD-043); implementation is deliberately deferred.
- [x] Record the Dashboard subscription read-failure gap and its owning Phase 9 regression acceptance (AUD-044); implementation is deliberately deferred.
- [x] Add explicit impact/verification and required-correction indexes for all 98 active findings; seven Phase 0 findings are verified/closed with resolution records, and three duplicates are withdrawn.
- [x] Reconcile active documentation authority links and mark old phase plans, benchmark, site map and source-audit snapshots as historical; final cross-document scan remains the exit-gate check.
- [x] Resolve Phase 0 product/architecture decisions D-015–D-024; implementation remains assigned to the owning phases.
- [x] Pass the Phase 0 exit gate — accepted 2026-12-21; Phase 1 is now active.

## Phase 1 — Architecture and engineering contracts
**Status: Complete — exit gate passed 2026-12-21**

- [x] Stabilise Firebase default-app initialization, shared preference normalization, locale catalogue and date-key/timezone contracts (AUD-045); exact-head verify, emulator and browser CI passed.
- [x] Establish and test the shared date-only/timezone/locale contract (D-026/AUD-030). Remaining preference-readiness and reminder/Calendar/Hijri/Dashboard consumer migration is transferred to Phases 4/8/9.
- [x] Decide and verify device-detected timezone for new accounts, Asia/Kolkata fallback and preservation of saved preferences (D-020/AUD-052).
- [x] Finalise Page, Node, capability, Tool, Tool View and operational-record ownership in the architecture and accepted product decisions.
- [x] Finalise repository/application/domain boundaries and dependency direction (D-030); current direct UI/data and data/application deviations are explicitly assigned to their owning phases.
- [x] Define stable IDs, owner scope, associations, lifecycle, retry, migration and backup contracts; implementation of cross-Page migration identity remains Phase 7.
- [x] Define source-level migration identity and shared Page association semantics for Tasks, Focus and Fitness; Phase 7 owns implementation and cross-Page idempotency tests (AUD-029).
- [x] Define Firestore query, validation, authorization and backup contracts; current rules/emulator evidence is retained.
- [x] Ignore .env* by default while allowing .env.example; document that browser-exposed VITE_* values contain public Firebase Web configuration only (AUD-058). Tracked tree contains only .env.example.
- [x] Define shared loading, empty, validation, mutation, error and recovery semantics (D-031).
- [x] Accept the least-privilege GitHub Actions permission policy (D-029); workflow file changes remain owned by Phases 10/11.
- [x] Declare Node.js >=22.12.0 <25 and align package/lockfile metadata (D-025); verify npm ci on Node 24.22.3.
- [x] Review dependency/build baseline: npm audit reports 12 advisories (3 moderate, 7 high, 2 critical); no breaking automatic fix was applied. Remediation remains Phase 10.
- [x] Run final exact-head CI after documentation closeout, review the full diff and pass the Phase 1 architecture exit gate (run #50821937323 on exact head 5d4dd258; verify and E2E passed; PR #93 squash-merged as 76702e2).

## Phase 2 — UX and information architecture
**Status: Complete — exit gate passed, final exact-head CI passed, and PR #94 merged as 2b3b918 on 2026-12-22**

- [x] Audit current routes, navigation, onboarding, Pages, Nodes, Tools, Calendar, Dashboard and Settings source behavior against PRD, Product Direction and accepted decisions.
- [x] Map onboarding and the first successful user journey without forcing a Page, Node or predefined life category.
- [x] Finalise fixed system areas and separate Tools discovery, including desktop and mobile entry points.
- [x] Define Page/Node/Capability/Tool/Tool View/Record distinctions and ownership boundaries.
- [x] Define Page creation, hierarchy, editing, runtime, visibility, lifecycle and draft/error behavior.
- [x] Define Settings as the global configuration surface; Pages remains the sole Page Builder. Define global capability catalogue ownership in Settings and Tool defaults in the Tools launcher.
- [x] Define visible-child navigation semantics under hidden ancestors (D-017); implementation and authenticated browser verification remain Phase 4 (AUD-032).
- [x] Define embedded Tool View active context and Page search behavior; implementation remains Phase 4 (AUD-048).
- [x] Reconcile Tasks, Focus Sessions, Timer, Habits, Goals, Workouts, Measurements, Analytics, Study/Work and Timetables workflows and compatibility boundaries.
- [x] Define Calendar and Dashboard responsibilities consistent with D-016, D-018, D-020, D-021 and D-023.
- [x] Define loading, empty, validation, save, network, retry and destructive-action journeys.
- [x] Define responsive navigation and accessibility requirements; component implementation remains Phase 3/4 and feature-owner phases.
- [x] Reconcile the historical site map and remove obsolete/contradictory assumptions from the active UX specification.
- [x] Complete cross-document consistency, route-coverage and internal-link checks; all 19 application routes are represented in the canonical map.
- [x] Pass Phase 2 exit gate: target UX, navigation map, key journeys, ownership boundaries and later-phase implementation gaps are documented and reconciled.
- [x] Freeze Phase 2-owned specification files after merge; reopen only for a confirmed defect or approved contract change.

## Phase 3 — UI and design system
**Status: Complete and merged — PR #95 squash commit `24c8b1f0a15dfd80d059338811bfe74b323168bd`; exact-head CI #51079631267 passed**

- [x] Finalise semantic colour, typography, spacing, radius, elevation and motion tokens; document the complete token contract in `docs/UI_DESIGN_SYSTEM.md`.
- [x] Add shared buttons, icon buttons, fields, inputs, forms, dialogs, disclosure menus, navigation rows, cards, tables, badges, empty states, loading and feedback primitives.
- [x] Define responsive breakpoints, keyboard focus, semantic labels, target sizing, reduced-motion and forced-colours behavior.
- [x] Implement high-contrast palette switching and density tokens across shared cards, navigation, forms, tables and primitives (AUD-053).
- [x] Add automated semantic token contrast tests for default/high-contrast palettes and verify density, text scaling, focus, reduced-motion and forced-colours contracts.
- [x] Fix TimePicker's silent minute rounding and add exhaustive valid HH:mm regression coverage for AUD-095.
- [x] Exact-head lint, unit/regression tests, production build, five Firestore emulator suites and authenticated browser acceptance (27/27) passed in CI #51079631267; freeze Phase 3-owned files.

## Phase 4 — Frontend application foundation
**Status: Implemented; exact-head authenticated browser verification failed — correction required**

- [ ] Stabilise the app shell, authenticated route boundary, route composition, layout and error recovery; centralize expired Trash cleanup at the persistent authenticated boundary (AUD-015).
- [ ] Keep the owning Page active for embedded Tool Views; expand matching ancestors during search; promote visible children to the nearest visible navigation level when parents are hidden (AUD-032/AUD-048).
- [ ] Make the mobile Sidebar inert while closed; implement focus entry/trap/restoration, Escape and backdrop dismissal; verify keyboard behavior (AUD-074).
- [ ] Guard Sidebar storage reads/writes and retain usable in-memory defaults when browser storage throws (AUD-076).
- [ ] Establish one authenticated preference/config provider with readiness/error state, persistent across routes; remove duplicate reads from Dashboard, Calendar and Settings; refresh date-sensitive Page/Node consumers when timezone changes (AUD-030/AUD-073).
- [ ] Preserve raw locale/timezone drafts, validate before save, and merge remote snapshots without overwriting dirty fields (AUD-054).
- [ ] Apply the saved Date Format through the shared formatter and active Dashboard/Calendar displays (AUD-083).
- [ ] Apply the saved Time Format to LiveClock, Calendar and Timetable displays and TimePicker controls while preserving canonical HH:mm values (AUD-085).
- [ ] Mark partial language translations honestly and explain English fallback (AUD-051).
- [ ] Enforce the approved Gregorian-only primary-calendar contract; retain optional secondary Hijri display (D-023/AUD-086).
- [ ] Mirror the application shell and navigation using logical inline-start/end behavior for RTL (AUD-087).
- [ ] Consolidate global preferences into one editor and keep Page Builder responsibilities exclusively in Pages (AUD-008/AUD-033).
- [ ] Add browser and contract regression coverage for the above behavior; verify responsive layout and route navigation.
- [ ] Reconcile architecture, ownership, audit, backlog and verification documentation.
- [ ] Pass the Phase 4 exit gate.
## Phase 5 — Authentication and user identity
**Status: Queued**

- [ ] Verify sign-in, account creation, logout, remembered sessions and protected routes.
- [ ] Clear the previous authenticated subtree before a changed UID is published; test direct A-to-B account switching, delayed token validation and zero cross-account state leakage (AUD-049).
- [ ] Fix onboarding terminology, partial-write recovery and retry idempotency; completion must be committed only after required setup writes succeed, with a stable first-Page attempt ID.
- [ ] Verify account switching and user-scoped state isolation.
- [ ] Implement Firebase password reset with non-enumerating success/error states and emulator/browser tests (AUD-040).
- [x] Accept D-024: password recovery is required; email verification is not mandatory for the initial single-owner release. Phase 5 implements and verifies the approved policy.
- [ ] Pass authentication exit gate.

## Phase 6 — Database and backend foundation
**Status: Queued**

- [ ] Define Firestore schema, indexes, repository boundaries and query limits.
- [ ] Verify owner isolation and all security rules.
- [ ] Isolate legacy data access behind a compatibility boundary.
- [ ] Verify backup manifest, export, additive restore and retry behavior.
- [ ] Reject oversized backup documents during preflight before any restore chunk commits; test a late oversized record (AUD-056).
- [ ] Define and verify backup export consistency under concurrent writes; do not claim point-in-time recovery unless a consistent snapshot or change-detection protocol is implemented (AUD-061).
- [ ] Preserve Firestore Timestamp types through backup JSON round-trip; revive tagged values and test restored lifecycle/query behavior (AUD-064).
- [ ] Replace all-Timetable activation batch with a bounded active-ID contract; test 500+ records and concurrent activation (AUD-065).
- [ ] Subscribe to today's Timetable completion document only; use bounded date ranges for any future history view (AUD-066).
- [ ] Replace Dashboard full legacy collection listeners with active/current/upcoming queries and a defined Habit-history strategy; test that unrelated old records are not read (AUD-072).
- [ ] Verify migration safety and preservation.
- [ ] Pass database exit gate.

## Phase 7 — Core product architecture and reusable platform
**Status: Queued**

- [ ] Stabilise Pages, Nodes, fields, capabilities and lifecycle, including independent Trash-state preservation on parent restore (AUD-043).
- [ ] Make Node mutations and activity-history writes atomic or explicitly best-effort; test injected log failures and retries (AUD-055).
- [ ] Add stable attempt IDs/create-if-missing for root/child Pages and Page-scoped Nodes (AUD-031).
- [ ] Expose archive/restore for universal core Nodes, not only legacy Study Nodes (AUD-036).
- [ ] Migrate legacy Study Nodes into the universal core namespace, preserving IDs, hierarchy/path, fields, values, activity and references with idempotent recovery (D-019/AUD-038).
- [ ] Stabilise Tool Registry, standalone tools, Page Tool Views and shared records.
- [ ] Add stable attempt IDs/create-if-missing for Goal/custom Activity and user-defined capability creation (AUD-046).
- [ ] Use one shared typed field renderer and enforce required/type validation for custom capability records (AUD-067).
- [ ] Unify custom-field type validation/rendering across Page and Node views; disable File until storage exists and implement Duration consistently (AUD-047).
- [ ] Split PageCapabilityRuntime into bounded shared/runtime and feature modules.
- [ ] Track Tool Launcher settings readiness per UID and prevent saving defaults until the initial persisted snapshot succeeds (AUD-069).
- [ ] Gate Page/Standalone Tool runtime initialization on settings readiness and prevent late hydration from resetting active sessions (AUD-070).
- [ ] Review unreachable legacy pages/helpers; remove only after callers, data compatibility and replacement behavior are verified (AUD-077).
- [ ] Resolve Goal date initialization against the final configured timezone; verify progress-event dates and Goal start-date filtering agree at UTC/non-UTC day boundaries.
- [ ] Verify associations, archive/trash/restore and history preservation.
- [ ] Prove permanent subtree deletion is resumable across multiple 400-document chunks and preserves/retries safely after injected failure.
- [ ] Clean stale Page references from Dashboard widget configuration without altering unrelated layout.
- [ ] Pass core platform exit gate.

## Phase 8 — Product feature modules
**Status: Queued**

- [ ] Calendar, events, task deadlines and reminders using the shared configured-timezone/locale contracts (AUD-030).
- [ ] Under accepted D-018, Timetables remain a non-primary compatibility route; Phase 8 must define and verify completion-key cleanup/retention (AUD-042).
- [ ] Tasks and recurring behavior: label recurrence honestly and implement only the approved reminder-delivery scope (AUD-034).
- [ ] Unify monthly/yearly recurrence rules for month-end and leap-day anchors across Reminders and scheduling; test all calendar boundaries (AUD-084).
- [ ] Focus Sessions and Timer: configurable long-break cycle, sessions-until-long-break, absolute-deadline countdown and background-resume correctness (AUD-035/AUD-039).
- [ ] Habits: calculate exact streaks beyond 520 periods and verify long-running daily/weekly/monthly history without silent truncation (AUD-062).
- [ ] Make Habit creation retry-idempotent with one retained attempt ID and commit-then-client-error coverage (AUD-063).
- [ ] Goals and progress history.
- [ ] Workouts and Measurements.
- [ ] Study/Work hierarchy and legacy import compatibility; retire or make overlapping legacy routes read-only/redirect after validated migration (AUD-037).
- [ ] Any further approved capabilities.
- [ ] Pass each feature acceptance gate sequentially.

## Phase 9 — Dashboard and cross-feature integration
**Status: Queued**

- [ ] Complete Dashboard configuration and persistence.
- [ ] Clean deleted Page IDs from Dashboard widget configuration without changing unrelated widgets (AUD-024).
- [ ] Integrate retained features without duplicate records or metrics.
- [ ] Use one canonical deadline model across Calendar and Dashboard, including Activity task dueDate and preserved legacy deadlines.
- [ ] Verify configured locale/time-zone behavior and actionable insights.
- [ ] Distinguish Dashboard empty data from failed reads and provide safe retry feedback (AUD-044).
- [ ] Separate active Task and full streak queries from the bounded recent Activity feed; test old/missing-date Tasks and streaks longer than 90 days (AUD-050).
- [ ] Pass cross-feature integration gate.

## Phase 10 — Product-wide quality and hardening
**Status: Queued**

- [ ] Run complete unit, integration, emulator and authenticated browser suites against the committed lockfile only.
- [ ] Verify date-key correctness across UTC/non-UTC zones, midnight boundaries and timezone changes while screens remain mounted.
- [ ] Move dependency-fix previews out of the verify/test installation path so they cannot alter the tested lockfile.
- [ ] Run Phase 3 accessibility/responsive/regional browser checks in CI.
- [ ] Verify high-contrast mode across text/surfaces/controls/focus and density across navigation, cards, lists and tables (AUD-053).
- [ ] Complete localization or narrow advertised language support.
- [ ] Resolve dependency advisories, lint warnings and bundle/query performance issues.
- [ ] Profile the oversized shared/initial bundle, identify actual dependency contributors and enforce measured initial/route chunk budgets (AUD-041).
- [ ] Resolve all P0/P1 findings; disposition P2 findings.
- [ ] Pass product-wide quality gate.

## Phase 11 — Release and production readiness
**Status: Queued**

- [ ] Validate the effective Vite production Firebase configuration, including `.env.production` precedence and rejection of emulator/E2E test flags (AUD-060).
- [ ] Verify exact release source, Firebase project, Hosting and Firestore rules provenance.
- [ ] Verify backup/recovery and rollback.
- [ ] Obtain explicit owner approval for deployment and production data/rules operations.
- [ ] Deploy and run post-deployment smoke checks.
- [ ] Record production sign-off.

## Current blockers and next action

- **Exact-head CI:** [run #51566042114](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51566042114) on current PR #97 head 9fb1aab7028e9b66226e3bfb2e1781f8b4f8fbd5.
- **Passed:** verify job — npm ci, lint, unit/regression tests and production build.
- **Passed:** all five Firestore emulator regression steps — owner-only rules, backup/restore, Node path-repair retry, Page lifecycle retry, and shared-record/view-configuration behavior.
- **Failed:** authenticated Playwright — 13 passed, 20 failed. The common failure is the shared login helper not finding the exact Pages navigation link after clicking Sign in.
- The signed-out Gate null-profile dereference has a code correction in src/App.jsx (81da9c3), but the complete authenticated application flow remains unverified. The latest failure's underlying cause is not yet established.
- **Next action:** inspect the uploaded Playwright trace/report and authenticated UI state after sign-in; identify and correct the root cause without weakening tests.
- Phase 4 remains open. Phase 5 is blocked by the Phase 4 exit gate.
- No production deployment, Firestore rules deployment or production-data operation was performed.
