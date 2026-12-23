# FocusOS — Master Development Roadmap

**Status:** Owner-approved development strategy; Phase 0, Phase 1 and Phase 2 exit gates passed. Phase 2 merged into main through PR #94 as 2b3b918 on 2026-12-22. Phase 3 — UI and design system is complete and merged through PR #95 as `24c8b1f0a15dfd80d059338811bfe74b323168bd` on 2026-12-22. Phase 3's Windows locale-contract test correction was merged through PR #96 as `c1dc9be53ef98b76617a773668d806d283899ca8` on 2026-12-23. Phase 4 implementation is in progress on `phase/4-frontend-application-foundation`; exact-head CI is pending.  
**Adopted:** 2026-12-08  
**Product objective:** Deliver FocusOS as a coherent, reliable, secure and intuitive Personal Operating System.

This roadmap replaces the previous feature-package execution order for all new work. The older PROJECT_AUDIT_AND_PHASE_PLAN.md and PHASE_EXECUTION_CHECKLIST.md remain in the repository as historical records, not active execution authorities.

## 1. Product quality standard

Every phase and feature is judged against all three dimensions:

1. **Engineering:** correctness, architecture, persistence, security, data integrity, recovery, maintainability and performance.
2. **Product:** a real user problem, a clear purpose, coherent workflows and meaningful integration with the rest of FocusOS.
3. **Experience:** understandable navigation, consistent interaction, visual hierarchy, accessibility, responsiveness and useful feedback.

A feature is not complete because its screen exists or its code compiles. It must satisfy all applicable dimensions and its phase acceptance criteria.

## 2. Execution rules

- Work through phases in the order below. Only one phase is the active implementation phase at a time.
- Complete the phase exit gate before starting its dependent phase.
- Phase 0, Phase 1, Phase 2 and Phase 3 exit gates passed. Phase 3 is merged and frozen; Phase 4 — Frontend application foundation is the active implementation phase. Continue sequentially and do not implement phases in parallel.
- Preserve existing working code and user data. Existing code is evidence to assess, not a reason to skip acceptance.
- Every existing file has one primary owner phase in FILE_OWNERSHIP_MATRIX.md. New files must be assigned before or in the same change that creates them.
- A file is frozen after its owner phase passes its exit gate. Later phases should consume its public contracts rather than redesigning it.
- “One file, one phase” means one primary implementation owner, not a ban on necessary fixes. Reopen a frozen file only for a reproduced defect, security/data-integrity issue, or an approved contract change. Record the reason, impact, tests and re-freeze decision.
- Prefer new feature-specific modules over repeatedly expanding shared files. Shared components and contracts should be stabilised before feature implementation.
- Do not split work across phases in parallel. Independent audit observations may be recorded, but implementation still follows the active phase order.
- Do not delete legacy code or records until callers, data ownership, backup coverage, migration and replacement behavior are verified.
- No production data operation, Firestore rules deployment, destructive migration or Hosting deployment without the required explicit owner approval.

## 3. Phase sequence

### Phase 0 — Product definition and complete repository audit
**Status: Complete — exit gate passed 2026-12-21**

Purpose: establish the actual product, actual code baseline and a single accurate plan before further implementation.

Work:
- Read the repository instructions, PRD, architecture, design, decisions, product direction and historical audit records.
- Inventory every tracked file and classify its purpose, active callers, dependencies, data contracts, tests and current disposition.
- Compare the default branch with the current integration branch and account for every unmerged change.
- Identify implemented, verified, incomplete, duplicated, misplaced, obsolete and defective functionality.
- Trace the active routes, navigation, Page/Node/Tool model, data flows, Firestore collections, migrations, backups, tests and CI.
- Decide which existing work should be preserved, completed, consolidated, redirected or retired.
- Record unresolved product decisions; the product owner has delegated the Phase 0 decisions D-015–D-024 to the project lead, and these are now recorded as accepted in docs/DECISIONS.md.
- Produce the file ownership matrix, dependency map, prioritised findings and a reconciled backlog.
- Reconcile all active project documentation and clearly mark historical plans.

