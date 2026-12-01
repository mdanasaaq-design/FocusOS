# FocusOS — Phase Execution Checklist

**Purpose:** Practical phase gates derived from `PROJECT_AUDIT_AND_PHASE_PLAN.md`.  
**Rule:** Checking a box requires evidence. The dependency graph and worker/file ownership rules are in [MASTER_COMPLETION_PLAN.md](MASTER_COMPLETION_PLAN.md). This checklist remains the verification gate, not a competing roadmap. Deployment requires separate risk review and explicit verification.

**Current sequencing note (2026-12-01):** ARC-01 (source-architecture Phase 3) is verified by CI run #570; TEST-01 is integrated and its `verify` job passed in run #571. Its additional E2E job was pending at the latest checkpoint. DATA-01 is next. Product release-baseline Phase 1 remains open independently. Source moves do not close product workflow, deployment provenance or release gates.

## Phase 0 — Documentation and repository hygiene
- [x] Merge the comprehensive audit/phase plan as a docs-only change (PR #36, merge commit `a0496ae`).
- [x] Reconcile current status, roadmap, verification, durable memory, and changelog with current phase status; historical FOS-001–FOS-038 disposition mapping remains open.
- [ ] Compare stale open PR #21 against main and list only still-missing unique work; retain for selective review of migration and hierarchy work.
- [x] Review PR #8's product-direction notes and selected UI changes against current `main`; useful changes were reimplemented and merged in PR #43. PR #8 is closed as superseded; PR #14 is also closed.
- [x] Resolve issue #7's CI status-tracking concern; push-triggered runs are observable through Actions API (issue #7 closed).
- [ ] Map historical FOS-001–FOS-038 findings to current disposition without rewriting history. Start with high-risk items (Page lifecycle, invalid timezone/locale, date keys/recurrence, Focus persistence, activity query limits, legacy Dashboard sources) and cite current code/tests for each disposition.

## Phase 1 — Release baseline and production truth
- [x] Record latest main SHA and successful CI run (merge commit `a0496ae`; verify run `39115347759` passed lint, tests, build, Firestore rules, and emulator-backed E2E).
- [ ] Establish whether the exact main SHA is deployed to Hosting; record evidence, not assumption. **Blocked:** smoke run `39115347777` passed against the existing URL but the workflow has no deploy step, and no deployment provenance was available.
- [ ] Verify deployed Firestore rules/configuration through an authorized workflow. **Blocked:** repository rules are visible; deployed rules have not been independently inspected.
- [ ] Review current lint warnings and classify actionable warnings.
- [ ] Reconcile or explicitly justify Node 24 in CI versus Node 22 in Cloud Smoke; difference confirmed, rationale not yet documented.
- [x] Confirm smoke workflow runs its configured smoke test file and records test discovery (`production-smoke.yml` lists and runs `playwright.smoke.config.mjs`).
- [ ] Decide deployment timing only after risk review; do not deploy as part of the planning phase.

## Phase 2 — Data integrity and lifecycle

**Status: COMPLETE on main (2026-11-28).** PR #49 merged as main commit `909080056b4290285e3b5fb9293dcea55618f532`. F-04 emulator evidence is CI run #516 (`45992427893`); all Phase 2 checklist gates are checked below. Phase 1 deployment provenance remains separate and open.
- [x] Page deletion matrix: preserve Node documents, Node activity/history, Node values, legacy activity-backed Tasks, reminders, timetables/completions, deadlines, habits/logs, Focus/Pomodoro sessions, exercise logs, and surviving Page associations. Verified by PR #39 final CI run `39116461546` (emulator-backed E2E).
- [x] Inject a reference-detachment failure and prove Page documents are not deleted; validate retry/reconciliation after partial detach. **F-04 emulator evidence (2026-11-27, PR #49, CI run #516):** `scripts/test-pageLifecycle-emulator.mjs` runs the real Page data layer against Firebase Auth and Firestore emulators. A Node detach and the first 400 activity updates commit; an injected failure blocks the final activity batch. The test reads the persisted partial state, confirms both trashed Page documents remain, retries with the default Firestore batch factory, and verifies all 401 associated activity records, Node data, Habit data, surviving associations and unrelated fields are preserved while the trashed Page subtree is removed. The same emulator suite verifies all configured reference collections contain no stale Page references after deletion. The contract test still injects failures across all 11 collections; emulator failure injection is one representative real mid-collection batch failure, not a per-collection matrix. CI run #516 passed both `verify` and `e2e`.
- [x] Prove surviving Page associations remain intact after deleting one of multiple associated Pages. **F-04 evidence (2026-11-25, fixture-backed):** also covered by `scripts/test-pageLifecycle-data.mjs` (array-only, mixed and duplicated associations; a 12-Page subtree across query chunks; 401 records across batches) in addition to the existing E2E specs.
- [x] Test legacy `pageId`-only records and normalized `pageIds` associations. **F-04 evidence (2026-11-25, fixture-backed; emulator-backed 2026-11-27, PR #49):** `scripts/test-pageLifecycle-data.mjs` covers legacy `pageId`-only, `pageIds`-only, mixed, duplicated, missing, empty, null, empty-string, surviving-only and other-Page associations. The emulator suite exercises legacy-only, array-only, mixed, duplicated and subtree-child associations through real Firestore queries. The checks are shape-tolerant: they assert that no reference to the deleted Page remains, that surviving associations and other fields are preserved, and that records without a reference to the deleted Page are not written. They do not assert any normalization, and no migration or common physical schema is implied.
- [x] Test root/descendant Trash timestamps and mixed retention windows. **F-04 evidence (2026-11-25):** `scripts/test-pageTree.mjs` uses the default 30-day window (boundary, ±1 ms, Timestamp-like values, missing/null/empty/malformed/invalid timestamps never purged, fail-closed ancestor) and `scripts/test-pageLifecycle-data.mjs` checks the stored timestamp, a purge date exactly 30 days later, and the purge itself. The documented 30-day window is the only retention policy asserted; mixed-window subtree planning remains covered by the existing planner tests.
- [x] Test Page subtree restore/trash/delete with nested descendants and invalid IDs (unit and emulator-backed E2E coverage; see `CURRENT_VERIFICATION.md`).
- [x] Pure tests cover Node parent/path invariants, cycle/missing-parent rejection, and path reconstruction. Firestore emulator coverage now invokes the actual `repairNodePaths()` data-layer function.
- [x] Test Page reparent/reorder does not rewrite Node relationships or record ownership. **F-04 evidence (2026-11-25, fixture-backed; emulator-backed 2026-11-27, PR #49):** `reparentPage` and Page reorder (`navigationOrder` through `updatePage`) write only Page documents; Page parents (for reorder), the complete configuration of every reordered Page apart from `navigationOrder`, every Node (`parentId`, `path`, fields), Node values and history, and every record association are unchanged. The emulator suite independently verifies Page reparent/reorder preserves Node hierarchy/fields and an associated activity record. `reparentNode` is covered separately (descendants, paths, fields, subcollections, failed later chunk repaired by `repairNodePaths`).
- [x] Test chunked writes and recovery after partial failure. Firestore emulator test seeds 451 Nodes, commits the first 450 path updates, injects failure before chunk two commits, reads back the partial persisted state, retries through the real data-layer repair function, and verifies all paths plus unrelated fields. The adapter-level unit test remains as fast deterministic coverage.
- [x] Page deletion preserves Node documents and Node activity/value subcollections in emulator-backed E2E. Node-document deletion policy remains a separate lifecycle decision.

## Phase 3 — Tool registry and record/view architecture
- [ ] Build an inventory of every registry key: UI entry, runtime status, supported context, actual record collection, configuration schema, and test coverage.
- [ ] Verify standalone and embedded views operate on the same records.
- [ ] Verify filters/sorting/grouping/layout/visible fields do not mutate records or other views.
- [ ] Test Task migration dry run, additive copy, deterministic IDs, idempotency, deduplication, update mirroring, rollback, and metadata preservation.
- [ ] Define separate migration plans for Habits, Focus sessions, Exercise/Measurements, Goals, and other specialist records.
- [ ] Decide the explicit import/retirement path for legacy Study/Work and academic collections.
- [ ] Do not remove legacy data/routes until replacement and rollback are verified.

## Phase 4 — Core functional workflows
- [x] Product-alignment regressions: Dashboard clock outside the widget grid; Calendar selected-day details visible; Task priority required and optional estimate persisted; Habit reminder time required. PR #43 head CI and emulator-backed E2E passed; full manual/responsive verification remains open.
- [ ] Page creation, editing, ordering, navigation visibility, child nesting, reparenting, archive, Trash, restore, permanent delete.
- [ ] Node create/edit/reparent/archive and descendant navigation/history/values.
- [ ] Tool discovery/launch and Page placement add/remove/configure.
- [ ] Tasks create/edit/complete/reopen, status/priority, due date, associations, refresh and re-login.
- [ ] Calendar events, recurrence, filtering, preferences, and Page/Node associations.
- [ ] Timetable creation, conflict detection, completion, recurrence, and Calendar relationship.
- [ ] Habits completion, streaks, reminders, history, and configured day semantics.
- [ ] Focus/Pomodoro pause/resume, expiry, reload, completion, and duplicate prevention.
- [ ] Exercise/Measurements/Goals progress and history consistency.
- [ ] History edit/hide/undo/export semantics and backup completeness.
- [ ] Onboarding and Settings persistence, invalid values, save failures, and unsaved edits.
- [ ] Audit all visible buttons, links, toggles, menus, forms, and destructive actions.

## Phase 5 — Dates, timezone, preferences
- [ ] Verify day keys and recurrence at UTC/local midnight, including Asia/Kolkata.
- [ ] Verify invalid/missing timezone and locale normalization on old profiles.
- [ ] Verify time zone, date/time formats, first day of week, and Hijri adjustment/fallback.
- [ ] Verify language/RTL and accessibility preferences across major routes.
- [ ] Confirm existing records are not silently rewritten by preference normalization.

## Phase 6 — UX, accessibility, performance
- [ ] Test 320px, 375px, 768px, and desktop layouts with long text, nested navigation, dialogs, forms, and grids.
- [ ] Complete keyboard-only navigation and visible focus pass.
- [ ] Check accessible names, semantic headings, labels, dialogs, target sizes, contrast, and reduced motion.
- [ ] Verify loading, empty, success, validation, permission-denied, offline, and failure states.
- [ ] Measure current production bundle; only then decide whether to split the authentication chunk.
- [ ] Remove/redirect obsolete routes and stale links only after dependency/usage inventory.

## Phase 7 — Migration and legacy retirement
- [ ] For each tool migration, define backup, dry run, additive copy, idempotency, count/identity/history verification, rollback, and retirement window.
- [ ] Verify migration using disposable/emulator data before any real-data use.
- [ ] Require explicit user action for migration; never run data migration automatically at login/startup.
- [ ] Keep old collections intact until the retention decision and release window are complete.
- [ ] Document every legacy route/component/collection as keep, adapt, redirect, or retire.

## Phase 8 — Release candidate
- [ ] Full CI passes: lint, unit/domain tests, production build, Firestore rules, emulator E2E.
- [ ] Review diff, warnings, security/data risks, and skipped checks.
- [ ] Confirm backup/export and rollback readiness for any data-affecting release.
- [ ] Deploy the approved main SHA through the authorized workflow.
- [ ] Record exact deployed revision and deployment evidence.
- [ ] Run production smoke against the deployed version.
- [ ] Perform authenticated spot checks and record results in `CURRENT_VERIFICATION.md`.
- [ ] Update `PROJECT_STATUS.md`, `tasks.md`, and `CHANGELOG.md`; do not claim production-ready if a required gate remains open.

## Phase 9 — Optional expansion
- [ ] Score candidate ideas by user value, architecture fit, risk, and maintenance cost.
- [ ] Keep Awwab deferred until stable domain APIs and permission boundaries are documented and tested.


## Execution update — 2026-10-18
- Phase 0 plan is merged and issue #7 is closed. Phase 0 remains partially open for PR #21 item-level reconciliation and historical FOS-001–FOS-038 disposition mapping; PR #8 is closed as superseded.
- Phase 1 source CI and existing-site smoke evidence are recorded, but exact deployed source SHA and deployed Firestore rules remain unverified. No deployment was performed.
- Phase 2 PR #39 (Page reference cleanup), PR #40 (Node path repair/reparent recovery) and PR #49 (Page lifecycle Firestore emulator verification) are merged after successful CI. PR #49 closes the real Firestore partial-write/retry gate for the tested representative mid-collection failure; see the scoped limitation in the F-04 evidence above.


## Phase 0 triage checkpoint — 2026-10-18
- Open PR inventory after PR #43 merged: PR #21 remains open for item-level review. PR #8 was closed as superseded after selected UX changes were ported in PR #43; PR #14 is not open. Issue #7 is closed after CI status visibility was verified.
- PR #21 is not merge-ready (`mergeable: false`) and contains overlapping architecture/lifecycle changes. Preserve only deltas proven absent from main; its data-model/migration material and authentication logout/re-login E2E deserve a fresh isolated review.
- PR #8 is closed as superseded. Its useful UX requirements now live in `PRODUCT_DIRECTION.md` and selected changes are merged through PR #43. Do not treat its old completion checklist as current test evidence.
- Historical FOS backlog remains a separate disposition task; the audit text is retained unchanged pending item-by-item evidence mapping.


## Phase 2B completion — 2026-11-06
- [x] Reparent and repair path writes use one sequential chunk executor with Firestore-safe 450-write batches.
- [x] Partial commit is proven against the Firebase Firestore emulator through `repairNodePaths()` itself: 450 writes persist, the injected second chunk fails, and a fresh repair reads persisted state and repairs only the remaining stale Node.
- [x] Verify 451 documents, final path correctness, retry idempotency, and preservation of unrelated Node fields.
- [x] CI runner pinned to Ubuntu 24.04 because Playwright 1.55 does not support dependency installation on the then-current `ubuntu-latest` Ubuntu 26.04 image.
- Phase 2B is complete. Phase 2 overall remains open. **Updated 2026-11-25 (F-04):** the fixture-backed checks for surviving multi-Page associations, legacy association formats, Trash retention timestamps and Page reparent/reorder preservation are now in place (see "F-04 test evidence" below). The one item still outstanding is emulator-backed verification of Page reference-detachment failure and retry (the first Phase 2 box above, left unticked). Earlier text in this section that listed the other four items as open is historical.



## F-04 test evidence — 2026-11-25
- New tests are pure-Node and fixture-backed (`scripts/support/fakeFirestore.mjs`) and run in `npm test`. Each check in `scripts/test-pageLifecycle-data.mjs` is tagged `[REQ]` (documented requirement) or `[IMPL]` (current implementation behavior that is not a documented requirement).
- **Emulator-backed tests that remain unverified:** (1) no emulator-backed F-04 test exists: reference-detachment failure and retry, Page reorder, and the legacy association shapes have not been exercised against real Firestore queries (`in`, `array-contains-any`) or real batch semantics; (2) the existing emulator suites (rules, Node path repair, Playwright E2E) were not run in the authoring environment; (3) CI had not run on this change when it was written.
- **Historical status (written before PR #49):** Phase 2 was still open pending emulator-backed Page reference-detachment failure/retry. **Superseded 2026-11-28:** PR #49 merged and its CI run #516 passed; see the completion note above.
- **Retry coverage, precisely:** all 11 reference collections are failure-injected at contract level with an abort assertion and a retry assertion (orchestration only). Data-level retry is demonstrated at three representative failure points, not all 11.


## F-04 emulator verification — 2026-11-27

- **Verified PR head:** `19016ca21c51be211e141317957aacb38b715cf1`; FocusOS CI run #516 ([45992427893](https://github.com/mdanasaaq-design/FocusOS/actions/runs/45992427893)) passed `verify` and `e2e`.
- **Passed:** lint (25 warnings, 0 errors), unit tests, production build, Firestore owner-only rules, Node path repair emulator, Page lifecycle emulator and Playwright browser regression.
- **F-04 scope:** real Page reparent/reorder, legacy association query shapes, mid-collection batch failure, persisted partial state, retry and record/association preservation are now exercised against Firebase emulators.
- **Phase 2:** complete on main after PR #49 merged on 2026-11-28 (`909080056b4290285e3b5fb9293dcea55618f532`). CI run #516 passed `verify` and `e2e`. Phase 1 deployment provenance remains a separate open gate.
