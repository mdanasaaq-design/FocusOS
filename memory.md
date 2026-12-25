# FocusOS — Durable Project Memory

## Authority and working rules

- Repository: `mdanasaaq-design/FocusOS` — GitHub is the source of truth.
- Stack is fixed: React + Vite + JavaScript, Firebase Authentication, Cloud Firestore and Firebase Hosting.
- Firebase project: `focusos-7cd08`.
- Active phase order: `docs/MASTER_DEVELOPMENT_ROADMAP.md` (Phases 0–11, strictly sequential).
- File ownership/freeze policy: `docs/FILE_OWNERSHIP_MATRIX.md`.
- Current audit evidence: `docs/CONTINUOUS_PRODUCT_AUDIT.md`.
- Repository rules: `AGENTS.md`, `rules.md`, `CLAUDE.md`.
- Current status and tasks: `PROJECT_STATUS.md`, `tasks.md`, `CURRENT_VERIFICATION.md`.
- Old Phase 0–4/0–9 plans, checklists and percentages are historical; never use them as current execution authority.
- The user is product owner. ChatGPT owns architecture, implementation, integration and GitHub changes; Claude reviews/documentation; Perplexity researches when needed. Do not use Antigravity.
- Execute one phase at a time. Do not implement later phases in parallel. Preserve existing user data and contracts; ask before destructive production operations, migrations, security-sensitive Firebase changes or deployment.

## Current repository state — 2026-12-25

- Verified main is `2ba995ce0c31faf5d90b0fa445b6b1b4c434c874`; Phase 5 authentication/identity is complete and merged. Post-merge CI #51609864298 and Cloud Smoke #51609864507 passed.
- Phases 0–5 are accepted. Phase 4 was reopened by the product owner and has now passed its exact-head acceptance gate; Phase 6 is next after merge/post-merge verification.
- Phase 4 accepted candidate: PR #99, branch `phase/4-frontend-application-foundation-v2`, tested code head `534c600e7e1d2ef211e89746dd4ef98f5e8a3d19`. CI #51766466114 passed verify, five Firestore emulator suites and authenticated Playwright (36/36). Follow-on commits update acceptance documentation only; PR merge and post-merge CI remain.
- PR #97 is the stale pre-Phase-5 branch and must not be merged. It failed authenticated browser CI #51598480873 and diverged from current main.
- Phase 4 acceptance closes nine findings (AUD-008, AUD-014, AUD-032, AUD-033, AUD-048, AUD-074, AUD-076, AUD-083, AUD-085). Five related findings remain partially open for broader timezone arithmetic/recurrence, complete localization, remote-draft conflict instrumentation, explicit subscription-count instrumentation and full RTL surface QA (AUD-030, AUD-051, AUD-054, AUD-073, AUD-087). Preserve Phase 5 AuthProvider, UID isolation, profile recovery and onboarding contracts.
- No production deployment, Firestore rules deployment or production-data operation has been performed. Local Windows working-tree state remains unknown; GitHub is the tracked-file source of truth.

## Historical repository state — 2026-12-21 (superseded)