Exit gate:
- Complete tracked-file inventory with one primary owner phase per file.
- Relevant source files, callers, tests and data contracts reviewed; remaining review gaps explicitly listed.
- Every known issue has severity, evidence, impact, disposition and verification requirement.
- Unmerged PR #91 work is mapped and preserved.
- Product scope and unresolved owner decisions are explicit. D-015–D-024 are accepted; D-019's universal Node migration is owned by Phase 7 and D-024 account recovery by Phase 5.
- Active documentation agrees on one roadmap and one status source.
- No implementation phase begins while a P0 audit gap or material product ambiguity remains.

### Phase 1 — Architecture and engineering contracts
**Dependency: Phase 0 — satisfied**  
**Status: Complete — exit gate passed 2026-12-21**

Purpose: stabilise how the product is built before designing or implementing dependent layers.

Work:
- Finalise Pages, Nodes, capabilities, Tools, Tool Views, operational records and associations.
- Define domain ownership, repository boundaries, application services and dependency direction.
- Define stable IDs, ownership, persistence, lifecycle, archive/trash, idempotency, retry and migration contracts, including universal core Node archive/restore and Study namespace convergence.
- Stabilise Firebase app initialization and the shared preference, locale and timezone/date-key contracts before dependent authentication, database and feature phases.
- Define and test shared date-only arithmetic and locale/timezone formatting contracts in Phase 1 (AUD-030); Phase 4/8/9 apply the stable interface to preference readiness, reminder recurrence, Calendar grids, Hijri conversion and Dashboard date windows.
- Define authentication-to-data access boundaries, Firestore ownership/security model and backup inventory.
- Define the least-privilege GitHub Actions token policy and per-workflow permission matrix, starting with `contents: read`; Phase 10 applies it to `ci.yml` and Phase 11 applies it to `production-smoke.yml` according to file ownership (AUD-110).
- Define shared error, loading, empty, validation and recovery contracts.
- Declare the supported Node.js runtime range in `package.json` and align the local/primary CI baseline; Phase 11 aligns the production-smoke workflow with that contract (AUD-101).
- Review dependency and build-tool strategy.
- Map legacy adapters and compatibility boundaries.
- Document public interfaces and file ownership.

Exit gate:
- No unresolved core Page/Node/Tool or data-ownership contradiction.
- Every domain has a clear owner and dependency direction.
- Data contracts and migration invariants are documented and testable.
- The least-privilege workflow permission policy and per-file acceptance criteria are approved; implementation remains assigned to Phase 10/11 owners.
- Shared interfaces are stable enough for UX, frontend and feature implementation.

### Phase 2 — UX and information architecture
**Dependency: Phase 1 — satisfied**  
**Status: Complete — Phase 2 exit gate passed and PR #94 merged into main as 2b3b918 on 2026-12-22**

Purpose: decide how people understand and use FocusOS before polishing or building screens.

Work:
- Define first-run onboarding and first successful user journey.
- Define the fixed system areas: Dashboard, Pages, Calendar and Settings.
- Define the separate Tools discovery/launcher experience.
- Define Page creation, hierarchy, editing, child Pages, Nodes, capability assignment and Tool View placement.
- Clarify the difference between a capability, a Tool, a Tool View and an underlying record.
- Consolidate Page management into Pages and global configuration into Settings.
- Define Calendar, Tasks, Focus, Habits, Goals, Fitness and Study/Work workflows, including reminder semantics, long-break cycles and legacy-route retirement.
- Implement the accepted D-018 compatibility policy in UX: keep Timetables non-primary, preserve existing records/routes, and define replacement acceptance before any retirement.
- Specify loading, empty, success, validation, failure, retry and destructive-action journeys.
- Review mobile navigation and responsive task flows.

Exit gate:
- Approved information architecture, navigation map and key user journeys.
- No duplicate or competing management surfaces in the target UX.
- Every retained feature has a clear purpose, entry point and workflow.
- Open product decisions are explicitly approved or excluded from scope.

### Phase 3 — UI and design system
**Dependency: Phase 2 — satisfied**  
**Status: Complete and merged — PR #95 squash commit `24c8b1f0a15dfd80d059338811bfe74b323168bd`**

