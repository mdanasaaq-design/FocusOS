## Current execution snapshot — 2026-12-08

- FocusOS now follows docs/MASTER_DEVELOPMENT_ROADMAP.md, a sequential 12-phase product-layer plan. Phase 0 repository audit is the only active phase.
- docs/FILE_OWNERSHIP_MATRIX.md assigns one primary owner phase to every file in the 150-file audited tree. Files freeze after their owner phase passes acceptance; necessary later fixes require a recorded exception and regression test.
- Audited integration branch: work/phase-2-3-mainline-integration at e6acb1d; PR #91 is open/draft and mixed scope. Preserve its work; do not merge it as-is.
- Latest exact-head CI: verify passed; Playwright 50/51 with one Goals progress failure. Lint 20 warnings; build passed with 647.96 KB App chunk; four high dependency advisories remain.
- Full behavioral/source audit and documentation reconciliation are still in Phase 0. Old Phase 0–4 percentages are superseded and must not be reused.
- Product principle: every feature must pass Engineering, Product and Experience acceptance.

## Current execution snapshot — 2026-12-05

- Current repository: mdanasaaq-design/FocusOS; main baseline `1aa2fbf98318c362febf6a767aa2597ab32ab436`; Firebase project `focusos-7cd08`.
- Phase 0 and Phase 1 are complete. Phase 2 is estimated at 44%; Phase 3 at 18%; these estimates remain unchanged until current integrated acceptance gates pass.
- PR #90 Habits (P2C-02) is complete; CI #836 passed verify, emulator and browser suites.
- PR #91 (`work/phase-2-3-mainline-integration`) integrates Goals, Fitness, Study/Work import, Dashboard layout/widgets, regional settings/localization and quality coverage. CI #47414028362 passed verify and emulator regressions; Playwright reported 37 passed / 2 failed. The failures were a missing wait for Dashboard save confirmation and ambiguous Study hierarchy text locators. Both test assertions have been corrected; rerun is pending.
- Continue with the corrected PR #91 CI gate, then dependency-ordered Phase 2 residuals and Phase 3 quality/compatibility acceptance. Do not infer completion from implementation presence.
- Production Hosting source SHA and deployed Firestore rules remain independently unverified. No production deployment or production-data operation is authorized by this work.

---

## Current execution snapshot — 2026-12-04