- `main`: 147 tracked files, 72 under src; includes Phase 1 PR #93 squash merge `76702e2dd81e6131cbee55fe5a2f7102f616907e`. The audited e6acb1d baseline has 150 tracked files, 77 under src; five domain modules are only on the unmerged PR #91 branch and are not assumed present in the Phase 1 branch.
- Source integration branch: `work/phase-2-3-mainline-integration`, exact head `e6acb1df01c7a9d723b5040d23787901aede66b3`.
- PR #91 is open, draft, unmerged, 70 changed files spanning nine owner phases. It contains mixed implementation scope and must not be merged as-is under the new roadmap.
- PR #92 is closed as superseded by PR #93, which carries its Phase 0 documentation forward with Phase 1 implementation. PR #93 is merged into `main` as squash commit `76702e2dd81e6131cbee55fe5a2f7102f616907e`; final exact-head verify and E2E passed on branch head `5d4dd258e557bdb3950c9f42c64c789e39aab2ac` (run #50821937323); main now contains squash merge `76702e2dd81e6131cbee55fe5a2f7102f616907e`.
- Phase 0 exit gate passed on 2026-12-21. Phase 1 completed on phase/1-architecture-contracts; Phase 2 is queued and has not started. D-015–D-031 are accepted; D-019's universal core Node migration remains owned by Phase 7. Phase 1 source changes and tests are complete. CI run #50821937323 passed verify, all five emulator regressions and the authenticated Playwright suite on exact PR head 5d4dd258. npm audit reported 12 vulnerabilities (3 moderate, 7 high, 2 critical); lint has 23 warnings; auth chunk is 553.60 KB minified. The final exact PR head was verified; subsequent verification-record changes are documentation-only.
- The 150-file ownership matrix is validated: 150 assigned exactly once, no duplicates or unassigned files. All 77 tracked src/ files have now been reviewed line by line on baseline e6acb1d. Full-file line-by-line review is complete for all nine unit/domain test files. Full-file line-by-line review is complete for the 57 E2E declarations and test bodies, 16 test/support/config scripts, both workflows, Playwright configs, production smoke test and primary runtime/build configuration. The generated package-lock was assessed through npm audit and dependency-version evidence, not manually line by line. All 14 PRD §14 acceptance criteria are now mapped to requirement IDs, source areas, evidence and owner phases in the continuous audit. The PR #91 70-file allocation was independently matched to the ownership matrix (70/70, no missing paths). All 95 active implementation findings have owner/impact/verification/correction coverage; seven Phase 0 and three Phase 1 findings are verified/closed; AUD-030 is transferred to Phase 4 and three duplicates are withdrawn. The active-document and internal-link consistency scans passed. No new test commands were run during the Phase 0 audit. Phase 1 CI later verified the date/timezone and preference contracts. Shared Firebase initialization, preferences and date/timezone contracts are owned by Phase 1 (P1=15 baseline files plus the new Phase 1 date-contract test). The audit records 95 active implementation findings through AUD-110; AUD-001, AUD-002, AUD-003, AUD-021, AUD-105, AUD-106 and AUD-107 are verified/closed; AUD-022, AUD-068 and AUD-109 are withdrawn. AUD-104 confirms a root-first, multi-batch Page deletion failure can strand descendants after a later 400-Page batch fails. AUD-105 records and corrects the PRD/rules.md conflict over whether Settings or Pages owns Page Builder behavior. AUD-106 aligns PRD capability examples with Product Direction; D-018 now records Timetables as a non-primary compatibility surface. AUD-107 corrects stale Claude architecture/navigation/file-map claims about registries, obsolete enabledModules toggles, Analytics storage, Calendar Hijri support, duplicate Settings Page controls and unreferenced Academics/ComingSoon routes. AUD-108 confirms Page runtime snapshots can discard unsaved field-value drafts. AUD-109 was a duplicate of AUD-086; its onboarding/Settings selector and E2E coverage evidence was merged into AUD-086 before withdrawing the duplicate. AUD-110 records that CI and production-smoke workflows lack explicit least-privilege token permissions. AUD-022 was withdrawn as a duplicate of AUD-007/AUD-033; 95 active implementation findings remain.
- No application source, dependencies, Firestore rules, production data or deployment changed in the documentation transition.

## Latest exact-head verification

CI run #47894059378 on source head e6acb1d:
- Verify job passed; emulator regressions passed.
- Authenticated Playwright: 50 passed, 1 failed. The Goals progress failure is a timezone/date-boundary mismatch: progress persisted on 2026-12-07 while Goal start date was 2026-12-08 after timezone preference hydration. See AUD-011.
- Lint: 20 warnings, 0 errors. Production build passed; App chunk 647.96 KB minified / 196.04 KB gzip, above Vite's 500 KB warning.
- Six `@phase3` E2E tests are excluded from the standard CI run.
- The integration branch's `package.json` now defines `npm run test:e2e`, `test:e2e:phase2` and `test:e2e:phase3`; the earlier local missing-script observation predates this branch head.
- CI verify mutates the lockfile with an audit-fix preview; E2E uses the committed lockfile. Verify used Firebase 12.19.0 / Firestore 4.17.2, E2E used 12.18.0 / 4.17.1; both retain `@grpc/grpc-js@1.9.16`. Four high production advisories remain. See AUD-013.
- This run is not one coherent dependency-baseline verification until AUD-013 is fixed. It does not prove a production deployment.
- Local Windows environment previously verified on 2026-12-06: Node 24.22.3, npm 11.19.1, Temurin Java 21.0.13; Vite dev server and Auth/Firestore emulators started successfully. The current local working tree has not been inspected in this audit.