Purpose: establish one visual and interaction language before building the application shell.

Work:
- Define design tokens for colour, typography, spacing, radius, elevation and motion.
- Define shared buttons, inputs, forms, dialogs, menus, navigation rows, cards, tables, empty states and feedback patterns.
- Define responsive breakpoints and interaction targets.
- Define keyboard focus, semantic structure, contrast and reduced-motion behavior.
- Implement complete high-contrast and density tokens across the agreed surfaces, not only card/input borders and card padding (AUD-053).
- Define icon and illustration usage.
- Remove one-off component styling where a shared primitive is appropriate.
- Correct the TimePicker minute-normalization defect (AUD-095); preserve all valid HH:mm values and cover minute/hour/period changes with regression tests.

Exit gate:
- Documented and implemented semantic colour, typography, spacing, radius, elevation and motion tokens.
- Reusable primitives cover actions, fields, forms, cards, navigation rows, dialogs/disclosures, tables, loading, empty and feedback patterns.
- Density and high-contrast modes affect all agreed shared surfaces and controls.
- Component states, keyboard behavior and narrow-viewport behavior are specified and implemented.
- Reduced-motion and forced-colours behavior is implemented.
- TimePicker preserves arbitrary valid minutes; the regression suite covers all 1,440 valid HH:mm values.
- Lint, unit/regression tests, production build and applicable browser/CI checks pass; documentation and ownership are reconciled.

### Phase 4 — Frontend application foundation
**Dependency: Phase 3 — satisfied**  
**Status: In progress — implementation branch active; exact-head CI and exit gate pending**

Purpose: build the stable client shell on top of the approved UX and UI system.

Work:
- Finalise app entry, route composition, authenticated layout boundary and error boundary; keep the authenticated boundary mounted across route changes and trigger expired Trash cleanup only once per authenticated lifecycle (AUD-015).
- Implement fixed navigation and the separate Tools entry point.
- Keep the owning Page active for embedded Tool Views, reveal nested Page search results by expanding matching ancestors, and promote visible children past hidden ancestors (AUD-032/AUD-048).
- Consolidate preference consumers into one authenticated store with readiness/error state and keep it mounted across routes; migrate Dashboard, Calendar, Settings, Sidebar, NodeDetail and UserPage to the shared snapshot (AUD-030/AUD-073).
- Implement accessible mobile Sidebar behavior with inert closed state, focus entry/trap, Escape/backdrop dismissal and focus restoration (AUD-074).
- Guard Sidebar localStorage access and fall back to in-memory navigation state when browser storage is unavailable (AUD-076).
- Apply Date Format through the shared formatter and active Dashboard/Calendar displays (AUD-083).
- Apply Time Format to active Calendar/Timetable displays and TimePicker controls while retaining canonical HH:mm storage (AUD-085).
- Mark partial translations in the language selector and explain English fallback (AUD-051).
- Enforce the accepted Gregorian-only primary-calendar contract and retain secondary Hijri display; do not expose an unimplemented primary Hijri grid (D-023/AUD-086).
- Implement logical-direction RTL behavior for Sidebar, content flow, Page-tree indentation and drawer transitions (AUD-087).
- Preserve raw preference drafts, validate locale/timezone on save, and merge remote snapshots without overwriting dirty fields (AUD-054).
- Consolidate Settings and remove duplicate Page Builder controls from Settings; Pages remains the sole Page Builder (AUD-008/AUD-033).
- Verify existing route-level lazy loading; bundle profiling and chunk budgets remain Phase 10 work (AUD-041).
- Stabilise desktop, tablet and mobile navigation and shared layout/feedback patterns.

Exit gate:
- Stable shell, route contracts and shared layout.
- Navigation matches the approved information architecture, including nested Page and Tool View context.
- Mobile drawer behavior passes keyboard/accessibility browser tests.
- Preferences hydrate once per authenticated session before protected date-sensitive screens mount; errors are recoverable.
- Settings and Pages have one clear responsibility each.
- Locale, timezone, date and time preferences behave consistently in active Phase 4 surfaces.
- Shared frontend components are reusable and documented.
- No feature-specific business logic or persistence is embedded in the shell.
### Phase 5 — Authentication and user identity
**Dependency: Phase 4**