- Current repository: mdanasaaq-design/FocusOS; local verified main baseline: 283fb2f68dbc4472d81357a3939917da2f1d4c7b; Firebase project focusos-7cd08.
- Phase 0 and Phase 1 are complete. P1-01–P1-05 verification evidence is recorded in CURRENT_VERIFICATION.md.
- Phase 1 merges: PR #67 (backup/restore emulator), #72 (Auth/owner isolation), #76 (network failure), #77 (Node lifecycle/cross-owner boundaries), #78 (clean-account restore), #81 (shared-record emulator contract), and #83 (legacy v2 Settings warning). All corresponding CI checks passed.
- Page lifecycle and shared-record separation are verified by the Page lifecycle and browser regression suites (PR #49 CI #516, PR #67 CI #644, PR #72 CI #656) plus the shared-record emulator contract (PR #81, main CI #679) and the legacy v2 warning-before-restore UI test (PR #83, CI #680).
- PR #70 Task completion/reopen reliability is merged as bdef475; full P2A-04 acceptance remains open.
- P2A-01 Page Builder/runtime is active on branch feat/p2a-01-page-builder-runtime. Initial changes add Page custom-field editing, child-content/collapsed-navigation settings, independent sidebar/Dashboard ordering, pin/unpin promotion handling, subscription error states, and authenticated E2E coverage for empty Pages, validation, Node association and re-login. PR #87 CI #726 passed the verify job, Firestore Emulator regression steps and all 24 Playwright browser tests. Four of five acceptance bullets are verified; explicit save-error and permission-state UI verification remains open.
- User's Windows run on main 283fb2f: npm ci, npm test and npm run build passed; lint reported 25 warnings and 0 errors. npm reported 11 vulnerabilities (2 moderate, 8 high, 1 critical); exact advisory/package details remain uninspected, so no dependency changes were made.
- Current remaining engineering estimate: 28–50 focused hours across Phase 2 (16–28 h), Phase 3 (8–14 h) and Phase 4 (4–8 h).
- Phase 1 used disposable Firebase Emulator accounts only. No production user data, deployment or production rules change occurred.
- Production Hosting source SHA and deployed Firestore rules remain independently unverified; deployment still requires owner approval.

---

# FocusOS — Project Memory

## Historical execution state (2026-10-18; retained for traceability)

- Phase 0 plan merged; Phase 1 verification baseline recorded. Production deployed SHA and deployed Firestore rules remain unverified.
- Phase 2A Page-reference preservation merged as `07935d4`; final PR CI passed, including emulator-backed preservation of known record families and Node history/value subcollections.
- Phase 2B Node path repair/chunked reparenting merged via PR #40; actual Firestore chunk-failure/retry recovery remains unverified, so Phase 2 is not complete. **Superseded for the chunk-failure/retry recovery gate (annotated 2026-11-24):** the 2026-11-06 Phase 2B verification in `CURRENT_VERIFICATION.md` records an emulator-backed `repairNodePaths()` failure/retry test, and CI run 42239431949 on `beb203d` reports it passing (see the update below). The original sentence is kept as history; Phase 2 overall is still not complete.
  - **Update (reconciled 2026-11-24):** `CURRENT_VERIFICATION.md` records the emulator-backed `repairNodePaths()` failure/retry test (`scripts/test-nodePathRepair-emulator.mjs`) as the Phase 2B recovery evidence, and FocusOS CI run 42239431949 on `beb203d` succeeded (`verify` and `e2e`, including that test and the Playwright browser regression tests), per ChatGPT's independent check of GitHub (supplied to the implementation engineer; not observed directly in this session). Phase 2 overall remains open.
  - **Cloud Smoke:** run 43860969078 on `beb203d` failed at Chromium installation; the production website test was skipped. That is a runner/browser-installation failure and says nothing about the production site. The deployed Hosting SHA and deployed Firestore rules are not verified. CI success is not deployed-production verification.
- PR #8 was closed as superseded after selected UX changes were reimplemented and merged in PR #43. PR #14 and issue #7 are closed. PR #21 remains open for selective architecture/data-migration review.

## Project Identity

- Project: FocusOS
- Repository: `mdanasaaq-design/FocusOS`
- Firebase project: `focusos-7cd08`
- Primary purpose: configurable single-user personal operating system
- Future assistant layer: Awwab, not part of the current foundation

## Ownership and Roles — current

- User: product owner and final approver for product direction, production deployment, production-data operations, and irreversible/security-sensitive decisions.
- ChatGPT: primary product/architecture/engineering owner; inspects the repository, implements and integrates work directly in GitHub, tests, reviews diffs, maintains documentation, and commits/pushes through authorized tools.
- Claude: documentation, ideas, suggestions, and independent implementation/architecture review. Claude does not own implementation or GitHub publication in the current workflow.
- Perplexity: technical research and evidence comparison only when a decision materially benefits from external research.
- Antigravity is not part of the FocusOS workflow.

## Locked Product Decisions

1. FocusOS must adapt to the user.
2. The fixed system areas are Dashboard, Pages, Calendar, and Settings; Tools are discovered/launched through a separate tool-launching surface.
3. User-created workspaces use the Page model; general-purpose organizational entities use the Node model. Page and Node hierarchies are distinct.
4. Nodes support unlimited parent-child nesting.
5. Capabilities attach to Nodes.
6. Users should eventually be able to create their own capabilities.
7. Dashboard content and layout are completely customizable.
8. Calendar and regional settings are configurable.
9. Accessibility is a first-class system concern.
10. Awwab must be built later on top of FocusOS rather than becoming its foundation.

**Resolved by D-009 (2026-12-03):** capabilities are distinct reusable behavior definitions, and Nodes may reference supported capabilities. The reference does not change Node identity or merge Node, Page, capability, tool, and operational-record models. This aligns the PRD, architecture, module registry, and current Node data contract.

## Greeting Decision

The default greeting uses a configurable Islamic prefix and a separate time-based greeting. The default prefix is `Assalamualaikum warahmatullahi wabarakatuhu`. The prefix and time greeting are rendered as separate header lines.

The prefix, time messages, custom greeting mode, and display-name inclusion are configurable.

## Page Model Decision — 2026-09-30

The previous Workspace implementation was too close to a generic Node/folder manager. The intended product model is now explicit:

- Pages are user-facing workspaces; Nodes are a distinct general-purpose organizational model. Do not conflate Page and Node hierarchies.
- The **Pages** area is the user-facing Page Builder.
- Parent-child hierarchy is structural only.
- Legacy Workspace routes/components are not an intended product surface and must be removed or redirected safely.
- Settings controls how a Page works: fields, capabilities, capability configuration, visibility and presentation.
- A Page may be allowed in the left sidebar, but sidebar visibility is opt-in.
- A Page may be allowed on the Dashboard independently.
- Page Detail is the runtime surface for using the configured Page.
- Dashboard, Pages, Calendar and Settings are the fixed system areas; Tools use a separate launcher surface.

This separation is the basis for the Oct 1 usable FocusOS release.

**Resolved 2026-12-03:** new Pages now default to hidden from primary navigation and Dashboard, matching the opt-in product contract. Existing saved visibility settings are preserved. Pages remain creatable/configurable in both the Pages area and `/settings/configuration`.

## Technical Context

- React
- Vite
- Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting
- Node.js 24 is the documented standard, matching the primary CI workflow. The Cloud Smoke workflow uses Node 22 (audit item REL-06, Phase 1; no workflow change is made here).

## Existing Implementation Notes

- Login is working.
- Firestore rules have been deployed successfully.
  - **Historical statement (annotated 2026-11-24):** this records an earlier deployment report and is kept as history. The currently deployed Firestore rules have not been verified in the latest audit (`CURRENT_VERIFICATION.md`, `PROJECT_STATUS.md`); repository rules are visible, but deployed rules have not been independently inspected.
- Production build succeeds, with a large JavaScript chunk warning that should be addressed later.
- Dashboard Builder was added to Settings and merged through PR #1.
- Homepage Dashboard rendering is separate from the editing builder.
- Existing legacy functionality must be migrated carefully rather than removed immediately.

## Important Constraints

- Preserve real user history.
- Do not commit `.env` files.
- Avoid destructive migrations.
- Verify builds and relevant tests before deployment.
- Keep architecture and implementation documents synchronized.

## Documentation Contract

The following files are the project source of truth:

- `prd.md`
- `architecture.md`
- `rules.md`
- `design.md`
- `tasks.md`
- `memory.md`

When a major product or architecture decision changes, update the relevant document in the same work cycle.

## Current Builder State — 2026-09-30

*Historical snapshot (annotated 2026-11-24): this section describes the state on 2026-09-30 and is preserved as history. It is not a description of current behavior. In particular, "Pages remain hierarchy-focused; Settings remains the configuration surface" does not match source at `beb203d`: Pages are created and configured in the Pages area (`/pages`), and `/settings/configuration` also creates and configures Pages. See `design.md` section 7 and the discrepancy note under the 2026-09-30 decision above. Which surface is canonical remains an open owner question.*

The Universal Node Builder now persists node identity, custom fields, capability bindings, capability configuration, visibility/presentation settings, and Node-bound Dashboard widget instances. Dashboard widget instances support saved view and title overrides. Pages remain hierarchy-focused; Settings remains the configuration surface. Legacy Workspace code is cleanup debt, not a product requirement.

## Page Architecture Decision — reconciled 2026-10-16

- Page hierarchy and Node hierarchy are distinct and must not be conflated.
- Pages organize user-facing workspaces; Nodes are general-purpose organizational entities.
- The Pages area is the Page Builder. New Pages can start empty and expose only fields, capabilities, child content, navigation visibility, and presentation that the user configures.
- Settings is the configuration surface where the relevant configuration is supported; Page Detail is the runtime surface.
- Page and Node moves/deletions must preserve unrelated relationships, underlying records, stable IDs, and history.
- The fixed system areas are Dashboard, Pages, Calendar, and Settings. Tools are discovered and launched separately, and may run standalone or as Page views.
- `architecture.md` is authoritative for the current technical contract; reconcile this memory when that contract changes.



## Current Audit and Phased Execution Plan — 2026-10-18

- Audited main baseline: `2818f03c45384e9fe2e97e92e4a4c265098470d3`; its GitHub CI run `38890113167` passed.
- The audited main revision is not confirmed deployed to Firebase Hosting; a production smoke run does not deploy source code.
- PR #33, #34, and #35 are merged. Older open PRs #21, #14, #8 and issue #7 require explicit stale-work triage; do not merge old branches without comparing their unique changes to current main.
- Current consolidated plan: `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`; phase gates: `docs/PHASE_EXECUTION_CHECKLIST.md`.
- Sequence: documentation/branch hygiene → deployment and rules baseline → data integrity/lifecycle → tool/record models → functional workflows → timezone/preferences → accessibility/responsive/performance → reversible migration/legacy retirement → release sign-off → optional expansion.
- Current high-risk gaps: latest deployment provenance; broader Page-deletion preservation for Nodes/history/values and non-Task records; Node/Page hierarchy and partial-write recovery edge cases; other specialist tools still using legacy activity storage; migration verification; manual mobile/accessibility/timezone checks; deployed Firestore rules parity.
- This audit was documentation-only: no application source edits, build, or deployment.


## Execution update — 2026-10-18
- Current main after PR #40: `91801201e9b48e6d4fff128b6c619b3d34cf9740`.
- Issue #7 is closed; push-triggered CI and existing-site Cloud Smoke are observable, but neither establishes deployed source SHA or deployed Firestore rules.
- PR #39/#40 merged after successful CI; real Firestore partial-write/retry behavior remains a Phase 2 gate.
- Keep PR #21 open until unique changes are compared against current main; PR #8 was closed as superseded, and PR #14 is not currently listed open.


## Current phased execution model — 2026-12-03

The active completion sequence is in `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md` and `docs/PHASE_EXECUTION_CHECKLIST.md`: (0) audit/scope lock, (1) secure foundation, (2) product workflows, (3) quality/settings/compatibility, and (4) release verification. The old 23-package / 128-point schedule and calendar estimates are historical only. Revalidate old findings against current source; do not derive an overall completion percentage from relative effort points. Main baseline: `909080056b4290285e3b5fb9293dcea55618f532`. PR #49's Page lifecycle emulator verification is merged. Deployed Hosting SHA and Firestore rules remain unverified.


## Remaining-work plan — 2026-12-04

- Authoritative execution sequence: `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`; phase acceptance checklist: `docs/PHASE_EXECUTION_CHECKLIST.md`.
- Planning baseline: main `be29e521d76b8a9ad059aacec275098a3fb3bb30`.
- Estimated phase completion: Phase 0 100%; Phase 1 85%; Phase 2 40%; Phase 3 10%; Phase 4 0%. These are scope estimates, not test pass rates or a weighted overall score.
- Estimated remaining effort: 30–54 focused engineering hours, subject to PR review/CI, safe-account access and discoveries.
- Immediate dependency: finish PR #61 additive restore integration/CI, then safe-account recovery rehearsal and remaining Phase 1 invariants. Do not use production data.
- PR #60 Timetable integrity is merged and CI #613 passed; post-merge main CI #614 and Cloud Smoke #71 passed.
- Production Hosting SHA and deployed Firestore rules remain unverified; no deployment has been authorized/performed.


### Reforecast after PR #61 merge — 2026-12-04

- PR #61 additive JSON restore merged to main as `6f1270d724a5b04e351200c889c56a4d80818e34`; main CI #617 and Cloud Smoke #72 passed.
- Phase 1 estimate is now 85%; the safe-account restore rehearsal and remaining Page/Node/shared-record invariants remain open.
- Main baseline for the documentation plan is `6f1270d724a5b04e351200c889c56a4d80818e34`.


## Task-level completion plan — 2026-12-04 (current)

- Current planning baseline: main `edef7b474e025382e855d241c98993c21c971318`.
- Authoritative detailed execution plan: `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`; acceptance checklist: `docs/PHASE_EXECUTION_CHECKLIST.md`; ordered task register: `tasks.md`.
- Phase estimates: 0 100%, 1 85%, 2 40%, 3 10%, 4 0%; remaining 30–54 focused engineering hours. Estimates are phase-scope estimates, not overall product percentage.
- Historical planning note: P1-01–P1-05 have since been completed; the remaining register is P2A-01–P2A-05; P2B-01–P2B-03; P2C-01–P2C-05; P2D-01–P2D-03; P3-01–P3-07; P4-01–P4-05.
- Historical next-task note at planning time: P1-01. Current next task is P2A-01 Page Builder/runtime.
- PR #61 additive restore merged at `6f1270d`; main CI #617 and Cloud Smoke #72 passed. Main baseline `edef7b4`: main CI #623 and Cloud Smoke #74 passed.
- Deployed Hosting SHA and deployed Firestore rules remain independently unverified. No deployment was authorized/performed.
- Earlier 2026-12-04 plan notes that still say PR #61 is pending or list `be29e521` as the latest baseline are superseded by this section and current `PROJECT_STATUS.md`.
