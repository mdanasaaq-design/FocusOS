# FocusOS — Tasks and Roadmap

> Documentation ownership: `prd.md` defines product behavior; `architecture.md` defines technical contracts; `design.md` defines UI/UX; `database.md`, `api.md` and `security.md` define persistence, internal APIs and security; `features.md` inventories current capabilities; `integrations.md` defines provider boundaries; `testing.md` and `debugging.md` define verification and diagnosis; `SETUP.md` defines local setup; `MVP_AND_INTEGRATION.md` defines foundation acceptance gates; this file remains the ordered backlog.

## 1. How to Use This Roadmap

This file tracks implementation work and its completion status. It is not the source of product requirements, architecture definitions, or release evidence.

- `prd.md` defines intended product behavior.
- `architecture.md` defines the technical design, data contracts, and invariants.
- `tasks.md` tracks ordered implementation work.
- `CURRENT_VERIFICATION.md` records observed test results, CI evidence, production checks, and release gaps.
- `PROJECT_AUDIT_AND_PHASE_PLAN.md` is the current consolidated audit and dependency-ordered phase plan.
- `PHASE_EXECUTION_CHECKLIST.md` contains phase exit gates.

A checked task means the scoped work described by that task was completed; it does not imply that every related user workflow is production-verified. Keep evidence in `CURRENT_VERIFICATION.md`.

## 1.1 Current execution sequence (2026-10-18)

This is the current ordering; the detailed findings and acceptance criteria are in the audit plan.