Purpose: make identity, onboarding and account state reliable.

Work:
- Stabilise Firebase app initialization and Auth provider behind the agreed interface.
- Implement sign-in, account creation, sign-out, remembered sessions and protected routes.
- Treat every authenticated UID change as a hard session boundary: clear/unmount the previous account's protected state before validating and mounting the new account (AUD-049).
- Complete profile setup and onboarding with safe partial-failure recovery and retry.
- Handle account switching and clear user-scoped client state.
- Implement Firebase password recovery with non-enumerating UI states; email verification is not a first-release prerequisite under D-024.
- Provide clear authentication loading and failure states.

Exit gate:
- Authenticated and unauthenticated route behavior is verified.
- Session restoration and account switching are verified.
- Onboarding can recover from partial writes without trapping users or duplicating Pages.
- No cross-user client state leakage.
- Auth flows pass emulator and browser regression tests.

### Phase 6 — Database and backend foundation
**Dependency: Phase 5**

Purpose: establish dependable persistence and data safety before completing feature modules.

Work:
- Finalise Firestore collection/document contracts, indexes and owner-scoped access.
- Review Firestore rules and prove unauthenticated and cross-user access is denied.
- Stabilise data repositories, validation, subscriptions, error propagation and query patterns.
- Isolate legacy data access behind compatibility adapters; prevent new features from expanding the legacy monolith.
- Define pagination/limits and read-cost expectations for growing collections.
- Replace the unbounded all-Timetable activation batch with a bounded active-ID contract; test 500+ records and concurrent activation (AUD-065).
- Subscribe to today's Timetable completion document only; use bounded date ranges for any future history view (AUD-066).
- Replace Dashboard full legacy collection listeners with active/current/upcoming queries and a documented Habit-history strategy (AUD-072).
- Enforce required-field whitespace validation and schema-aware Page/Node/custom value normalization at the data boundary (AUD-080/AUD-081).
- Move Page daily values out of the unbounded Page document map into per-date storage with backward-compatible migration and backup coverage (AUD-082).
- Verify backup manifests, export, additive restore and recovery.
- Define and test export consistency under concurrent writes; use a verified snapshot or change-detection/retry contract before claiming point-in-time backup recovery (AUD-061).
- Preserve Firestore Timestamp and other supported Firestore value types through JSON export/restore; rehydrate tagged values and verify lifecycle/query behavior (AUD-064).
- Preflight every restored document against Firestore's per-document size limit before committing any chunk (AUD-056).
- Verify retry-safe, additive and non-destructive migrations.
- Define retention and deletion behavior.

Exit gate:
- Security rules and owner isolation tests pass.
- Every persisted domain has a documented owner and repository boundary.
- Reads/writes validate inputs and surface recoverable errors.
- Backup/restore covers every retained data family and is retry-safe.
- No unresolved data-loss, duplicate-write or cross-user access defect.

### Phase 7 — Core product architecture and reusable platform
**Dependency: Phase 6**

Purpose: complete the generic platform that all feature modules use.