## Product and architecture contract

- FocusOS is a configurable Personal Operating System, not a student/timetable/Pomodoro app.
- Fixed system areas: Dashboard, Pages, Calendar and Settings; Tools are discoverable through the Tool Launcher and can run standalone or as Page views.
- Pages are user-facing workspaces; Nodes are general-purpose organizational entities. Page and Node hierarchies are distinct.
- `core` is the accepted universal Node namespace for Study/Work. `study` remains a legacy namespace pending the preservation-first, idempotent Phase 7 migration under D-019.
- Capabilities define behavior; Tools are reusable applications; operational records remain separate from both. A record displayed in multiple views should remain the same underlying record.
- Firestore data is owner-scoped under `users/{uid}`. Backup/restore is additive and preserves source data; no destructive migration without explicit approval.
- Product defaults and behavior are governed by accepted D-020/D-021/D-023: device-detected timezone for new accounts with Asia/Kolkata fallback, English fully supported with other languages marked partial, and Gregorian primary calendar with optional secondary Hijri display.
- Preserve stable IDs, Page/Node associations, history and existing collection contracts.

## Highest-priority open audit findings (86 active implementation findings through AUD-110; seven Phase 0, three Phase 1 and nine Phase 4 findings verified/closed; five Phase 4 findings remain partial; AUD-022, AUD-068 and AUD-109 withdrawn)

See the continuous audit for full evidence and acceptance criteria. Key current findings:

- AUD-011 Goals progress date/timezone mismatch.
- AUD-013 CI verify/E2E dependency graph mismatch; four high advisories remain.
- AUD-023 Page subtree permanent deletion is not retry-safe if a later Page-document chunk fails.
- AUD-024 Dashboard config can retain deleted Page IDs.
- AUD-025 Calendar and Dashboard use different deadline sources.
- AUD-027 Node permanent-delete/Trash policy is undefined; archive/restore only.
- AUD-028 onboarding publishes profile completion before config/first-Page writes finish.
- AUD-029 legacy Tasks/Focus/Fitness imports can duplicate Activity records across Pages.
- AUD-030 date-dependent screens can initialize before configured timezone hydration.
- AUD-031 Page and Page-scoped Node creation lack stable retry IDs.
- AUD-032 visible child Pages can disappear under hidden parents.
- AUD-033 Settings duplicates preference editors and Page Builder functionality.
- AUD-034 Task “Reminder” is actually recurrence; Habit reminder delivery is undefined.
- AUD-035 Focus lacks the required long-break cycle.
- AUD-036 universal core Nodes have no archive/restore action in their primary UI.
- AUD-037 legacy Habits/Pomodoro/Exercise routes remain writable after one-way migration.
- AUD-038 Study migration remains in the separate `study` namespace.
- AUD-039 Focus and legacy Pomodoro countdowns drift under background timer throttling.
- AUD-040 Firebase email/password authentication has no password-reset flow.
- AUD-041 the initial App/shared chunk is 647.96 KB minified despite existing React.lazy route imports; its dependency composition still needs profiling.
- AUD-042 deleting a Timetable leaves orphaned completion keys.
- AUD-043 restoring a parent Page also restores descendants that were independently in Trash before the parent operation.
- AUD-044 Dashboard subscriptions/config reads can fail without visible loading/error/retry feedback.
- AUD-045 shared Firebase/preferences/date contracts were assigned to downstream owner phases; the matrix now assigns them to Phase 1.
- AUD-046 Goal/custom Activity and user-defined capability creation can duplicate after ambiguous write acknowledgements.
- AUD-047 File/Duration custom-field types are not implemented consistently across Page and Node renderers; File storage is not implemented.
- AUD-048 Sidebar active Page state fails on Tool View routes and nested search does not expand collapsed ancestors; PR #91's spacing correction remains visually unverified.
- AUD-049 direct Auth UID changes can retain prior account state across Dashboard, Calendar, Study, Node/Page detail and legacy routes; ToolLauncher can write previous-account defaults into the new account.
- AUD-050 Dashboard's 90-day/2,000-record Activity query truncates long-lived open Tasks and habit streaks.
- AUD-051 the System Preferences language selector omits the partial-translation labels and explanatory copy required by design.md.
- AUD-052 the product blueprint says Asia/Kolkata is the default timezone, while preferences.js uses the device timezone; D-020 is accepted: device timezone for new accounts, Asia/Kolkata fallback, preserve existing settings.
- AUD-053 High contrast only changes card/input borders and Density only changes card padding; both controls are narrower than their system-wide labels imply.
- AUD-054 SystemPreferences normalizes raw input on every keystroke and replaces dirty drafts on config snapshots; timezone/locale/greeting editing needs draft state and validation.
- AUD-055 Node mutations and activity-log writes are non-atomic; failed log writes can leave committed changes with misleading errors and inconsistent retry history.
- AUD-056 backup restore enforces transaction bytes but not Firestore's 1 MiB per-document limit; oversized records can leave a partially restored backup.
- AUD-057 production smoke captures console/request/HTTP errors but does not evaluate them on the success path.
- AUD-058 `.gitignore` does not cover all Vite mode files such as `.env.production`; no real env file is currently tracked.
- AUD-059 custom capability updates can persist empty names although creation rejects them.
- AUD-060 Hosting preflight reads `.env` but not Vite's higher-precedence production-mode files; it can validate a different Firebase config than the build embeds.
- AUD-061 backup export reads collections and Node subcollections through independent snapshots, so concurrent edits can produce a mixed-time backup.
- AUD-062 Habit streak calculation silently caps at 520 periods even though all scoped check-ins are loaded.
- AUD-063 Habit creation allocates a new Activity ID on every retry and can duplicate after an ambiguous committed write.
- AUD-064 backup restore does not rehydrate JSON-serialized Firestore Timestamp values.
- AUD-065 Timetable activation rewrites all records in one batch and fails at Firestore's 500-write ceiling.
- AUD-066 Dashboard and Timetables subscribe to the entire date-keyed completion history although both use only today's record.
- AUD-067 Custom Capability runtime renders all declared fields as text and does not enforce required fields.
- AUD-068 was withdrawn: Layout keys route content by pathname, remounting UserPage on Page-ID navigation and clearing Page-scoped state.
- AUD-069 Tool Launcher allows saving registry defaults before the initial settings snapshot, risking overwriting persisted defaults.
- AUD-070 Standalone/Page Tool runtimes mount before settings hydrate; late Focus configuration can reset an active timer.
- AUD-071 Page/Node Dashboard bindings show metadata placeholders rather than selected capability data.
- AUD-072 Dashboard reads complete legacy collections for current/upcoming widgets without server-side bounds.
- AUD-088 Settings and each Habits runtime download every legacy collection solely to display migration counts.
- AUD-089 NodeDetail snapshot hydration can discard unsaved drafts in another open Node editor.
- AUD-090 Native Node fields and custom-capability fields use separate stale copies of the same dated values document and can overwrite each other.
- AUD-091 Study performs one dated Node-value read per active leaf and repeats the full set after any Node snapshot.
- AUD-092 Calendar downloads all Reminder records and broad 365-day Activity history before client-side filtering.
- AUD-094 Pages editor snapshot hydration can discard unsaved Page configuration drafts.
- AUD-095 TimePicker can round valid timetable minutes and wrap 60 minutes without carrying the hour.
- AUD-104 Page deletion can remove the root before a later 400-document batch fails, leaving descendants that cannot be retried through the root-based API.
- AUD-105 PRD Settings ownership wording conflicted with the approved Pages-only Page Builder direction; the PRD text is now corrected.
- AUD-106 PRD examples advertised Routines, standalone Reminders and Pomodoro contrary to Product Direction; examples are corrected and Timetables remain a non-primary compatibility route under accepted D-018.
- AUD-107 CLAUDE.md's architecture map overstated Calendar's Hijri support and misclassified registries/legacy routes; the map is corrected.
- AUD-108 Page runtime hydration can silently discard unsaved field values after an external Page snapshot.
- AUD-086 Primary Hijri can be selected while Calendar still renders Gregorian month cells; AUD-109 is a withdrawn duplicate.
- AUD-110 GitHub Actions workflows do not declare least-privilege GITHUB_TOKEN permissions.
- AUD-096 Focus, Time Tracking and legacy Pomodoro active sessions are component-local until completion and can be lost on unmount/reload.
- AUD-097 custom capability records can be created but have no Page history/edit/archive management workflow.
- AUD-098 Focus Task association query applies its 500-record limit before filtering, potentially hiding older Tasks.
- AUD-099 Time Tracking accepts invalid manual durations and Focus break input is not clamped in the handler.
- AUD-100 Node progress-domain checks are manual-only and excluded from npm test/CI.
- AUD-101 production-smoke workflow uses Node 22 while primary CI uses Node 24.
- AUD-102 local E2E scripts require a transient undeclared Playwright dependency and undocumented emulator setup.
- AUD-030 also covers device-local `daysUntil`/`formatDate`/Calendar/Hijri/reminder recurrence and Dashboard locale/timezone behavior; configured timezone/locale must be a shared Phase 1 contract.