1. **Phase 0 — Documentation/repository hygiene:** audit/phase plan merged as `a0496ae`; stale PR/issue triage and historical finding disposition remain open.
2. **Phase 1 — Release baseline:** CI and configured cloud smoke passed on `a0496ae`; live deployed SHA and deployed Firestore rules remain unverified. Do not deploy blindly.
3. **Phase 2 — Data integrity:** Page-linked record preservation (PR #39) and Node hierarchy recovery (PR #45) are merged. F-04 Page lifecycle emulator verification now passes on PR #49 head (CI run #516): real Firestore partial-detach failure/retry, Page reparent/reorder, legacy associations, existing rules and Node path repair emulator tests, and Playwright browser regression. Phase 2 gates pass on the PR head; phase completion is pending PR #49 merge.
4. **Phase 3 — Tool/record architecture:** inventory every registry entry and actual storage model; validate Task migration and define reversible specialist migrations one domain at a time.
5. **Phase 4 — Functional workflows:** systematically verify Pages, Nodes, Tools, Tasks, Calendar, Timetables, Habits, Focus, Exercise/Measurements, Goals, History, onboarding, Settings, and all visible controls.
6. **Phase 5 — Dates/preferences:** validate timezone, recurrence, calendar, locale, Hijri, and malformed legacy preferences.
7. **Phase 6 — UX quality:** mobile, accessibility, error/empty states, legacy navigation, and measured performance optimization.
8. **Phase 7 — Migration/legacy retirement:** only after replacements and rollback paths are verified.
9. **Phase 8 — Release candidate:** full CI, deployment provenance, controlled deployment, production smoke, authenticated spot checks, and evidence update.
10. **Phase 9 — Optional expansion:** consider product ideas only after foundation gates; Awwab remains deferred.

**Legacy PR reconciliation:** Selected product-alignment work from PR #8 was reimplemented against current `main` and merged via PR #43; PR #8 is closed as superseded. PR #21 remains open for item-level comparison because its Task migration and multi-file architecture changes are not safe to merge without separate review.

**Do not treat the existing unchecked items below as a perfectly reconciled live status list yet.** The Phase 0 backlog includes mapping each historical item to current evidence, then updating each checkbox without confusing automated CI with manual/production verification.

## 2. Priority Roadmap

### P0 — Establish reliable verification

- [x] Resolve PR #33's Page-deletion lifecycle mismatch: preserve records while detaching references from Nodes, activity, and specialist Tasks; the updated contract test and full CI workflow pass.
- [ ] Keep `AGENTS.md`, `DECISIONS.md`, and the source-of-truth documents aligned as project rules and durable decisions evolve.
- [x] Reconcile `design.md` navigation with the agreed fixed areas: Dashboard, Pages, Calendar, and Settings; keep Tools as a separate launcher surface.
- [x] Confirm a successful run of `.github/workflows/production-smoke.yml`; [run 38888367048](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38888367048) passed against the existing Hosting URL but does not prove the latest source commit is deployed.
- [x] Run lint, `npm test`, and `npm run build`; [PR #33 CI](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38887992252) passed all three checks.
- [x] Verify Firebase Authentication, login/logout, protected routes, and re-login; covered by the passing emulator-backed Playwright suite in [PR #33 CI](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38887992252).
- [x] Verify Firestore owner-only access with the passing emulator-backed rules test in [PR #33 CI](https://github.com/mdanasaaq-design/FocusOS/actions/runs/38887992252).
- [ ] Verify the current deployed production build against the intended `main` commit.
- [x] Keep `CURRENT_VERIFICATION.md` aligned with observed results; the latest CI and smoke evidence is recorded, and production deployment remains explicitly unverified.

### P1 — Protect Page, Node, and record integrity

- [ ] Add or verify pure tests for Page hierarchy operations, including recursive nesting, reorder, reparent, and cycle rejection.
- [ ] Add or verify Node hierarchy tests, including parent validation, cycle rejection, and descendant `path` updates.
- [ ] Test that Page hierarchy and Node hierarchy remain separate.
- [ ] Test that moving a Page preserves record associations and Node relationships.
- [ ] Fully verify deletion preservation across all record types. Task preservation is covered by emulator-backed E2E; Node, habit, session, and history preservation still need dedicated coverage.
- [x] Support multiple Page associations for Tasks records while preserving the legacy `pageId` field.
- [ ] Test shared records across standalone tools and multiple Page views.
- [ ] Test that per-view filters/layout do not mutate records or affect other views.
- [ ] Document the current Firestore data model, ownership boundaries, and retention behavior.
- [ ] Define safe, reversible migration and recovery practices before changing persisted data.

### P2 — Align the application with the target architecture

- [ ] Inventory the current Page, Node, capability, and specialist-tool implementations against `architecture.md`.
- [x] Define the first Tool Registry contract: stable tool key, supported views/actions, record model, and configuration schemas.
- [x] Define global tool configuration defaults and per-view configuration overrides.
- [x] Define a Page tool-view placement contract that references a tool and its configuration without duplicating records.
- [ ] Keep specialized operational records in appropriate tool data models instead of forcing all records into Nodes.
- [x] Implement the registry/runtime incrementally, starting with a small tool and preserving existing behavior.
- [x] Provide a tool discovery/launcher interface separate from Pages workspace management.
- [x] Support opening a tool independently without requiring a permanent user-created Page.
- [x] Support adding configured tool views to Pages, including multiple views over the same underlying records.
- [ ] Preserve compatibility with existing Page configuration and Node data while the target model is introduced.

### P3 — Migrate legacy specialist surfaces safely

- [ ] Inventory data, routes, and behavior for Tasks, Timetables, Study/Work, Pomodoro, Exercise, and Habits.
- [ ] Define each tool's specialized record contract and standalone/Page-embedded views.
- [x] Document capability contracts for Focus Sessions, Time Tracking, Tasks, Habits, Routines, Goals/Metrics, Workout, Measurements, Activity/History, and Analytics.
- [x] Document intended mappings from legacy Pomodoro, Habits, Exercise/Weight, and Tasks data to their corresponding tool domains.
- [ ] Decide and document the migration path for legacy Study/Work data.
- [ ] Verify the existing migration/import UI against representative disposable data.
- [ ] Test that migration preserves stable record IDs, history, ownership, and references wherever possible.
- [ ] Do not retire or redirect a legacy route until replacement behavior and data integrity are verified.
- [ ] Verify Timetables' relationship to Calendar and the target tool model before changing its current behavior.
- [ ] Verify that specialist tools remain optional and do not impose fixed life categories.

## 3. Pages and Workspace Management

- [x] Implement the current Page data model and Page management foundations.
- [x] Add Page visibility and presentation configuration.
- [x] Add Trash controls to restore or permanently delete a trashed Page subtree while preserving underlying records.
- [x] Detach deleted Page IDs from Nodes, activity, and specialist Task associations before deleting Page documents; preserve records and associations to surviving Pages.
- [ ] Verify Page creation, rename/edit, ordering, archive/trash, restore, and deletion.
- [ ] Verify that any Page can contain child Pages recursively, subject to data-integrity constraints.
- [ ] Verify moving a Page moves its descendant Page hierarchy without silently reassigning records.
- [ ] Verify Pages can display/link to Nodes and records without owning or duplicating them.
- [ ] Keep workspace management in the fixed Pages area and tool discovery/launch separate.
- [ ] Remove or safely redirect stale legacy Workspace routes and links.
- [ ] Ensure fixed system areas remain Dashboard, Pages, Calendar, and Settings; specialist tools must not become fixed system areas merely because they have dedicated interfaces.

## 4. Nodes and Domain Records

- [x] Implement Node descriptions, icons, colors, and timestamps.
- [x] Implement custom fields.
- [x] Add a Node detail view.
- [x] Add child Node management.
- [x] Add persistent Node activity/history.
- [ ] Verify Node creation, editing, ordering, reparenting, archive/restore, and persistence.
- [ ] Verify Node `parentId` remains the source of truth and `path` remains a derived ancestor list.
- [ ] Validate ownership, parent existence, cycles, and descendant paths during Node moves.
- [ ] Document which concepts belong in Nodes versus specialized tool records.
- [ ] Verify that record-to-Node relationships are explicit and do not imply Page hierarchy or navigation visibility.
- [ ] Verify record creation from a Page associates the record with that Page by default when supported, while allowing general/unassociated records.
- [ ] Verify a record can be displayed in a Page without being associated with it where the product supports that distinction.

## 5. Tool Registry and Configurable Views

- [ ] Finalize the built-in Tool Registry contract and stable tool identifiers.
- [x] Define validated schemas for global tool settings and per-view settings.
- [x] Define the tool launcher and independent tool runtime.
- [x] Define Page placement identity and persistence for embedded tool views.
- [x] Implement initial Tasks view sorting, grouping, compact/list layout, and visible-field controls in Page and standalone views.
- [x] Add Task status and priority filters, including visibility for completed Tasks.
- [x] Support Task title/due-date/priority editing and reopening completed Tasks.
- [ ] Ensure a tool view can specify filters, sorting, grouping, visible fields, and layout.
- [ ] Ensure view settings override global defaults without changing other views.
- [x] Ensure multiple views read and update the same underlying records.
- [ ] Ensure tool-specific records remain owner-scoped and validate references at persistence boundaries.
- [ ] Define a safe extension contract for future integrations; do not support arbitrary executable user code.
- [x] Document the intended contracts for the initial specialist capability families.
- [ ] Do not treat documented contracts as proof that the registry/runtime is implemented or verified.

## 6. Dashboard

- [x] Add dashboard configuration model.
- [x] Add Dashboard Builder in Settings.
- [x] Support widget enable/disable and layout controls.
- [x] Keep homepage dashboard rendering separate from editing.
- [x] Add persistent dashboard layouts.
- [x] Add widget configuration panels.
- [x] Add multiple dashboard layouts.
- [x] Add widget duplication and collapse.
- [x] Add configurable dashboard visibility rules.
- [x] Add Page-bound capability dashboard widgets and presentation configuration.
- [ ] Verify Dashboard Builder actions and saved layouts persist after refresh and re-login.
- [ ] Verify dashboard data sources reference the underlying tool, Node, or record scope without duplicating source records.
- [ ] Review existing dashboard bindings as the Tool Registry and view-placement model are introduced.

## 7. Calendar, Timetables, and Regional Settings

- [ ] Separate calendar configuration from calendar rendering.
- [ ] Verify primary/secondary calendar systems and supported regional settings.
- [x] Add configurable clock settings.
- [x] Add configurable date and calendar settings.
- [x] Add language and region setup.
- [ ] Verify configurable time zone, date/time format, and first day of week end-to-end.
- [ ] Verify Node-linked events and event visibility filters.
- [x] Support event visibility filters.
- [ ] Verify Timetable creation, conflict detection, completion persistence, and compatibility with Calendar.
- [ ] Verify recurrence and date-boundary behavior across configured time zones and calendar systems.

## 8. Onboarding, Preferences, Accessibility, and Localization

- [x] Add configurable Islamic greeting prefix.
- [x] Add configurable time-based greetings.
- [x] Add display-name toggle.
- [x] Add theme and contrast controls.
- [x] Add reduced motion setting.
- [ ] Build guided first-login onboarding.
- [ ] Add and verify onboarding completion state.
- [ ] Add application language preference and verify language changes across the interface.
- [ ] Add font/UI scale where supported.
- [ ] Audit keyboard navigation and visible focus indicators.
- [ ] Audit screen-reader labels and accessible interaction targets.
- [ ] Verify responsive behavior across mobile and desktop layouts.
- [ ] Verify greeting, clock, and preference persistence against the current implementation.

## 9. Security, Reliability, and Test Automation

- [ ] Verify Firebase Authentication and protected routes.
- [ ] Verify Firestore owner-only security rules.
- [ ] Add or verify domain-level validation tests.
- [ ] Add Firestore Emulator/rules integration tests.
- [ ] Add authenticated Playwright tests using a dedicated test account and GitHub Actions secrets.
- [ ] Cover login/logout, protected routes, Page lifecycle, tool views, record creation, and persistence after refresh/re-login.
- [x] Add a GitHub Actions workflow for cloud-based production smoke testing.
- [x] Add an initial Playwright homepage smoke test for HTTP success, visible content, and uncaught page errors.
- [ ] Confirm the first successful run of `.github/workflows/production-smoke.yml`.
- [ ] Run lint and review existing warnings.
- [ ] Review and reduce the oversized authentication bundle through safe code splitting.
- [ ] Perform mobile/responsive and accessibility verification.
- [ ] Perform production smoke testing against the deployed commit and record results in `CURRENT_VERIFICATION.md`.

Safety constraints:
- Use a dedicated test account and disposable test data for browser tests that write to Firestore.
- Keep credentials in GitHub Actions secrets; never commit them to Markdown, source files, logs, or screenshots.
- Do not run destructive test flows against real user data.
- A successful build or homepage smoke test alone is not release sign-off.

## 10. Future Awwab Layer

Awwab work starts only after the FocusOS foundation and its data-integrity contracts are stable and explicitly approved.

- [ ] Define stable FocusOS application/domain APIs.
- [ ] Define read-only assistant context access.
- [ ] Define permission boundaries for automation.
- [ ] Design memory integration.
- [ ] Design planning integration.
- [ ] Design voice integration.

Awwab must use validated application interfaces and must not bypass ownership, permission, or domain rules.

## 11. Completion and Status Rules

- Mark a task complete only when its stated scope is done.
- For tasks that involve behavior, include or identify a verification method.
- Keep actual command results, CI runs, production observations, and known release gaps in `CURRENT_VERIFICATION.md`.
- If architecture changes, update `architecture.md` first and then reconcile affected tasks.
- Prefer small, reviewable changes and additive migrations.
- Preserve user data and meaningful history; do not silently delete or reinterpret records.


## Phase execution checkpoint — 2026-10-18

- [x] Phase 0 audit/phase plan merged (PR #36); issue #7 closed after CI status became observable.
- [x] Phase 1 source CI and existing-site smoke evidence recorded for baseline `6c52a22a99fe2068c55829c6ec22def601b47b05`.
- [ ] Phase 1 production source SHA and deployed Firestore rules verification; do not infer these from Cloud Smoke.
- [x] Phase 2 Page-reference cleanup across known record families merged (PR #39).
- [x] Phase 2 Node path rebuild/repair and chunked writes merged (PR #40); [ ] actual Firestore partial-failure/retry verification.
- [ ] Phase 0 stale PR reconciliation (#21, #8) and historical FOS-001–FOS-038 disposition mapping.


## 2026-11-06 — Phase 2B completion
- [x] Exercise real Firestore data-layer Node path repair with injected second-chunk failure against Firebase emulator.
- [x] Verify partial persisted state, retry of only remaining stale Node, final path consistency, and preservation of unrelated Node fields.
- [x] Add the emulator recovery test to CI and pin the CI runner to Ubuntu 24.04 for Playwright 1.55 compatibility.
- [ ] Finish remaining Phase 2A Page-detachment, association-format, Trash-retention, and Page reparent/reorder preservation checks.


## 2026-11-27 — Phase 2 verification checkpoint

- [x] Page reference-detachment failure/retry is exercised against Firestore emulator on PR #49 head; CI run #516 passed.
- [x] Existing Firestore rules and Node path repair emulator tests passed in the same CI run.
- [x] Playwright browser regression tests passed.
- Phase 2 verification is complete on the PR head. Mark the phase complete after PR #49 merges; Phase 1 deployed Hosting SHA and deployed Firestore rules remain open.

## Source architecture restructuring

The approved source-organization decision is recorded in [D-008](DECISIONS.md#d-008--feature-first-source-organization-2026-11-30) and specified in [architecture.md](architecture.md#15-source-code-organization-and-migration). This work is separate from the existing product/data-integrity phase sequence; it must not silently mark those unrelated gates complete.

1. [x] **Phase 1 — Application shell and bootstrap:** relocate App composition, Vite bootstrap implementation, application layout, and preference runtime into `src/app/`; retain temporary old-path re-exports. Verified by FocusOS CI run [#527](https://github.com/mdanasaaq-design/FocusOS/actions/runs/46428398628) on exact branch head `f62274c22ad23b17a603fedbbcc0a5b274c4fcb0`; `verify` and `e2e` both passed, including emulator and Playwright suites. No deployment was performed.
2. [x] **Phase 2 — Source inventory and boundary map:** Claude's inventory at `40645d86` was reviewed and accepted by ChatGPT on 2026-12-01. Ownership decisions D1–D11 and the approved target mappings are recorded in `architecture.md` §15.5–15.6 and `DECISIONS.md` D-009. No source files were moved during this phase.
3. [ ] **Phase 3 — Shared and infrastructure boundaries (APPROVED TO IMPLEMENT):** move only Firebase initialization, shared date helpers, and the Logo primitive as specified in `architecture.md` §15.6. Preserve old-path compatibility and Firebase singleton identity. All other feature and registry moves remain out of scope.
4. [ ] **Phase 4 — Router, authentication, and profile:** extract routing and migrate auth/profile ownership while preserving protected-route and onboarding behavior.
5. [ ] **Phase 5 — Pages and Nodes:** migrate independently, preserving their separate hierarchy, lifecycle, data access, and tests.
   - **Node-phase test prerequisite:** before Phase 5b, correct the stale `scripts/test-nodeValidation.mjs` assertion that expects a `MODULES` entry with `isNodeModule` (the current registry has no such field), and include the corrected test in `npm test`. Also add the currently standalone, passing `scripts/test-progress.mjs` to `npm test` so Node domain regressions run in CI.
6. [ ] **Phase 6 — Tool system:** separate registry definitions, runtime, launcher, placements, and tool-specific contracts; preserve stable keys and view configuration.
7. [ ] **Phase 7 — Individual tools:** migrate tool surfaces and implementations after storage/ownership review; explicitly resolve Study and Exercise placement from actual behavior.
8. [ ] **Phase 8 — Dashboard, Calendar, Timetables, Settings, and preferences:** migrate by ownership and verify regional/date/preferences behavior.
9. [ ] **Phase 9 — Compatibility retirement and decomposition:** remove wrappers only after reference scans; decompose large components by responsibility where justified.
10. [ ] **Phase 10 — Full regression and release handoff:** run unit/contract tests, lint, production build, Firestore/emulator and browser E2E checks; review documentation and deployment implications. No deployment is implied by source reorganization.