Work:
- Stabilise Page Builder and Page lifecycle, including preservation of independently trashed descendants during parent restore and resumable large-subtree deletion (AUD-023/AUD-043).
- Define one dirty-draft/hydration contract for Page configuration, Page field values and Node editors. Firestore snapshots must not silently replace unsaved local drafts; two-tab conflict/reload behavior must be explicit and tested (AUD-089/AUD-094/AUD-108).
- Add real Firestore-emulator failure-injection coverage for a subtree containing more than 400 Page documents: fail the second Page-document deletion batch after the first chunk commits, retry through the original root, and verify all descendants and record associations are handled without orphans (AUD-104).
- Stabilise Node hierarchy, schema, values, progress and lifecycle.
- Make Node mutations and activity history atomic or explicitly best-effort, with stable operation IDs and retry-safe logging (AUD-055).
- Stabilise capabilities and custom capability definitions.
- Make Goal/custom Activity and user-defined capability creation retry-idempotent with stable attempt IDs (AUD-046).
- Standardise custom-field types and renderers across Page and Node views; do not expose File fields without working storage and implement duration values consistently (AUD-047).
- Enforce non-empty names for user-created capabilities on both create and update, with no-write validation tests (AUD-059).
- Use a shared typed field renderer and enforce required/type validation for custom capability records (AUD-067).
- Implement actual capability data summaries for Page/Node Dashboard bindings, or relabel them as navigation shortcuts until live data views exist (AUD-071).
- Stabilise the versioned Tool Registry and supported view contracts.
- Stabilise standalone Tools and Page-embedded Tool Views.
- Enforce shared record identity and independent view configuration.
- Stabilise associations between Pages, Nodes and records.
- Separate application/domain/data/UI responsibilities.
- Split the oversized shared Page Capability Runtime into bounded tool/runtime modules before expanding features.
- Track Tool Launcher settings readiness per UID and prevent saving defaults until the initial persisted snapshot succeeds (AUD-069).
- Gate Page/Standalone Tool runtime initialization on settings readiness and prevent late hydration from resetting active sessions (AUD-070).
- Review unreachable legacy pages/helpers; remove only after callers, data compatibility and replacement behavior are verified (AUD-077).

Exit gate:
- Page and Node hierarchies remain distinct and verified.
- Tool Registry, standalone and embedded views use stable contracts.
- Shared records retain identity across contexts.
- Lifecycle operations preserve associations and history.
- Page configuration, Page field and Node editor drafts survive unrelated remote snapshots; conflicts are surfaced with an explicit reload/resolve path.
- Page-subtree deletion remains resumable after failure at any committed chunk; the root cannot be removed while descendants remain unless a durable deletion marker preserves recovery.
- Feature modules can be added without changing the application shell or unrelated shared files.

### Phase 8 — Product feature modules
**Dependency: Phase 7**

Purpose: complete the retained user-facing capabilities as isolated, end-to-end vertical slices.

Proposed internal order:
1. Calendar, events, task deadlines and reminders using the shared configured-timezone/locale contracts (AUD-030).
   - The primary-calendar preference must either drive a true Hijri month grid or be unavailable until that grid is implemented. Verify Tabular and Umm al-Qura month boundaries, month lengths, selected-day mapping, timezone-safe date keys and secondary Gregorian display (AUD-086).
2. Timetable behavior, only after its product role is approved.
3. Tasks and recurring task behavior.
4. Focus Sessions and Timer.
5. Habits and check-in history, including exact long-term streak calculation and retry-safe Habit creation (AUD-062/AUD-063).
6. Goals and progress history.
7. Workouts and Measurements.
8. Study/Work hierarchy and legacy import compatibility.
9. Any additional capability explicitly approved in Phase 0.

For each retained module:
- Define the user problem and complete workflow.
- Use the shared platform and repository contracts.
- Implement create/read/update/archive/restore behavior as applicable.
- Preserve record identity and associations.
- Add domain, persistence, failure/retry and browser tests.
- Provide consistent loading, empty, success and error states.
- Do not create a second implementation of an existing Tool.

Exit gate:
- Every in-scope feature passes its own acceptance checklist.
- No duplicate specialist implementation remains in primary navigation.
- Legacy data is preserved and migration status is explicit.
- Features work independently and inside Pages where supported.
- Calendar controls never claim a primary calendar system that the displayed month grid does not implement.

### Phase 9 — Dashboard and cross-feature integration
**Dependency: Phase 8**

Purpose: make FocusOS feel like one system rather than separate tools.

Work:
- Finalise Dashboard configuration and widget behavior.
- Connect Pages, Tasks, Calendar, reminders, Focus, Habits, Goals and other retained modules.
- Prevent duplicate counting across legacy and migrated records.
- Ensure Dashboard metrics reflect source records and user preferences.
- Verify deep links and cross-feature navigation.
- Ensure Dashboard reads distinguish empty data from permission/network failures and provide safe retry feedback (AUD-044).
- Separate bounded recent Activity from long-lived active Tasks and full streak history so Dashboard totals agree with Tool views (AUD-050).
- Remove redundant metrics and widgets that do not help users act.