## Pending owner / architecture decisions

Proposals are recorded in `docs/DECISIONS.md`; none has been accepted on the user's behalf:

- D-015: Node archive-only versus Trash/permanent-delete lifecycle.
- D-016: Task/Habit reminder semantics and whether notifications are required.
- D-017: child Page visibility when an ancestor is hidden.
- D-018: accepted per-route compatibility policy; preserve data until replacement verification.
- D-019: accepted universal core Node namespace for Study/Work; Phase 7 owns the preservation-first idempotent migration.
- D-020: accepted device-timezone default with Asia/Kolkata fallback.
- D-021: accepted English-full / other-language-partial first-release policy.
- D-022: accepted prohibition on duplicate same-key Page capability and Tool View surfaces.
- D-023: accepted Gregorian-primary first-release calendar; primary Hijri remains gated until implemented and verified (AUD-086).

## Historical context retained

- Earlier Phase 0–4 and Phase 0–9 completion percentages, package estimates and old main baselines are superseded by the 2026-12-08 roadmap. Use `CHANGELOG.md` and Git history for historical detail; do not copy old estimates into current status.
- Prior successful work includes owner-scoped Firestore rules/emulator tests, additive backup/restore, Page/Node hierarchy helpers, retry-safe Node path repair, shared Activity record tests, and legacy migration tests. Revalidate each contract against the current source head before relying on it.
- Production Hosting SHA and deployed Firestore rules remain independently unverified unless a later exact deployment record proves otherwise.


## Phase 0 decision checkpoint — 2026-12-21

D-015–D-024 are accepted and reflected in the active product, PRD, architecture, design and roadmap documents. The continuous audit now maps all 14 PRD acceptance criteria. PR #91 remains preserved and unmerged; its 70 changed files were independently matched to the ownership matrix with no unmapped paths. The exact-head CI on e6acb1d remains 50 passed / 1 failed (Goals timezone boundary); no new application verification was run during this documentation-only update.

- D-024: password recovery is required for first release; email verification is not mandatory for the initial single-owner product.


## Current execution state — 2026-12-24

- Phases 0–3 are complete and merged.
- Phase 4 is accepted on PR #99 exact code head `534c600e7e1d2ef211e89746dd4ef98f5e8a3d19` (CI #51766466114, 36/36 authenticated browser tests); PR #97 remains stale/unmerged. Phase 6 follows after merge and post-merge verification.
- Phase 5 — Authentication and user identity is active.
- Follow docs/MASTER_DEVELOPMENT_ROADMAP.md and tasks.md. Do not restart completed work or repeat planning.