Exit gate:
- Dashboard configuration persists.
- Metrics are accurate and deduplicated.
- Cross-feature workflows preserve record identity.
- Dashboard is useful, understandable and not overloaded.

### Phase 10 — Product-wide quality and hardening
**Dependency: Phase 9**

Purpose: verify the entire product against engineering, product and experience standards.

Work:
- Full unit, integration, Firestore emulator and authenticated browser suites.
- Full responsive review across supported viewports.
- Keyboard, screen-reader, focus, contrast and reduced-motion review.
- Complete localization or reduce advertised language support to what is genuinely translated.
- Regional date/time/time-zone consistency.
- Performance profiling, bundle analysis and query-cost review.
- Profile the oversized shared/initial bundle, identify actual dependency contributors and enforce measured initial/route chunk budgets (AUD-041).
- Dependency and supply-chain security review.
- Review lint warnings, error handling, logging and recovery.
- Harden the CI workflow token permissions to explicit read-only scope unless a job proves it needs more (AUD-110; Phase 1 defines the policy, Phase 10 owns ci.yml).
- Remove dead code only after references, data and compatibility are proven safe.

Exit gate:
- All P0/P1 defects resolved and verified.
- P2 defects fixed or explicitly accepted by the owner with rationale.
- Full automated suites pass on the exact candidate commit.
- No misleading language-support or completion claims.
- No known critical performance, accessibility, security or data-integrity blocker.

### Phase 11 — Release and production readiness
**Dependency: Phase 10**

Purpose: safely publish and operate the verified product.

Work:
- Freeze the exact release candidate and verify source provenance.
- Verify Firebase project, Hosting configuration, Firestore rules and indexes.
- Validate the effective Vite production environment—not only root `.env`—and reject emulator/E2E test flags before release build/deploy (AUD-060).
- Pin Hosting deployment explicitly to Firebase project focusos-7cd08 rather than relying on the mutable CLI default (AUD-079).
- Harden production smoke diagnostics and assert application-critical failed requests, HTTP errors and console errors with an explicit allowlist (AUD-057).
- Align production-smoke Node runtime with the supported project version (AUD-101).
- Define and assert Firebase Hosting security headers, including CSP/report-only rollout (AUD-103).
- Apply explicit read-only token permissions to the production-smoke workflow (AUD-110; Phase 11 owns production-smoke.yml).
- Verify backup and recovery procedures.
- Review production security and dependency posture.
- Obtain explicit owner approval for deployment and any production rules/data operation.
- Deploy only the approved artifacts.
- Run post-deployment smoke and authenticated checks.
- Record deployed commit, rules provenance, rollback path and release notes.

Exit gate:
- Exact deployed source and Firebase configuration are known.
- Production smoke checks pass.
- Backup/recovery and rollback are documented.
- No unresolved release blocker.
- Owner approves final production sign-off.

## 4. Current transition baseline

The repository transition audit began on 2026-12-08 and was reconciled through 2026-12-21.

- Repository: mdanasaaq-design/FocusOS.
- Default branch baseline: main at 1aa2fbf98318c362febf6a767aa2597ab32ab436.
- Audited implementation branch: work/phase-2-3-mainline-integration at e6acb1df01c7a9d723b5040d23787901aede66b3.
- PR #91 is open and draft; it changes 70 files relative to main and contains mixed implementation/quality scope. Preserve it; do not merge it as-is.
- PR #92 is the documentation/roadmap transition on docs/layered-roadmap-transition; it remains open and unmerged. No application source or dependency changes are included in the audit continuation. Keep it draft and do not merge until the e6acb1 source baseline is accepted/integrated or the implementation inventory is reconciled against main; this documentation snapshot was audited against PR #91's unmerged branch.
- The audited tree contains 150 tracked files, including 77 files under src/.
- All 77 tracked source files have been reviewed line by line. All nine unit/domain test files have also received full-file line-by-line review. The 57 E2E declarations/bodies/fixtures/helpers, 16 test/support/config scripts, both workflows, Playwright configs, production smoke test and primary runtime/build configuration have received full-file line-by-line review. The generated package-lock was assessed through dependency-version and npm audit evidence rather than manually line-by-line. All 14 PRD acceptance criteria are mapped; all 98 active implementation findings have one primary owner phase, impact, required correction and closure verification; seven Phase 0 findings are verified/closed. D-015–D-024 are accepted. The active-document and internal-link consistency scans passed.
- The continuous audit records 98 active implementation findings through AUD-110; seven Phase 0 audit/documentation findings are verified and closed; AUD-022, AUD-068 and AUD-109 are withdrawn and retained for traceability.
- Latest exact-head CI evidence remains run #47894059378 on e6acb1d: verify passed; Playwright had 50 passes and one Goals progress failure. No later application-code verification was performed. See CURRENT_VERIFICATION.md.
- A scheduled Cloud Smoke run passed on main commit 1aa2fbf; it does not establish the exact deployed source SHA.
- No production data, Firestore rules or Hosting deployment was changed by this transition.
- Local uncommitted working-tree state was not available through the GitHub repository connection and has not been assumed clean.

Old Phase 0–4 percentages are not carried into this roadmap. They measured a different phase model and are not comparable. New phase progress begins only after Phase 0 establishes acceptance scope.

## 5. Immediate interim file freezes

These are temporary protections against incidental changes, not claims that their future owner phases are complete:

- Pure hierarchy/lifecycle contracts: src/domain/nodeTree.js, src/domain/pageTree.js, src/domain/pageLifecycle.js and src/domain/progress.js. Reuse them; do not rewrite them without a reproduced defect or Phase 7 contract review.
- Backup contracts: src/data/export.js, src/data/exportManifest.js and src/data/restore.js. Preserve their additive and retry-safe behavior; change only for a verified defect or Phase 6 review.
- Firestore owner rules: firestore.rules. Do not weaken or casually edit before Phase 6 security review.
- Firebase/Auth baseline: src/lib/firebase.js and src/lib/auth.jsx. No incidental changes before Phase 5; security or account-access defects are exceptions.
- Legacy data compatibility: do not add new feature APIs to src/lib/data.js while Phase 6 defines the adapter boundary.

Do not freeze yet: App.jsx/Sidebar, Settings surfaces, Dashboard, PageCapabilityRuntime, feature screens, or the legacy routes. Their ownership and consolidation work is explicitly scheduled.

## 6. Phase 0 product decision disposition

The product owner delegated the remaining Phase 0 product decisions to the project lead. The following are accepted and recorded in docs/DECISIONS.md:

- **D-015 — Node lifecycle:** archive/restore only for the first release; no Node Trash or permanent deletion.
- **D-016 — Repeat and reminders:** recurrence is labelled Repeat; reminder time is metadata only until delivery is implemented and verified.
- **D-017 — Hidden-parent navigation:** visible child Pages remain discoverable without changing their actual parent relationship.
- **D-018 — Legacy routes:** preserve compatibility until replacement/migration is verified; Timetables remain non-primary and receive no separate-product expansion pending UX definition.
- **D-020 — Timezone:** device-detected timezone for new accounts, Asia/Kolkata fallback only if detection is unavailable; never overwrite saved preferences.
- **D-021 — Localization:** English is fully supported for the first release; other selectable languages are visibly partial and must disclose fallback.
- **D-022 — Page surfaces:** prevent duplicate same-key capability and Tool View surfaces; Tool Views are configurable record presentations.
- **D-023 — Calendar:** Gregorian primary month grid; optional secondary Hijri dates; primary Hijri selection remains unavailable until a true grid is implemented and verified.

**D-019 — Study namespace convergence** is accepted: Study/Work uses universal core Nodes; Phase 7 owns the idempotent preservation-first migration. **D-024 — Account recovery** is accepted: password reset is required for first release; email verification is not mandatory for the initial single-owner product. Phase 5 owns implementation.

These decisions preserve existing records. They do not authorize destructive cleanup, data migration, Firestore rules deployment or production deployment.

## 7. Progress reporting

For every phase report:
- Scope and files owned.
- Implemented behavior.
- Verified behavior and exact evidence.
- Open findings and accepted risks.
- Files frozen at exit.
- Commit, branch and pull/deployment requirements.

Never report code presence as verification, or a passing build as product completion.
