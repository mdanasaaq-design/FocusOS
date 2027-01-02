# ClarityOS — Continuous Product, Architecture and Release Audit

## Phase 7 review status

The findings below describe the original audit baseline. For current implementation and test results see [current verification](../CURRENT_VERIFICATION.md). The draft covers action-scoped Page recovery, shared typed input, revision checks, task drafts, owner settings and explicit Study conversion. Device recovery is limited to opted-in new-task drafts. Full offline startup and the other planner acceptance scenarios remain open.

**[Expanded V1](../prd.md#expanded-v1-planner)** — Track dropped or duplicated history at page boundaries, repeated capture, overlap, daylight-saving changes, stale layout saves and offline account leakage. Require reproducible evidence before closing each risk.

**Status:** Phase 0 baseline audit exit passed; current findings and ownership are governed by the active roadmap.  
**Started:** 2026-12-08  
**Repository:** `mdanasaaq-design/FocusOS`  
**Original audited implementation baseline:** `work/phase-2-3-mainline-integration` at `e6acb1df01c7a9d723b5040d23787901aede66b3`  
**Historical documentation transition:** PR #92, branch `docs/layered-roadmap-transition`; base `main` at `1aa2fbf98318c362febf6a767aa2597ab32ab436`.  
**Main source baseline at start of this reconciliation:** `main` at `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`  
**Historical inventory baseline:** 150 tracked files, including 77 under `src/` (2026-12-08). Current main has 156 tracked files, including 76 under `src/`.  
**Owner:** FocusOS product owner  
**Execution:** ChatGPT; Phase 0 exit accepted 2026-12-21.

> This document tracks audit coverage and evidence. It is not a claim that every file has already been read or that the product is release-ready.

**Current reconciliation overlay — 2026-12-26**

- Mainline CI #51945479421 passed on the audited source baseline SHA `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`.
- Phases 0–3 and Phase 5 are accepted. Phase 4 remains parked by explicit product-owner direction. Phase 6 is the next active phase.
- Phase 5 exact-head evidence is recorded in CURRENT_VERIFICATION.md: CI #51607950411 passed five Firestore emulator suites and authenticated Playwright 30/30. Historical authentication findings below predate those fixes and must not be read as current Auth status.
- PR #97 and PR #99 are open/unmerged Phase 4 candidates. PR #99's inspected head `b2dde9fba5bfeeee2922b70a14057d31cc69d989` passed verify and E2E in CI #51770012365, but its branch is 37 commits ahead and 2 commits behind current main and is not accepted. Do not merge or continue it unless the owner reopens Phase 4.
- Phase 6 remains responsible for AUD-056, AUD-061, AUD-064, AUD-066, AUD-072 and AUD-082. Later-phase ownership for former Phase 4 work is governed by the current roadmap, not historical owner labels in baseline finding text.
- **Current active finding count:** 95. AUD-111 was withdrawn as a duplicate of existing AUD-086 after current-main source inspection; additional Profile Setup and SystemPreferences evidence is merged into AUD-086. Phase 8 remains the owner.
- The baseline audit below remains useful traceability for its original source snapshot. Where old Phase 4/5 statuses conflict with this overlay, use the current roadmap, PROJECT_STATUS.md and CURRENT_VERIFICATION.md.

## 1. Objective

Continuously compare the real FocusOS implementation against the owner's intended product, approved decisions, technical contracts and production requirements. Find and resolve:

- Incorrect or misunderstood product concepts and workflows.
- Frontend defects, confusing UX, inconsistent language, layout and interaction behavior.
- Backend defects, invalid contracts, data loss, duplication, race conditions and weak recovery.
- Authentication, authorization, Firestore rules and privacy weaknesses.
- Missing, misleading, weak or false-positive tests.
- Accessibility, localization, responsive, browser and performance issues.
- Documentation drift, contradictory requirements and obsolete decisions.
- Deployment, backup, observability and release-readiness gaps.

The full baseline audit is the Phase 0 gate. No new implementation phase starts until the repository, product scope, file ownership, findings and active documentation pass the Phase 0 exit gate. After that, audit the touched code within each active phase; implementation phases remain strictly sequential.

## 2. Governing sources and conflict policy

Read and reconcile these sources before deciding that code is correct:

1. Explicit owner instructions and corrections in project conversations, where retrievable.
2. Approved durable decisions in `docs/DECISIONS.md`.
3. `prd.md` for intended product behavior.
4. `architecture.md` for domain boundaries, data ownership and technical invariants.
5. `design.md` for navigation, visual and interaction contracts.
6. `PRODUCT_DIRECTION.md` for current user-facing direction.
7. `rules.md`, `AGENTS.md`, and `CLAUDE.md` for project constraints and workflow.
8. `docs/MASTER_DEVELOPMENT_ROADMAP.md` for the active delivery order and exit gates.
9. `docs/FILE_OWNERSHIP_MATRIX.md` for file ownership and freeze status.
10. [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md) are historical traceability only.
11. Actual code, callers, tests, Firestore rules and observed behavior for implementation evidence.
12. `CURRENT_VERIFICATION.md` for checks actually run; it is never proof of requirements by itself.

When sources disagree:
- Do not silently choose the easiest interpretation.
- Record the exact conflicting statements and source locations.
- Determine whether an owner-approved decision already resolves the conflict.
- If unresolved and materially changes product behavior, mark **Decision accepted; implementation/verification pending**; do not invent a product decision.
- Once resolved, update all affected source-of-truth documents and add a decision record where durable.
- Check existing user data and migration compatibility before changing implementation.

## 3. Audit method

For each file in scope:

1. Record the exact branch and commit SHA being inspected.
2. Read the complete file, including all line ranges for large files.
3. Trace imports, exports, callers, routes, data access, shared components and affected contracts.
4. Compare implementation with PRD, architecture, design, decisions and owner intent.
5. Check validation, authorization, null/legacy/malformed input, loading/empty/success/error states, retries, concurrency and lifecycle behavior as applicable.
6. Inspect tests for meaningful assertions and failure-path coverage; add regression tests for confirmed defects.
7. Run the narrowest useful checks; run integrated lint, unit, emulator, browser and build verification at package gates.
8. Review the complete diff and update this ledger plus relevant source-of-truth and verification documents.
9. Mark a finding resolved only after code and relevant verification evidence exist.

A green build, lint run or unit suite is not production sign-off. Do not infer behavior from component names, comments, mock data or documentation alone.

## 4. Finding severity and disposition

- **P0 — Critical:** exploitable security issue, confirmed cross-user data exposure, irreversible data loss, or production outage. Stop affected release/workflow and escalate.
- **P1 — High:** major data-integrity failure, broken core workflow, serious authorization gap, or release blocker.
- **P2 — Medium:** significant UX, correctness, compatibility, accessibility, performance or reliability defect.
- **P3 — Low:** minor inconsistency, copy/terminology, maintainability or polish.
- **Decision:** product/architecture ambiguity requiring owner direction.
- **Recommendation:** improvement with a clear rationale; not automatically a defect.

Each finding must include: ID, severity, source file and line(s), observed behavior, expected behavior and its authoritative source, reproduction/evidence, user/data impact, recommended correction, tests required, status and commit that resolves it.

Statuses: **Open**, **Investigating**, **Owner decision required**, **Accepted**, **In progress**, **Fixed — verification pending**, **Verified**, **Deferred with rationale**, **Won't fix (owner-approved)**.

Do not hide findings by lowering severity, weakening tests, suppressing warnings or changing requirements to match accidental behavior.

## 5. Audit workstreams and coverage register

Coverage is recorded per file and commit in the audit log below. A workstream is not complete merely because representative files were inspected.

| Workstream | Scope | Status |
|---|---|---|
| Product vision and requirements | Original vision, PRD, product direction, decisions, user workflows | All 14 PRD §14 criteria mapped; detailed subrequirement/caller/persistence/test gaps are recorded in the traceability sections and assigned to owner phases |
| Architecture and data contracts | Pages, Nodes, capabilities, tools, views, ownership, associations, lifecycle | All 77 tracked source files reviewed; cross-file requirement and test traceability pending |
| Frontend | Every route, page, component, shared UI and interaction | All 77 tracked `src/` files reviewed line by line; browser/visual acceptance and traceability pending |
| Backend/data layer | Every data module, application service, domain rule and Firebase integration | Source review complete; real-emulator failure coverage and requirement traceability remain |
| Security | Auth, route guards, Firestore rules, indexes, config and privacy | Owner-scoped Firestore rules reviewed; Auth session isolation and Hosting header findings remain open |
| Tests and CI | Every test/script/workflow, assertions, omissions and flaky behavior | Full line-by-line source review complete for all nine unit/domain tests, 57 E2E declarations, 16 test/support/config scripts, both workflows, Playwright configs and production smoke test; Phase 3 exact-head CI #51079631267 passed unit/regression, lint, build, five emulator suites and 27 authenticated browser tests. Broader Phase 10/11 acceptance remains pending |
| Localization/accessibility | i18n, RTL, dates, keyboard, semantics, contrast and responsive behavior | Phase 3 shared semantic palette, WCAG AA token checks, density, text-scale, focus, reduced-motion and forced-colours contracts verified in CI #51079631267; six tagged route-level browser checks and broader localization/RTL acceptance remain assigned to Phase 10 |
| Performance/maintainability | Bundle, dependency risk, dead code, duplication and complexity | Known findings recorded; profiling and architecture decisions pending |
| Documentation | All Markdown, consistency, links, status and decision history | Phase 0 active-document consistency and internal-link scan passed on 2026-12-21; historical documents labelled |
| Release operations | Firebase Hosting/rules provenance, backups, recovery and smoke tests | Release sign-off pending; no deployment authorized |

### File-level review log

Use one entry per inspected file or a clearly defined, bounded file group. Record exact line ranges and commit SHA. For a large file, record multiple line ranges or explicitly state that the full file was reviewed. Never mark an entire directory complete after sampling a few files.

| Commit | File(s) and line ranges | Review type | Findings | Status |
|---|---|---|---|---|
| `b5df690` | Repository tree (167 tracked paths; recursive tree not truncated) | Inventory only | Establishes audit scope, not line-level review | Complete — inventory only |
| `b5df690` | `AGENTS.md`, `CLAUDE.md`, `PRODUCT_DIRECTION.md`, `prd.md`, `architecture.md`, `design.md`, `rules.md`, `PROJECT_STATUS.md`, `CURRENT_VERIFICATION.md`, `docs/PHASE_EXECUTION_CHECKLIST.md`, `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md`, `docs/DECISIONS.md` | Initial document review; selected full/chunked reads | AUD-001, AUD-002 | Partial — detailed reconciliation pending |

| `e6acb1d` | All 150 tracked files | Complete tree inventory, file-size inventory and source import graph | AUD-003 | Complete — structural inventory only |
| `e6acb1d` | `src/App.jsx`, Auth/Firebase, data repositories, Pages/Nodes, Tool runtime, Settings, Dashboard, Calendar, Timetables, Study and migration modules | Targeted line-level review of high-risk contracts and cross-feature flows | AUD-007–AUD-018 | Partial — remaining files and callers require detailed review |
| `e6acb1d` | CI verify/emulator/Playwright jobs and scheduled Cloud Smoke run | Exact-head job logs and run metadata | AUD-011–AUD-013, AUD-019 | Complete — evidence captured; one browser failure remains |
| `e6acb1d` | All 70 files changed by PR #91 | Changed-file allocation to the new phase model | PR #91 transition allocation | Complete — allocation only; semantic acceptance/porting remains open |
| `e6acb1d` | `src/components/PageCapabilityRuntime.jsx` (Goals: lines 788–1011 and runtime subscription: 1280–1420); `src/data/capabilityActivity.js` (1–155); `src/components/PreferenceRuntime.jsx` (1–20); `src/lib/preferences.js` (1–80); `src/lib/dates.js` (1–120); `e2e/focusos.spec.mjs` (Goals workflow); CI run #47894059378 and its Playwright artifact | Targeted full-range review plus exact browser trace and Firestore request evidence | AUD-011 | Complete for diagnosis; implementation and regression pending |
| `e6acb1d` | All 77 tracked `src/` files (full-file review; exact baseline tree is the 77-file source inventory in `docs/FILE_OWNERSHIP_MATRIX.md`), including `src/components/PageCapabilityRuntime.jsx` (1,437 lines) | Complete line-by-line source, caller, data-contract and product-requirement review | AUD-020, AUD-028–AUD-110 and earlier findings | Complete — source review only; implementation and verification remain assigned to owning phases |
| `e6acb1d` | Nine `tests/*.test.*` unit/domain files: `core.test.js`, `dashboardMetrics.test.mjs`, `export-manifest.test.js`, `focusTimer.test.js`, `habitRules.test.js`, `planning.test.js`, `preferences.test.mjs`, `timetable.test.js`, `tool-registry.test.js` | Full-file line-by-line source review | AUD-005, AUD-011, AUD-078, AUD-100–AUD-110 | Complete — source review only; no new test execution claimed |
| `e6acb1d` | `e2e/focusos.spec.mjs` (2,624 lines; 57 test declarations) and `tests/production-smoke.spec.js` (66 lines) | Test declaration inventory, coverage mapping and targeted full-body review | AUD-011, AUD-019, AUD-057, AUD-078, AUD-086, AUD-102, AUD-110 | Complete — full-file line-by-line review of all E2E test bodies, fixtures/helpers and production-smoke assertions; six `@phase3` tests remain excluded from standard CI execution |
| `e6acb1d` | Test/emulator/support scripts: backup/restore, Firestore rules, legacy migration, Node path/tree/validation/progress, Page lifecycle/tree, shared records, fake Firestore, Firebase stub and production preflight | Initial inventory plus targeted full-file/line-range review of migration, backup, rules, lifecycle, Node-tree/path and fake-adapter paths | AUD-012, AUD-013, AUD-029, AUD-056, AUD-100–AUD-110 | Complete — full-file line-by-line review of all 16 test/support/config scripts; no new test execution claimed |
| `e6acb1d` | `.github/workflows/ci.yml`, `.github/workflows/production-smoke.yml`, `package.json`, `.oxlintrc.json`, `.gitignore`, `.firebaserc`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.env.example`, `vite.config.js`, `postcss.config.js`, `tailwind.config.js`, `index.html`, `playwright.config.mjs`, `playwright.smoke.config.mjs` | Initial inventory and targeted inspection of workflow steps, test commands, runtime versions, env precedence and deployment settings | AUD-013, AUD-019, AUD-058, AUD-060, AUD-079, AUD-101–AUD-103, AUD-110 | Complete — full-file line-by-line review of workflows, runtime/build/deployment configuration; generated package-lock assessed through dependency-version and npm audit evidence, not manually line by line |

## 6. Initial findings to investigate

These are evidence-backed documentation conflicts or leads, not yet confirmed implementation bugs.

### AUD-001 — Stale Node-first / Workspace wording in the older blueprint

**Severity:** P2 documentation defect  
**Status:** Verified — the blueprint is explicitly historical and its Node-first/Workspace statements are marked superseded; active Page/Node contracts agree with D-002.

Conflicting statements:
- `prd.md` §2–3: Pages are user-created workspaces; Nodes are distinct general-purpose organizational entities with a separate hierarchy.
- `architecture.md` §2–3: Pages and Nodes are distinct concepts and hierarchies.
- Historical blueprint statement (superseded 2026-12-26): “Everything the user creates starts as a Node.” The current reconciled blueprint preserves the distinct Page and Node models; see `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md` §3.
- The same blueprint §13 describes Workspace as hierarchy organization, while `PRODUCT_DIRECTION.md` says Workspace is not a product concept and Pages is the Page Builder.

**Resolution of the core decision:** `docs/DECISIONS.md` D-002 is already **Accepted**: Page hierarchy and Node hierarchy are distinct; Pages organize user-facing workspaces, while Nodes are general-purpose organizational entities. This agrees with `prd.md` §2–3 and `architecture.md` §2–3. `PRODUCT_DIRECTION.md` also states that Workspace is not a product concept and Pages is the Page Builder. Therefore, no new owner decision is needed to preserve separate Page and Node models.

**Correction applied:** the blueprint now has a prominent historical supersession notice at the top and repeats that notice before the old Node-first/Workspace sections. The obsolete wording is retained only as historical material, not as an active specification. The current PRD, architecture, product direction and design docs retain separate Page and Node hierarchies. The 77-file source review confirmed separate Page and Node data/domain modules and distinct route surfaces; no hierarchy collapse or data migration is implied.

**Impact:** without the supersession notice, future implementation could incorrectly make every user-created object a Node or revive Workspace as the primary hierarchy.

**Verification (2026-12-21):** the active-document and internal-link scan passed. No current product/architecture instruction treats the old blueprint statements as active. Re-open only if a new source or owner decision contradicts D-002.

### AUD-002 — Product-direction and implementation-status drift

**Severity:** P2  
**Status:** Verified — the layered roadmap, current status authority, PRD acceptance index and historical-document notices are reconciled.

The product documents describe a broad target system (configurable Dashboard, Page Builder, reusable capabilities, standalone and Page-embedded tools, localization and accessibility), while implementation/status records use different dates, phase percentages and completion labels. Some documents contain historical snapshots that do not describe the current branch.

**Risk:** Development may implement an obsolete direction, duplicate existing work, or report a target capability as complete without current evidence.

**Correction applied:** docs/MASTER_DEVELOPMENT_ROADMAP.md is the sole phase authority; PROJECT_STATUS.md is the current handoff; tasks.md is the active backlog; CURRENT_VERIFICATION.md is the verification record; the continuous audit is the findings/traceability ledger. The 14 PRD acceptance criteria have stable requirement IDs, source areas, evidence and owner phases. Historical plans, benchmarks, site maps and source-audit snapshots carry explicit notices. CHANGELOG.md remains chronological history and is not an active status authority.

**Verification (2026-12-21):** the repository-wide active-document scan found no unresolved current decision/phase conflicts. Internal relative links in all 29 PR #92 changed documents resolve against the branch tree. Dated historical changelog/status entries remain intact and are not treated as current authority.

### AUD-003 — Full frontend/backend source audit

**Severity:** P1 workstream  
**Status:** Verified — the 150-file inventory, all 77 source files, nine unit/domain tests, 57 E2E bodies/fixtures/helpers, 16 support/config scripts, workflows, Playwright configs, smoke test and primary runtime/build configuration have been reviewed. Residual capability acceptance gaps are explicitly assigned to owner phases.

The 150-file inventory and source import scan are complete. Every tracked source file under `src/` has been reviewed against the product, architecture and data contracts, including the full 1,437-line PageCapabilityRuntime. Source review is not the same as complete requirements-to-code-to-test traceability or release verification.

**Verification (2026-12-21):** all 14 PRD acceptance criteria have stable requirement IDs, source areas, existing evidence and owner phases. Detailed capability/caller/persistence/test gaps remain recorded in the traceability matrix and are assigned to later phases. The Phase 0 requirement was to review the baseline and explicitly allocate residual gaps, not to implement or claim those features as verified. No new tests, lint, build, emulator or browser checks were run during this documentation-only closeout.

### AUD-004 — Excess spacing separates fixed navigation from user Pages

**Severity:** P2 UX consistency defect  
**Status:** Source correction present on PR #91's unmerged integration head; visual verification pending  
**Source:** `src/components/Sidebar.jsx` — navigation tree wrapper  
**Observed behavior:** The user Page tree had additional top padding (`pt-1`) on top of the parent navigation's existing `space-y-1` spacing. This made the first user-created Page appear more separated from Dashboard/Pages/Tools/Calendar than the normal spacing between navigation rows.  
**Expected behavior:** Fixed system links and user-created Page links should read as one coherent navigation list, with consistent row rhythm and no unexplained extra gap.  
**Correction:** The current integration-head Sidebar renders fixed system links and the PageTree inside one navigation stack using the same `space-y-1` rhythm; the redundant top padding is absent. The root Page links and user Page links use matching row padding/typography. No Page visibility, ordering, hierarchy, or persisted data behavior changed. This source correction is still only in unmerged PR #91.  
**Verification required:** Run lint/build and the authenticated sidebar navigation browser checks at desktop/mobile widths; visually confirm row spacing and active/expanded states.

### AUD-005 — Page creation does not offer capability selection before saving

**Severity:** P2 product workflow gap  
**Status:** Fixed — verification pending  
**Sources:** `prd.md` §3.1 and §6; `design.md` §7; `src/pages/Pages.jsx`; `src/data/pages.js`  
**Observed behavior:** The Create Page form accepted only a name and icon. It immediately created a blank Page; users had to select it and then scroll to the separate Capabilities section to configure what the Page could do. The post-create editor supported capabilities, but the creation journey did not match the intended configurable-system workflow.  
**Expected behavior:** Before saving, users can optionally choose the capabilities they want on that Page. The checklist is progressive disclosure; selecting nothing must still create a blank Page. Choices remain editable after creation.  
**Correction:** Added collapsed-by-default “Choose Page features” checklists to root Page creation, Page Builder child creation and the Page runtime's subpage creation form. All use existing built-in and user-defined capability definitions. Extended `addPage` with an optional normalized config argument and passed selected capability keys into the new Page document. Existing callers and default blank-Page behavior remain compatible. The creation draft is cleared on account changes. Added a data-layer regression check for persistence and opt-in navigation.  
**Verification required:** Run the Page lifecycle data script, full unit suite, lint/build and authenticated browser tests for selected and empty creation, reload persistence, and custom capability selection.

### AUD-006 — Capability access and embedded tool-view semantics need clearer separation

**Severity:** P2 UX/product clarity  
**Status:** Decision accepted under D-022; duplicate same-key Page surfaces must be prevented. Phase 2/7 implementation remains open  
**Sources:** `src/pages/Pages.jsx` capability and Tool views sections; `src/pages/UserPage.jsx`; `src/components/PageCapabilityRuntime.jsx`  
**Observed behavior:** A Page can expose a capability as a dedicated feature entry and can also place the same tool as an embedded view on the Page overview. Both use shared underlying activity records, but the distinction and the possibility of intentionally having both are not sufficiently explained at the point of configuration.  
**Risk:** Users may think they are adding two separate features or duplicate data when they are choosing between a dedicated feature surface and an embedded presentation of the same tool.  
**Required work:** Clarify the two placement types in the UI and verify that choosing both is intentional and useful. Do not remove either model or alter record associations until the product/runtime contract and tests are reviewed.

### AUD-007 — Duplicate Page Builder controls in Settings

**Severity:** P2 UX/navigation duplication  
**Status:** Confirmed — consolidation is assigned to Phase 4; no code change made in the audit transition  
**Sources:** `design.md` §7 and §9; `prd.md` §4; `src/pages/Settings.jsx` Page management section; `src/pages/Pages.jsx`  
**Observed behavior:** The Pages area is documented as the canonical Page Builder, but Settings also contains Page creation, Page selection, Page identity editing, fields, child-content, capabilities, navigation visibility/order and save controls. This duplicates much of the Pages editor and creates two places to manage the same Page.  
**Risk:** Users may not know which editor is authoritative, controls may drift, and a change saved in one surface may appear missing or behave differently in the other.  
**Recommended disposition:** Keep the Pages area as the sole Page creation/editing surface. Keep global preferences, Dashboard configuration and reusable capability-definition management in Settings. Replace the duplicate Page-management panel with a clear link to Pages, after confirming all Settings-only behavior and routes are accounted for. Preserve every Firestore Page document; this is a UI consolidation, not a data migration.  
**Required work:** Trace Settings routes, tests, DashboardBuilder Page dependencies and all callers; update PRD/design/navigation copy; add route and regression coverage before removing duplicate controls.

## 7. Requirements traceability

Create and maintain a traceability table as requirements are reconciled:

| Requirement ID | Owner-approved expected behavior | Source of truth | Implementation files | Tests/evidence | Status | Release gate |
|---|---|---|---|---|---|---|
| PROD-01 | Fixed system areas are Dashboard, Pages, Calendar and Settings; Tools are separate | prd.md; PRODUCT_DIRECTION.md; design.md | src/App.jsx; src/components/Sidebar.jsx; src/pages/ToolLauncher.jsx | Playwright navigation coverage; exact-head CI | Partial — legacy routes remain |
| PAGE-01 | Pages is the sole Page Builder; Pages can be nested and configured without forcing navigation visibility | prd.md; design.md; D-002 | src/pages/Pages.jsx; src/pages/Settings.jsx; src/data/pages.js; src/domain/pageTree.js | scripts/test-pageTree.mjs; scripts/test-pageLifecycle-data.mjs; Playwright Page flows | Partial; duplicate Settings builder remains (AUD-007/AUD-033) |
| NODE-01 | Nodes have a separate hierarchy and parentId is authoritative; path is derived | architecture.md; D-002 | src/data/nodes.js; src/domain/nodeTree.js; src/application/nodePathWrites.js | scripts/test-nodeTree.mjs; scripts/test-nodePathRepair-emulator.mjs | Hierarchy/path slices verified; lifecycle and mutation-history gaps remain (AUD-036/AUD-055) |
| TOOL-01 | Standalone and Page-embedded Tool Views use the same record identity | architecture.md; design.md | src/tools/registry.js; src/data/capabilityActivity.js; src/pages/StandaloneTool.jsx; src/components/PageCapabilityRuntime.jsx | tests/tool-registry.test.js; shared-record emulator; Playwright | Partial; runtime decomposition and semantics remain |
| AUTH-01 | Protected routes and Firestore records are owner-scoped | prd.md §9/11; architecture.md §7.6 | src/lib/auth.jsx; src/lib/firebase.js; firestore.rules | Authenticated Playwright; scripts/test-firestore-rules.mjs | Owner-rule slices pass in CI; onboarding and direct UID-boundary state remain open (AUD-028/AUD-049) |
| DATA-01 | Backup/restore is versioned, additive and retry-safe; existing records are not overwritten | architecture.md §7.5 | src/data/export.js; src/data/exportManifest.js; src/data/restore.js | tests/export-manifest.test.js; scripts/test-backup-restore*.mjs; emulator | Additive/retry slices pass; concurrent export consistency, Timestamp rehydration and 1 MiB document preflight remain open (AUD-056/AUD-061/AUD-064) |
| CAL-01 | Calendar events, recurrence and configured date/time preferences behave consistently | prd.md §8; PRODUCT_DIRECTION.md | src/pages/Calendar.jsx; src/lib/reminders.js; src/data/planning.js; src/lib/dates.js | tests/planning.test.js; Playwright Calendar flows | Event CRUD slices pass; date/timezone readiness, reminder semantics and unbounded reads remain open (AUD-011/AUD-030/AUD-092) |
| FEATURE-01 | Tasks, Focus, Habits, Goals and Fitness preserve records/history and support required workflows | prd.md; PRODUCT_DIRECTION.md | src/components/PageCapabilityRuntime.jsx; src/data/habitRules.js; src/application/focusTimer.js; src/domain/goalProgress.js | tests/focusTimer.test.js; tests/habitRules.test.js; Playwright | Partial; latest Goals progress E2E failed |
| DASH-01 | Dashboard widgets persist and metrics do not double-count legacy and migrated records | prd.md; design.md | src/pages/Dashboard.jsx; src/modules/dashboard.js; src/domain/dashboardMetrics.js | tests/dashboardMetrics.test.mjs; Playwright Dashboard flows | Partial |
| UX-01 | Settings has one preference editor; Pages owns Page management; core flows are responsive and accessible | design.md; PRODUCT_DIRECTION.md | src/pages/Settings.jsx; src/pages/SettingsHub.jsx; src/components/SystemPreferences.jsx; src/components/Sidebar.jsx | Six @phase3 tests exist but are excluded from standard CI | Open |
| REL-01 | Exact deployed source, Firestore rules and recovery process are known | rules.md; architecture.md; roadmap Phase 11 | firebase.json; .firebaserc; .github/workflows/production-smoke.yml | Cloud Smoke #47835617456 passed on main, but deployed SHA/rules provenance unknown | Not verified |
| PAGE-02 | Page creation offers an optional feature checklist before save; selecting nothing creates an empty Page that remains out of navigation until configured | prd.md §§5/14; PRODUCT_DIRECTION.md; design.md | src/pages/Pages.jsx; src/data/pages.js; src/components/Sidebar.jsx | Playwright Page creation flow currently creates a blank Page but does not test selected capabilities, no-navigation default or reload persistence | Source path exists; selected-capability and navigation acceptance remain unverified (AUD-005) | Phase 2/4 |
| PAGE-03 | Archive, Trash, restore and permanent deletion preserve independently trashed descendants and all related records | architecture.md §7.4 | src/application/pageLifecycle.js; src/data/pages.js; src/domain/pageLifecycle.js | scripts/test-pageLifecycle*.mjs; Playwright lifecycle flows | Partial; independent Trash restore and large-subtree deletion remain open (AUD-023/AUD-043) | Phase 6/7 |
| PAGE-04 | Hidden ancestors and child Pages remain discoverable according to an explicit navigation/search contract | design.md; D-017 | src/components/Sidebar.jsx; src/pages/Pages.jsx | Playwright nested Page navigation; no hidden-parent search regression | Decision accepted; implementation and authenticated browser verification remain assigned to later owning phases (AUD-032) | Phase 2/4 |
| NODE-02 | Node/Page/custom fields preserve declared types, required validation and one shared dated value document | architecture.md §7.3; prd.md | src/components/NodeCapabilityDataEditor.jsx; src/components/NodeFieldBuilder.jsx; src/components/PageCapabilityRuntime.jsx; src/data/nodeValues.js | scripts/test-nodeValidation.mjs; Playwright Node field flows | Partial; stale editor writes and typed/required mismatches remain (AUD-047/AUD-067/AUD-080/AUD-081/AUD-089/AUD-090) | Phase 6/7 |
| NODE-03 | Core Nodes support safe archive/restore, progress and consistent activity history; first-release lifecycle is archive/restore only | architecture.md §7.3; D-015 | src/data/nodes.js; src/domain/nodeTree.js; src/domain/progress.js; src/data/nodeActivity.js | scripts/test-nodeTree.mjs; node path emulator; manual progress script | D-015 accepted; core lifecycle UI, non-atomic activity writes and progress CI coverage remain open (AUD-027/AUD-036/AUD-055/AUD-100) | Phase 7/10 |
| AUTH-02 | Onboarding completes profile, initial config and first-Page writes with recoverable partial-failure handling | prd.md onboarding; architecture.md | src/pages/ProfileSetup.jsx; src/lib/auth.jsx; src/lib/data.js | Profile-setup Playwright flow | Partial; profile completion can precede remaining setup writes (AUD-028) | Phase 5 |
| AUTH-03 | Password recovery is available without account enumeration; email verification is not mandatory for the first single-owner release | prd.md; architecture.md; D-024 | src/pages/Login.jsx; src/lib/auth.jsx | No password-reset browser flow | Policy accepted; password-reset implementation and generic-state E2E remain open (AUD-040) | Phase 5 |
| AUTH-04 | A Firebase UID change clears the previous account's protected state before the new account mounts | architecture.md §7.6; D-004 | src/lib/auth.jsx; src/components/PreferenceRuntime.jsx; src/pages/UserPage.jsx; src/components/PageCapabilityRuntime.jsx | Existing logout/re-login E2E does not exercise a direct UID transition | P1 account-isolation defect; direct account-switch regression absent (AUD-049) | Phase 5 |
| DATA-02 | Legacy imports are additive, repeatable and preserve source identity/associations | architecture.md §7.5; D-004 | src/data/legacyMigration.js; src/lib/data.js; src/pages/Study.jsx | scripts/test-legacyMigration.mjs; Study migration Playwright flow | Partial; cross-Page legacy imports can duplicate Activity records and some old routes remain writable (AUD-029/AUD-037) | Phase 6/8 |
| DATA-03 | Growing collections use server-side scope, pagination and documented read-cost bounds | architecture.md §7.5; roadmap Phase 6 | src/data/capabilityActivity.js; src/lib/data.js; src/pages/Dashboard.jsx; src/components/PageCapabilityRuntime.jsx | Emulator shared-record tests; Playwright | Open across multiple surfaces: broad Activity/Reminder reads, migration counts, Study N+1 and Focus limit-before-filter (AUD-016/AUD-050/AUD-072/AUD-088/AUD-091/AUD-092/AUD-098) | Phase 6 |
| DATA-04 | Page deletion detaches all retained record families and backup/restore preserves supported Firestore values | architecture.md §7.4–7.5 | src/application/pageLifecycle.js; src/data/export.js; src/data/restore.js | Page lifecycle and backup/restore emulator scripts | Partial; Dashboard widget references, Timetable completions, Timestamp restore and document-size preflight remain open (AUD-024/AUD-042/AUD-056/AUD-064) | Phase 6/7 |
| CAL-02 | Task recurrence and Habit reminder-time controls have distinct, explicit delivery semantics | prd.md; PRODUCT_DIRECTION.md; D-016 | src/components/PageCapabilityRuntime.jsx; src/lib/reminders.js; src/data/planning.js | tests/core.test.js; tests/planning.test.js; Playwright recurrence flow | Decision accepted: Repeat is recurrence; reminder time is metadata only until delivery is implemented (AUD-034) | Phase 8 |
| CAL-03 | Configured timezone, locale, date/time formats and calendar system are applied consistently before date-sensitive UI mounts | prd.md; architecture.md §7.8; D-020/D-021/D-023 | src/lib/preferences.js; src/lib/dates.js; src/lib/hijri.js; src/pages/Calendar.jsx; src/components/LiveClock.jsx | tests/preferences.test.mjs; tests/core.test.js; six @phase3 tests excluded from standard CI | D-020/D-021/D-023 accepted; hydration race, date/time format gaps, RTL and Gregorian/secondary-Hijri implementation remain (AUD-030/AUD-051–AUD-052/AUD-083–AUD-087) | Phase 1/4/8/10 |
| TASK-01 | Tasks support create/edit/complete/archive, associations and repeatable next-occurrence behavior | prd.md; PRODUCT_DIRECTION.md | src/components/PageCapabilityRuntime.jsx; src/domain/taskSchedule.js; src/data/capabilityActivity.js | tests/planning.test.js; Playwright Task flows; shared-record emulator | Core flows have verified slices; reminder label semantics and mixed-Activity selector truncation remain (AUD-034/AUD-098) | Phase 8 |
| FOCUS-01 | Focus sessions use accurate wall-clock timing, configured cycles, durable completion and safe recovery | prd.md; PRODUCT_DIRECTION.md | src/components/PageCapabilityRuntime.jsx; src/application/focusTimer.js; src/domain/focusTimer.js | tests/focusTimer.test.js; Playwright Focus flow | Partial; countdown drift, missing long break, config hydration reset, active-session loss and invalid break duration remain (AUD-035/AUD-039/AUD-070/AUD-096/AUD-099) | Phase 8 |
| HABIT-01 | Habits support flexible cadence, idempotent creation, accurate long-term streaks and explicit reminder behavior | prd.md; PRODUCT_DIRECTION.md; D-016 | src/components/PageCapabilityRuntime.jsx; src/data/habitRules.js | tests/habitRules.test.js; Playwright Habit flow | Partial; 520-period cap, non-idempotent creation, reminder delivery and migration-count read cost remain (AUD-046/AUD-062/AUD-063/AUD-088) | Phase 8 |
| GOAL-01 | Goals support target/date/Node association, idempotent creation, progress history and timezone-consistent aggregation | prd.md; PRODUCT_DIRECTION.md | src/components/PageCapabilityRuntime.jsx; src/domain/goalProgress.js; src/data/planning.js | tests/planning.test.js; Goals Playwright flow | Partial; exact-head Goals browser test fails at timezone boundary and Goal creation retry is not idempotent (AUD-011/AUD-046) | Phase 8 |
| FIT-01 | Workouts and Measurements preserve dated records, units, trends and stable associations | prd.md; PRODUCT_DIRECTION.md | src/components/PageCapabilityRuntime.jsx; src/domain/measurement.js | tests/planning.test.js; Playwright Workouts/Measurements flows | Core create/edit/history slices pass; cross-view typed fields and full workflow acceptance remain open (AUD-047) | Phase 8 |
| STUDY-01 | Study/Work uses the approved universal Node/Page model while legacy imports preserve IDs and history | prd.md; architecture.md; D-019 | src/pages/Study.jsx; src/data/legacyMigration.js; src/data/nodes.js | scripts/test-legacyMigration.mjs; Study Playwright flows | D-019 accepted: universal core Nodes are authoritative; idempotent namespace migration and preservation tests remain Phase 7 work (AUD-038) | Phase 1/7/8 |
| TIME-01 | Timetables support safe entry editing, activation, completion history and approved Calendar integration | prd.md; PRODUCT_DIRECTION.md; D-018 | src/pages/Timetables.jsx; src/lib/timetable.js; src/components/TimePicker.jsx; src/lib/data.js | tests/timetable.test.js; Timetables Playwright flow; emulator | D-018 accepted: non-primary compatibility route; activation batch limit, completion query scope, orphaned completion keys and minute rounding remain open (AUD-042/AUD-065/AUD-066/AUD-095) | Phase 8 |
| CUSTOM-01 | User-defined capabilities support typed/required fields and complete create/read/update/archive history across Page views | architecture.md §7.3; prd.md; D-003 | src/data/userCapabilities.js; src/components/NodeCapabilityDataEditor.jsx; src/components/PageCapabilityRuntime.jsx | Node custom-field Playwright flow; no Page custom-record history E2E | Partial; field validation, retry idempotency and Page record history/management remain incomplete (AUD-046/AUD-067/AUD-097) | Phase 6/7 |
| DASH-02 | Dashboard Page/Node widgets show live source data and distinguish empty from failed reads | prd.md; design.md | src/pages/Dashboard.jsx; src/components/DashboardBuilder.jsx; src/modules/dashboard.js | tests/dashboardMetrics.test.mjs; Dashboard Playwright flow | Partial; Page/Node bindings are placeholders and subscription failures lack feedback/retry (AUD-044/AUD-071) | Phase 9 |
| SET-01 | Identity, greeting, language/region, date/time, calendar, theme, density, contrast and accessibility preferences are editable and persist consistently across the application | prd.md §§9–10; architecture.md §8; design.md §9 | src/pages/Settings.jsx; src/components/SystemPreferences.jsx; src/components/PreferenceRuntime.jsx; src/lib/preferences.js; src/lib/i18n.js | tests/preferences.test.mjs; tests/core.test.js; six @phase3 Playwright checks | Partial; duplicate editors, snapshot draft loss, partial translations and preference application gaps remain (AUD-008/AUD-033/AUD-051/AUD-053/AUD-054/AUD-074–AUD-076/AUD-083/AUD-087) | Phase 1/2/9 |
| UX-02 | Responsive, keyboard, screen-reader, contrast, density, reduced-motion, RTL and translation behavior matches the advertised support | design.md; PRODUCT_DIRECTION.md; D-021 | src/index.css; src/components/Sidebar.jsx; src/components/SystemPreferences.jsx; src/lib/i18n.js | Six @phase3 Playwright tests; excluded from standard CI | Open; partial translations, RTL layout, focus management, chart descriptions, density/contrast coverage and localStorage error handling remain (AUD-051/AUD-053/AUD-074–AUD-076/AUD-087) | Phase 9 |
| PERF-01 | Initial bundle, subscription count, query volume and long-lived history scale within measured budgets | architecture.md; roadmap Phase 10 | src/App.jsx; src/components/PageCapabilityRuntime.jsx; src/data/capabilityActivity.js; src/pages/Dashboard.jsx | Vite build; CI; no query-cost benchmark | Open; initial/shared chunk 647.96 KB, unbounded Activity reads and N+1/legacy reads remain (AUD-016/AUD-041/AUD-050/AUD-072/AUD-091/AUD-092) | Phase 10 |
| TEST-01 | Required unit, emulator, browser, accessibility and production smoke suites run on a consistent supported runtime | AGENTS.md; roadmap Phase 10/11 | package.json; .github/workflows/ci.yml; .github/workflows/production-smoke.yml; Playwright configs | Phase 3 exact-head CI #51079631267 passed; six tagged @phase3 route-level checks remain outside the standard E2E job; progress script manual-only | Partial; broader accessibility coverage, progress coverage, Node runtime alignment and local E2E reproducibility remain open (AUD-019/AUD-078/AUD-100–AUD-102) | Phase 10 |
| SEC-01 | Owner isolation, dependencies, environment secrets, deployment target and Hosting response policy meet production security baseline | rules.md; architecture.md; roadmap Phase 6/11 | firestore.rules; .gitignore; firebase.json; .firebaserc; package.json; deployment preflight | Firestore rules emulator; npm audit; production smoke | Partial; high dependency advisories, incomplete env ignore, preflight/project pinning and security headers remain open (AUD-012/AUD-058/AUD-060/AUD-079/AUD-103) | Phase 6/10/11 |


### PRD acceptance-criteria coverage index

The 14 normative acceptance criteria in prd.md §14 are mapped to the existing requirement rows above. This index makes the full PRD acceptance surface navigable; it does not claim that every behavior is implemented or verified.

| PRD §14 criterion | Requirement IDs | Primary source areas | Acceptance evidence / remaining gate |
|---|---|---|---|
| 1. Authenticated access and protected areas | AUTH-01, AUTH-04 | App route gate, AuthProvider, Firestore rules | Auth/rules E2E and emulator; direct UID transition remains a Phase 5 P1 gate (AUD-049). |
| 2. Identity and persisted preferences | SET-01, CAL-03 | ProfileSetup, Settings, SystemPreferences, PreferenceRuntime, preferences/date helpers | Preference unit/E2E; hydration, editor ownership, full date/time/RTL coverage remain later-phase gates. |
| 3. User-defined Node creation, editing and hierarchy | NODE-01, NODE-02, NODE-03 | NodeDetail, nodes repository, nodeTree, node values/activity | Node-tree/path emulator and E2E; archive UI, atomic history, typed fields and draft conflicts remain open. |
| 4. Page renders configured fields/views without owning linked data | PAGE-01, TOOL-01, CUSTOM-01 | Pages, UserPage, PageCapabilityRuntime, Tool Registry, capability activity | Page/shared-record tests; duplicate-surface prevention and custom-record lifecycle remain open. |
| 5. Empty Page and opt-in navigation | PAGE-02, PAGE-04 | Pages, pages repository, Sidebar, pageTree | Page creation E2E; hidden-parent navigation is a D-017 implementation gate. |
| 6. Node capability assignment and configuration | NODE-01, NODE-02, CUSTOM-01 | NodeDetail, NodeCapabilityDataEditor, capabilities registry, userCapabilities | Node capability E2E and validation tests; typed/required field and retry gaps remain open. |
| 7. Dashboard editing belongs to designated configuration surface | DASH-01, SET-01 | Dashboard, DashboardBuilder, Settings/SettingsHub | Dashboard configuration E2E; Settings consolidation is owned by Phase 4. |
| 8. Dashboard layout persistence | DASH-01, DASH-02 | DashboardBuilder, DraggableDashboardGrid, dashboard module | Dashboard persistence E2E and metric unit tests; live bindings and error states remain open. |
| 9. Calendar, events and regional date/time behavior | CAL-01, CAL-02, CAL-03, TIME-01 | Calendar, planning, reminders, dates, timetable | Planning/timetable unit and browser tests; timezone readiness, reminder semantics, query scope and Hijri grid remain open. |
| 10. Records and history survive refresh/re-authentication | DATA-01, DATA-02, DATA-04, TASK-01, FOCUS-01, HABIT-01, GOAL-01, FIT-01, STUDY-01 | Export/restore, migration, Activity repositories and feature runtimes | Emulator and authenticated E2E; per-domain history, migration and retry gaps remain assigned to Phases 6–8. |
| 11. Cross-user private data isolation | AUTH-01, AUTH-04, SEC-01 | AuthProvider, data repositories, Firestore rules | Owner-isolation emulator matrix; UID transition and full path audit remain release gates. |
| 12. Legacy data and replacement compatibility | DATA-02, DATA-04, STUDY-01, TIME-01, D-018 | Legacy migration, export manifest, legacy routes, Study/Timetable | Migration failure/retry and backup tests; route retirement is conditional on replacement acceptance. |
| 13. Mobile, keyboard and accessible interaction | UX-02, SET-01 | Shared layout, Sidebar, SystemPreferences, index.css | Responsive/focus/reduced-motion checks exist; six tagged checks are excluded from standard CI and screen-reader/contrast review remains open. |
| 14. Automated, authenticated, rules and release evidence | TEST-01, REL-01, SEC-01 | package scripts, CI, Playwright, emulator, production smoke and Firebase config | Exact-head CI and smoke evidence; Phase 10/11 release gates remain open. |

**Coverage conclusion:** All 14 PRD acceptance criteria now have explicit requirement-ID, source-area and evidence/owner mappings. The mapping identifies known gaps rather than treating documentation or code presence as proof. Remaining acceptance work is implementation/verification assigned to Phases 1–11; Phase 0 must still reconcile every finding and unmerged PR #91 file against this map and the ownership matrix.

### Active route, data-family and persistence inventory

**Exact source baseline:** e6acb1df01c7a9d723b5040d23787901aede66b3. Routes below are the routes declared in src/App.jsx; all protected application routes are wrapped by Gate. This inventory records current source behavior, not the target route design.

| Route | Current surface / disposition | Primary source |
|---|---|---|
| / | Dashboard | src/pages/Dashboard.jsx |
| /pages | Canonical Page Builder | src/pages/Pages.jsx |
| /page/:pageId and /page/:pageId/:viewKey | Page runtime / configured Tool View | src/pages/UserPage.jsx |
| /pages/node/:nodeId | Node detail | src/pages/NodeDetail.jsx |
| /tools and /tools/:toolKey | Tool discovery and standalone Tool runtime | src/pages/ToolLauncher.jsx; src/pages/StandaloneTool.jsx |
| /calendar | Calendar | src/pages/Calendar.jsx |
| /settings | Settings hub | src/pages/SettingsHub.jsx |
| /settings/configuration | Global/system configuration; overlapping Page controls remain a finding | src/pages/Settings.jsx |
| /timetables | Legacy compatibility surface; non-primary under D-018 | src/pages/Timetables.jsx |
| /study | Legacy Study/Work compatibility surface; namespace convergence remains D-019 | src/pages/Study.jsx |
| /pomodoro | Legacy Focus compatibility surface | src/pages/Pomodoro.jsx |
| /exercise | Legacy Fitness compatibility surface | src/pages/Exercise.jsx |
| /habits | Legacy Habits compatibility surface | src/pages/Habits.jsx |
| /workspace | Redirects to /pages | src/App.jsx |
| /workspace/node/:nodeId | Legacy Node redirect | src/App.jsx |
| /tasks | Redirects to /tools/tasks | src/App.jsx |
| /settings/legacy | Redirects to /settings/configuration | src/App.jsx |
| * | Redirects to / | src/App.jsx |

**Persistence boundary:** firestore.rules permits reads/writes only within the authenticated user's users/{uid}/ subtree. The explicit backup manifest lists 21 owner-scoped collection families and three fixed documents. This is the compatibility/backup inventory, not a claim that every collection is an active runtime store.

| Backup family | Current owner / role |
|---|---|
| pages | Page records — src/data/pages.js |
| nodes | Node records — src/data/nodes.js; nested values/activity subcollections are also exported |
| activity | Current shared operational-record store for supported Tasks, Focus, Habits, Goals, Fitness/Measurements and capability records — src/data/capabilityActivity.js |
| capabilities | User-created capability definitions — src/data/userCapabilities.js |
| reminders | Reminder records — src/lib/data.js and src/lib/reminders.js |
| timetables; timetableCompletions | Timetable definitions and dated completion history — src/lib/data.js and src/lib/timetable.js |
| deadlines | Legacy deadline records and Calendar/Dashboard compatibility — src/lib/data.js |
| habits; habitLogs | Legacy Habit definitions and check-ins — src/lib/data.js; imported additively by src/data/legacyMigration.js |
| pomodoroSessions | Legacy Focus/Pomodoro session history — src/lib/data.js; preserved as compatibility data |
| exerciseLogs; weightLogs | Legacy exercise and measurement history — src/lib/data.js; imported additively where supported |
| tasks | Legacy Task compatibility records — src/lib/data.js; current Tasks use shared Activity |
| prayerLogs | Preserved legacy prayer records; no current primary UI route |
| subjects; studyPrograms; studySubjects; studyContents | Legacy Study/Academics data families — src/lib/data.js; Study migration owned by src/data/legacyMigration.js |
| meta | Legacy configuration and migration source metadata — src/lib/data.js / src/data/legacyMigration.js |
| migrations | Per-user migration markers — src/data/legacyMigration.js |
| profile/main | Authenticated profile singleton — src/lib/data.js |
| config/main | Global user preferences/configuration — src/lib/data.js |
| config/tools | Global Tool defaults — src/data/toolSettings.js |

The manifest is defined in src/data/exportManifest.js. Export and restore are implemented in src/data/export.js and src/data/restore.js. Legacy imports are explicit and additive in src/data/legacyMigration.js. The 21 collections and three singleton documents are covered by the explicit export manifest and its tests; this does not close AUD-056/AUD-061/AUD-064 or prove a point-in-time backup snapshot. New data families must be added to the manifest and tested in the owning phase.

### Primary owner phase for all active findings

The following assigns exactly one primary implementation owner phase to each of the 95 active findings. Seven Phase 0 documentation/audit findings (AUD-001, AUD-002, AUD-003, AUD-021, AUD-105, AUD-106 and AUD-107) and three Phase 1 findings (AUD-045, AUD-052 and AUD-058) are verified and closed. AUD-022, AUD-068 and AUD-109 are withdrawn; AUD-026 and AUD-093 were never issued. Secondary dependencies remain documented in each finding.

| Owner phase | Active finding IDs |
|---|---|
| Phase 0 — Product definition and audit | None — all Phase 0 findings are verified and closed |
| Phase 1 — Architecture and engineering contracts | None — all Phase 1-owned audit findings are verified or transferred |
| Phase 2 — UX and information architecture | AUD-005, AUD-006, AUD-007, AUD-020, AUD-033 |
| Phase 3 — UI and design system | AUD-004, AUD-053, AUD-095 |
| Phase 4 — Frontend application foundation | AUD-008, AUD-014, AUD-030, AUD-032, AUD-048, AUD-051, AUD-054, AUD-073, AUD-074, AUD-076, AUD-083, AUD-085, AUD-087 |
| Phase 5 — Authentication and identity | AUD-009, AUD-028, AUD-040, AUD-049 |
| Phase 6 — Database and backend foundation | AUD-016, AUD-018, AUD-029, AUD-056, AUD-061, AUD-064, AUD-066, AUD-072, AUD-080, AUD-082, AUD-088, AUD-091, AUD-092 |
| Phase 7 — Core product architecture and reusable platform | AUD-010, AUD-015, AUD-017, AUD-023, AUD-027, AUD-031, AUD-036, AUD-038, AUD-043, AUD-046, AUD-047, AUD-055, AUD-059, AUD-067, AUD-069, AUD-070, AUD-077, AUD-081, AUD-089, AUD-090, AUD-094, AUD-097, AUD-104, AUD-108 |
| Phase 8 — Product feature modules | AUD-011, AUD-034, AUD-035, AUD-037, AUD-039, AUD-042, AUD-062, AUD-063, AUD-065, AUD-084, AUD-086, AUD-096, AUD-098, AUD-099 |
| Phase 9 — Dashboard and cross-feature integration | AUD-024, AUD-025, AUD-044, AUD-050, AUD-071 |
| Phase 10 — Product-wide quality and hardening | AUD-012, AUD-013, AUD-019, AUD-041, AUD-075, AUD-078, AUD-100, AUD-101, AUD-102, AUD-110 |
| Phase 11 — Release and production readiness | AUD-057, AUD-060, AUD-079, AUD-103 |

**Inventory validation:** 95 active IDs assigned exactly once; seven Phase 0 findings and three Phase 1 findings are verified/closed; AUD-030 is transferred to Phase 4; three withdrawn findings (AUD-022, AUD-068 and AUD-109) excluded. The per-finding evidence, correction and verification text remains in each finding section above. This ownership index is a sequencing map, not a declaration that any finding is fixed.

### Per-finding impact and verification acceptance matrix

The detailed finding sections above are the evidence/source record. This matrix makes the user/data impact and required verification explicit for every active finding. A finding remains open until its owning phase supplies the evidence below; the matrix does not mark any defect fixed.

| ID | Primary owner | Impact if unresolved | Required verification before closure |
|---|---|---|---|
| AUD-004 | P3 | Navigation rhythm looks inconsistent and makes system areas/Page links feel disconnected. | Authenticated visual/browser check at desktop and mobile widths for consistent Sidebar spacing, active and expanded states. |
| AUD-005 | P2 | Page creation requires extra navigation and obscures the configurable Page model. | Browser tests for empty and selected-capability Page creation, child creation, custom capabilities, reload persistence and default navigation visibility. |
| AUD-006 | P2 | Users may see duplicate or confusing feature surfaces and misinterpret shared records. | Page Builder test rejects same-key duplicate capability/Tool View surfaces; standalone and Page views retain the same record IDs and isolated view configuration. |
| AUD-007 | P2 | Two Page editors can drift, overwrite settings or confuse users about the authoritative editor. | Verify Pages is the sole Page Builder; Settings has no duplicate Page CRUD/editor; preserve Dashboard and capability-definition settings. |
| AUD-008 | P2 | Competing preference editors can overwrite unsaved or newly saved settings. | Verify one authoritative editor and one shared preference state; test persistence and no lost updates across Settings routes. |
| AUD-009 | P1 | Partial onboarding can leave profile marked complete while initial config/Page writes are missing. | Inject failure after each onboarding write; verify recoverable retry, stable Page ID and no premature completion. |
| AUD-010 | P2 | Legacy routes and stale module registry can create duplicate navigation or unsupported feature entry points. | Route/caller matrix and browser regression prove canonical routes, redirects and retained compatibility behavior; registry callers are reviewed before removal. |
| AUD-011 | P1 | Goal progress can be persisted but excluded from totals at timezone boundaries. | Deterministic UTC/non-UTC browser/emulator test proves Goal start date and progress date use one resolved timezone and totals/history agree. |
| AUD-012 | P1 | Vulnerable dependency chain can expose production to known security issues or unsafe forced downgrade. | Capture full npm audit advisory output; identify transitive path and compatible patched versions; run install, unit, E2E and build on the committed lockfile. |
| AUD-013 | P2 | Verify and E2E can pass against different dependency graphs, weakening CI evidence. | CI proves both jobs install the same committed lockfile unchanged; audit preview runs separately and cannot mutate test dependencies. |
| AUD-014 | P2 | Dashboard deadlines can display wrong dates/countdowns for configured locale/timezone. | Unit/browser tests cover locale and timezone date boundaries and ensure Dashboard uses shared configured formatters. |
| AUD-015 | P2 | Duplicate expired-Trash cleanup can race, waste reads/writes or produce inconsistent cleanup. | Verify one authenticated cleanup trigger, idempotent behavior and safe repeated invocation with emulator failure/retry. |
| AUD-016 | P2 | Unbounded Page Activity queries increase reads and can omit relevant records after client-side filtering. | Emulator tests prove server-side scope/limit/pagination returns all matching records without cross-scope leakage or limit-before-filter loss. |
| AUD-017 | P2 | Oversized runtime raises regression risk and makes feature ownership/testing difficult. | Decompose by feature without changing contracts; run feature unit, emulator and authenticated browser regression for every moved runtime. |
| AUD-018 | P2 | Legacy gateway and newer repositories can diverge into competing persistence contracts. | Inventory all callers; prove new domain code uses owned repositories and compatibility adapters preserve existing reads/writes and backup coverage. |
| AUD-019 | P2 | Quality tests may never run in required CI, leaving accessibility/responsive regressions undetected. | CI executes the full required Phase 3 suite on the same supported runtime and reports all tagged tests. |
| AUD-020 | P3 | Inconsistent Page/Node/Workspace copy makes onboarding confusing. | Copy review and browser assertions confirm Page terminology throughout onboarding and no obsolete Workspace concept. |
| AUD-023 | P1 | Large Page deletion can strand descendants and make normal retry impossible after partial batch failure. | Emulator failure injection with 401+ Pages fails after a committed chunk; retry completes safely with no orphaned Pages or detached unrelated records. |
| AUD-024 | P2 | Dashboard widgets can retain references to deleted Pages and render stale/invalid content. | Delete a Page with widget bindings; verify only deleted references are removed and unrelated widgets/configuration persist after reload. |
| AUD-025 | P2 | Dashboard and Calendar can show different deadline sets or dates for the same Task. | Integration test proves both surfaces derive open Task deadlines from the same source and date semantics. |
| AUD-027 | P2 | Unclear Node deletion policy could cause irreversible loss of values, history or linked records. | Verify Node UI offers archive/restore only; emulator proves values, activity, descendants and associations survive archive/restore. |
| AUD-028 | P1 | Onboarding can complete before configuration and first-Page writes are acknowledged. | Inject partial write failures and ambiguous responses; verify setup remains recoverable and retry is idempotent. |
| AUD-029 | P1 | Repeated or cross-Page legacy imports can duplicate operational records and split history. | Import the same source into multiple Pages and after injected failure/retry; stable IDs, associations and source preservation must be proven. |
| AUD-030 | P4 | Date-sensitive screens can initialize against a temporary timezone and persist off-by-one dates. | Delay preference hydration across UTC/non-UTC boundaries; verify all date-only screens use resolved configured timezone before mount. |
| AUD-031 | P1 | Ambiguous create responses can create duplicate Pages or Nodes on retry. | Fake adapter and emulator tests retry after committed-but-unacknowledged writes; assert one stable ID and correct parent/path. |
| AUD-032 | P2 | A visible child Page can become undiscoverable when its parent is hidden. | Browser test visible child/hidden parent, search, direct navigation, Dashboard pinning and parentId preservation. |
| AUD-033 | P2 | Duplicate Settings editors can overwrite preferences and Page configuration. | Verify one preference editor and one Page Builder; test route ownership and all Settings-only behavior remains available. |
| AUD-034 | P2 | Recurrence can be mistaken for a delivered reminder, creating missed-alert expectations. | UI tests label recurrence Repeat and explain reminder-time metadata; no notification claim appears without delivery tests. |
| AUD-035 | P2 | Focus cycles cannot support the intended long-break rhythm. | Unit and browser tests cover configurable focus/short/long durations, sessions-until-long-break, pause/reset and persisted cycle progression. |
| AUD-036 | P2 | Core Nodes cannot be safely archived/restored through their primary UI. | Authenticated Node create/archive/restore test verifies visibility, hierarchy, values, activity and permissions. |
| AUD-037 | P1 | Writable legacy routes and new Tools can diverge into separate sources of truth. | After migration acceptance, route tests prove redirects/read-only behavior; verify legacy data is preserved and new Tool records remain canonical. |
| AUD-038 | P2 | Study Nodes remain outside the universal hierarchy and can be invisible to core Node workflows. | Phase 7 migration test preserves IDs, parent/path, fields, values, activity, Page links and references; retry is idempotent and source data remains backed up. |
| AUD-039 | P2 | Background throttling can make Focus sessions run longer than configured. | Fake-clock/browser tests compare countdown with absolute wall-clock end time across backgrounding, sleep/resume and reload. |
| AUD-040 | P2 | Users who forget credentials can lose access to their own data. | Password-reset E2E covers generic non-enumerating response, invalid email, network/rate-limit errors and successful reset. |
| AUD-041 | P2 | Large initial bundle delays startup and can increase memory/network cost. | Build analysis identifies chunk contributors; verify lazy boundaries and a documented size budget without breaking Firebase initialization or routes. |
| AUD-042 | P2 | Deleted Timetables can leave orphaned completion records and inconsistent history. | Emulator test deletes a Timetable and verifies only its completion keys are removed; retry and unrelated timetable history remain intact. |
| AUD-043 | P2 | Restoring a parent can unintentionally restore descendants independently placed in Trash. | Lifecycle emulator/browser test trashes parent and child independently, restores parent, and proves child's prior Trash state is preserved. |
| AUD-044 | P2 | Dashboard can silently show incomplete data when subscriptions fail. | Inject read failures; verify visible loading/error/empty distinction, retry success and no stale cross-account data. |
| AUD-046 | P1 | Goal/custom-record/capability creation retries can duplicate records after ambiguous writes. | Inject ambiguous create failure for each record type; retry must converge on one stable ID and preserve associations/history. |
| AUD-047 | P2 | Different Page/Node views can interpret custom fields inconsistently or lose typed data. | Cross-view tests cover every declared type, required validation, serialization and edit round-trip for Page and Node fields. |
| AUD-048 | P2 | Tool Views can lose active Page context and nested search results can remain hidden. | Browser tests cover nested Page search expansion, active Page state for Tool Views, keyboard navigation and direct-route refresh. |
| AUD-049 | P1 | Switching accounts can expose prior-user state or write prior-user settings into the next account. | Delayed direct UID-switch E2E proves previous data is cleared before new account mounts; same-UID refresh and token errors remain correct. |
| AUD-050 | P1 | Fixed history windows can omit old open Tasks and break Habit streaks/derived totals. | Seed records older than 90 days and more than 2,000 entries; verify open Tasks and streaks are complete with bounded queries/pagination. |
| AUD-051 | P2 | Users can believe partial translations are complete. | Selector and onboarding visibly mark all partial languages; verify fallback strings and no false RTL/full-translation claim. |
| AUD-053 | P2 | High-contrast and density settings can leave large parts of the UI unchanged or inaccessible. | Visual/accessibility tests verify tokens across all agreed surfaces, contrast ratios, spacing, focus and persistence. |
| AUD-054 | P2 | Preference edits can reset on each keystroke or be overwritten by remote snapshots. | Browser tests edit slowly while snapshots update; unsaved drafts remain stable and explicit save/cancel semantics work. |
| AUD-055 | P1 | Node data can commit while activity history fails, producing misleading errors and inconsistent retries. | Inject failure between mutation and history write; emulator proves atomicity or durable idempotent recovery with truthful UI state. |
| AUD-056 | P1 | Restore may attempt an oversized Firestore document and fail partway through a user's backup. | Preflight test rejects documents over Firestore's 1 MiB limit before writes; valid backups still restore and partial failure is retry-safe. |
| AUD-057 | P2 | Production smoke can report success despite critical request failures. | Mock critical asset/API failures and verify smoke fails with actionable diagnostics; healthy production target passes. |
| AUD-059 | P2 | User-created capability definitions can persist empty or whitespace-only names. | Unit/emulator/browser tests reject blank names and preserve existing valid definitions after failed updates. |
| AUD-060 | P1 | Deployment preflight can validate a different environment from the one used by the production build. | Build with production mode and verify preflight reads the exact effective Vite environment and fails on missing/mismatched Firebase config. |
| AUD-061 | P1 | Backup may combine collections and Node history from different snapshots, producing inconsistent recovery data. | Concurrent-write export rehearsal verifies consistency or clearly defined snapshot limitations; restore validates relationships and source preservation. |
| AUD-062 | P2 | Long-running Habit streaks can silently stop counting after 520 periods. | Unit tests exceed 520 periods and cover cadence gaps, timezone boundaries, missed periods and preserved history. |
| AUD-063 | P1 | Retrying Habit creation can create duplicate definitions. | Inject ambiguous create failure and retry; verify one stable Habit ID, no duplicate definition and intact associations. |
| AUD-064 | P1 | Firestore Timestamp values can be restored as plain JSON objects and break date queries/formatting. | Export/restore round-trip test verifies Timestamp type, nested fields and query behavior after restore. |
| AUD-065 | P2 | Activating many Timetables can exceed Firestore batch limits and leave multiple/no active schedules. | Emulator test activates more than 500 Timetables with injected chunk failure; exactly one active timetable remains after retry. |
| AUD-066 | P2 | Reading all Timetable completion history for today's state increases cost and latency. | Query emulator proves selected date/timetable scope is server-side and bounded while preserving completion history. |
| AUD-067 | P2 | Custom capability fields can ignore required/type rules and persist invalid values. | Unit/browser tests cover required, numeric, date, duration, file and malformed schema validation on create/edit. |
| AUD-069 | P2 | Tool defaults can be saved before persisted settings load, overwriting user configuration. | Delay settings subscription; saving is disabled or safely queued until hydration; account-switch regression prevents stale writes. |
| AUD-070 | P2 | Tool runtime can briefly render fallback config and overwrite saved user choices. | Delayed hydration tests prove saved settings apply before interaction and fallback defaults never persist over them. |
| AUD-071 | P2 | Dashboard widgets can show placeholders instead of selected Page/Node capability data. | Authenticated E2E binds built-in and custom Page/Node sources and verifies live values, empty states and refresh persistence. |
| AUD-072 | P2 | Dashboard broad legacy subscriptions increase reads and may truncate relevant current records. | Emulator/query tests prove server-side date/status filtering and bounded reads for each widget's active data source. |
| AUD-073 | P2 | Duplicate config listeners increase reads and can race preference updates. | Instrument route navigation; verify one active config listener per authenticated session and correct cleanup on unmount/account switch. |
| AUD-074 | P2 | Keyboard users can focus controls behind a closed drawer or lose focus inside the mobile Sidebar. | Keyboard/browser tests verify focus trap, initial focus, Escape close, focus return and inert hidden drawer. |
| AUD-075 | P2 | Chart-only widgets are inaccessible to screen-reader users and cannot communicate their data. | Accessibility tests verify semantic summaries/table alternatives, labels and keyboard access for every chart widget. |
| AUD-076 | P2 | Storage restrictions can crash Sidebar rendering or navigation preference persistence. | Simulate localStorage throwing on read/write; app remains usable and reports recoverable preference behavior. |
| AUD-077 | P2 | Unreachable legacy modules increase maintenance surface and can mislead future development. | Build/import graph and route tests prove no active caller; remove only in owning phase after compatibility and backup checks. |
| AUD-078 | P2 | Six quality tests are excluded from standard CI and can regress unnoticed. | CI run includes all required @phase3 tests and records their exact-head result. |
| AUD-079 | P1 | Firebase CLI can deploy to an unintended project if mutable default alias changes. | Deployment preflight asserts project ID focusos-7cd08 and refuses mismatch; dry-run/controlled release verifies target before deploy. |
| AUD-080 | P2 | Whitespace-only text can pass validation and create unusable records. | Unit/emulator/browser tests reject whitespace-only names for every affected entity while preserving valid trimmed text. |
| AUD-081 | P2 | Numeric fields saved as strings break sorting, aggregation and typed data contracts. | Cross-view round-trip tests verify numeric values remain numbers and invalid input is rejected. |
| AUD-082 | P2 | Repeated daily values can grow a Page document without bound and risk Firestore document-size limits. | Stress test many dates/fields; verify bounded document size and stable historical reads after migration/partitioning. |
| AUD-083 | P2 | Saved date-format preferences do not affect shared date labels. | Unit/browser tests cover each supported format across Dashboard, Calendar, Page and Settings after refresh. |
| AUD-084 | P2 | Monthly reminders on days 29–31 can skip months unexpectedly. | Unit tests cover day 29/30/31 across leap years and short months with the approved clamp/skip rule. |
| AUD-085 | P2 | Time-format preferences appear inconsistent across Timer, Timetable and other surfaces. | Browser tests verify 12/24-hour preference across all visible time controls and formatted values. |
| AUD-086 | P2 | A primary-Hijri preference can display a Gregorian grid with a Hijri label. | Verify primary selector is unavailable and Gregorian grid/secondary Hijri labels map selected dates correctly; only enable after true Hijri-grid tests. |
| AUD-087 | P2 | RTL users receive mixed-direction text with LTR physical layout and inaccessible navigation. | Arabic/Urdu browser checks cover document direction, Sidebar, forms, icons, keyboard order, overflow and persisted locale. |
| AUD-088 | P2 | Migration-count display can download entire legacy collections on every Settings/Habit mount. | Instrument reads; use bounded count queries or cached migration summaries and prove counts remain correct. |
| AUD-089 | P2 | Remote Node snapshots can discard an editor's unsaved draft. | Two-editor browser test changes Node snapshots while another field is dirty; draft remains until explicit save/discard/conflict resolution. |
| AUD-090 | P2 | Native and custom Node editors can overwrite each other's stale copy of one values document. | Concurrent editor test saves different fields from two editors; both values survive with conflict-safe merge semantics. |
| AUD-091 | P2 | Study tree performs N+1 reads and repeats them after Node snapshots, harming large workspaces. | Seed many Study Nodes; verify batched/paginated reads and bounded read count as snapshots update. |
| AUD-092 | P2 | Calendar downloads all reminders and broad Activity history to render a month. | Query emulator verifies selected-month/date range and reminder scope are server-side and read counts remain bounded. |
| AUD-094 | P2 | Page configuration edits can be silently lost when remote snapshots arrive. | Two-tab Page Builder test updates remote Page metadata while local draft is dirty; no silent overwrite occurs. |
| AUD-095 | P2 | TimePicker can alter valid minutes or wrap 60 minutes without carrying the hour. | Unit/browser tests preserve arbitrary valid minute values and verify hour/minute carry, midnight and 24-hour boundaries. |
| AUD-096 | P2 | Active Focus/Time Tracking sessions can disappear on reload or component unmount. | Reload/navigation/re-login tests restore or safely finalize active sessions without duplicate completion records. |
| AUD-097 | P2 | Custom capability records can be created but users cannot inspect/edit/archive their history from Page runtime. | Page/standalone E2E proves custom record create/read/edit/archive/history and shared identity across views. |
| AUD-098 | P2 | Applying a 500-record limit before filtering can hide eligible older Tasks from Focus association. | Seed more than 500 mixed Activity records; verify Task filtering occurs server-side or pagination finds all eligible Tasks. |
| AUD-099 | P2 | Invalid manual durations and break values can create nonsensical time records or timer states. | Unit/browser tests reject zero/negative duration and clamp/reject invalid break values at handler and domain boundaries. |
| AUD-100 | P2 | Node progress logic can regress because its domain test is not in the standard suite. | Add the progress test to npm test and CI; prove failures block the workflow. |
| AUD-101 | P2 | CI/runtime drift can hide incompatibilities between primary and production smoke environments. | Both workflows use the declared supported Node version; exact-head CI and smoke pass. |
| AUD-102 | P2 | Developers cannot reliably run E2E locally with undeclared/undocumented Playwright/emulator prerequisites. | Clean-machine setup follows documented commands; dependencies and emulator prerequisites are reproducible. |
| AUD-103 | P2 | Hosting responses lack a verified security-header baseline. | Header tests inspect deployed preview/production responses for CSP/frame/content-type/referrer/permissions policies without breaking Firebase auth. |
| AUD-104 | P1 | Multi-batch Page deletion can delete root before descendants and strand orphaned Pages. | Emulator test deletes 401+ Page subtree, fails after first batch, retries from durable deletion state and verifies no orphans. |
| AUD-108 | P1 | Page snapshot updates can silently discard unsaved field-value drafts. | Two-tab E2E updates Page metadata while field draft is dirty; draft is retained or explicit conflict/reload is shown. |
| AUD-110 | P2 | GitHub Actions token permissions may exceed the minimum required for test/smoke jobs. | Inspect effective permissions on PR/push/schedule/manual events; contents:read is sufficient and no write/id-token scopes are granted without need. |


### Required correction index for all active findings

The correction below is the minimum implementation or documentation outcome required before the finding can close. The detailed finding section remains the source for exact evidence, affected callers and rationale; the impact/verification matrix immediately above supplies the user/data impact and closure test. “Owner phase” is the sole primary implementation owner recorded in the table above.

| ID | Required correction |
|---|---|
| AUD-004 | Remove redundant Page-tree top padding and verify identical navigation-row rhythm and active/expanded states at desktop and mobile widths. |
| AUD-005 | Verify initial Page creation with no capabilities and with selected capabilities, including child creation and reload persistence; retain the blank-Page default. |
| AUD-006 | Enforce one same-key capability surface per Page and keep Tool View presentation/configuration separate from underlying record identity. |
| AUD-007 | Remove duplicate Page CRUD/Builder controls from Settings; keep Pages as the sole Page Builder and preserve Settings-only configuration. |
| AUD-008 | Consolidate preference editing into one authoritative editor/store with dirty-draft and remote-snapshot conflict handling. |
| AUD-009 | Make onboarding completion contingent on all required setup writes, with stable IDs and safe retry after each partial failure. |
| AUD-010 | Define canonical routes and registry ownership; retain compatibility routes until replacement/migration acceptance, then redirect or retire safely. |
| AUD-011 | Resolve timezone before Goal date initialization and use the same timezone for progress event keys and aggregation. |
| AUD-012 | Identify the vulnerable transitive dependency path and adopt compatible patched versions without unsafe Firebase downgrade; verify the committed lockfile. |
| AUD-013 | Remove lockfile mutation from the verification job; run lint, unit, build and E2E against the same committed dependency graph. |
| AUD-014 | Replace hard-coded/local date calculations with shared preference-aware locale/timezone formatting and date arithmetic. |
| AUD-015 | Run expired-Trash cleanup from one authenticated lifecycle boundary and make repeated invocation safe and idempotent. |
| AUD-016 | Apply Page scope, date and limit constraints server-side with pagination; do not limit before filtering eligible records. |
| AUD-017 | Split the oversized Page capability runtime into feature-owned components while preserving public contracts and regression coverage. |
| AUD-018 | Define a compatibility adapter around the legacy data gateway; route new code through owned repositories without dropping legacy records or backup coverage. |
| AUD-019 | Include the required Phase 3 accessibility/responsive browser suite in a blocking CI/release job. |
| AUD-020 | Replace residual “Node” and “Workspace” onboarding copy with the correct Page terminology and verify visible strings. |
| AUD-023 | Make Page subtree deletion resumable across batch failures; do not delete the root before descendants or a durable recovery marker exists. |
| AUD-024 | Remove deleted Page IDs from Dashboard widget configuration during lifecycle cleanup while preserving unrelated layout and widgets. |
| AUD-025 | Define one canonical Task deadline source and make Dashboard and Calendar consume the same records/date semantics. |
| AUD-027 | Implement the approved archive/restore-only Node lifecycle; do not expose unsupported Node Trash or permanent deletion. |
| AUD-028 | Stage onboarding writes so profile completion is published only after configuration and optional first-Page writes are acknowledged; retry idempotently. |
| AUD-029 | Use deterministic source-derived migration IDs and preserve/reuse Page associations across repeated and cross-Page imports. |
| AUD-030 | Establish one resolved timezone/locale readiness contract before date-sensitive screens mount; use it for all date-only keys and recurrence. |
| AUD-031 | Give Page and Page-scoped Node creation stable attempt IDs and create-if-missing retry semantics. |
| AUD-032 | Keep visible child Pages discoverable beneath hidden ancestors without mutating the actual Page hierarchy. |
| AUD-033 | Consolidate Page Builder and preference ownership; remove competing Settings editors while retaining Dashboard and capability-definition settings. |
| AUD-034 | Label Task Repeat as recurrence and Habit reminder time as metadata; do not claim notification delivery until a delivery service exists. |
| AUD-035 | Implement configurable Focus/short-break/long-break cycle progression with persisted, tested state. |
| AUD-036 | Expose archive/restore for universal core Nodes with the same preservation and permission guarantees as the supported Node model. |
| AUD-037 | Stop writable legacy specialist routes from diverging from canonical Tool records only after replacement/migration is accepted; preserve source history. |
| AUD-038 | Migrate legacy Study Nodes to the universal core namespace with stable IDs, preserved hierarchy/values/activity/references and idempotent retry. |
| AUD-039 | Derive Focus countdown from an absolute end timestamp and reconcile background/resume behavior with wall-clock elapsed time. |
| AUD-040 | Add Firebase password recovery with generic non-enumerating feedback and tested invalid-input, network and rate-limit states. |
| AUD-041 | Profile actual initial/shared chunk contributors and enforce measured route/initial bundle budgets without unsafe Firebase chunk splitting. |
| AUD-042 | Clean only completion keys for a deleted Timetable, or define an explicit retained-history archive contract; preserve unrelated completion history. |
| AUD-043 | Restore a Page subtree without clearing Trash state from descendants that were independently trashed. |
| AUD-044 | Add per-source Dashboard loading/error/empty/retry states and prove failed subscriptions do not masquerade as empty data. |
| AUD-046 | Use stable attempt IDs/create-if-missing writes for Goal, custom-record and user-capability creation; preserve associations and history on retry. |
| AUD-047 | Implement consistent typed field parsing, validation, serialization and edit round-trips across Page and Node views; define File storage explicitly. |
| AUD-048 | Preserve owning Page context for embedded Tool Views and expand matching ancestors for nested Page search results. |
| AUD-049 | Clear/unmount prior-UID protected state before validating/mounting a new UID; prevent stale subscriptions and writes across accounts. |
| AUD-050 | Replace fixed-window truncation with bounded pagination/aggregation that retains all open Tasks and the complete Habit streak history. |
| AUD-051 | Mark every partially translated language visibly and preserve English fallback without implying complete translation. |
| AUD-053 | Apply complete high-contrast and density tokens across agreed surfaces and verify contrast, spacing, focus and persistence. |
| AUD-054 | Keep preference drafts stable during typing and remote snapshots; save only through explicit, conflict-safe commit semantics. |
| AUD-055 | Make Node mutation and activity history atomic, or add durable idempotent recovery so a committed mutation cannot appear as a failed write. |
| AUD-056 | Preflight every restored Firestore document against the 1 MiB document limit before any restore writes; retain safe chunk retry. |
| AUD-057 | Fail production smoke on critical console, asset, API or request errors and emit actionable diagnostics on failure. |
| AUD-059 | Apply the same trimmed non-empty capability-name validation to create and update operations. |
| AUD-060 | Make deployment preflight load the same production-mode environment and Firebase project configuration as the actual build. |
| AUD-061 | Provide a consistent backup snapshot or explicitly detect concurrent changes and retry; never claim point-in-time recovery without evidence. |
| AUD-062 | Remove the fixed 520-period Habit streak cap and use complete, bounded/paginated history with cadence/timezone edge tests. |
| AUD-063 | Make Habit creation idempotent across ambiguous acknowledgements and retries using one stable attempt ID. |
| AUD-064 | Tag and revive Firestore Timestamp values during JSON restore, including nested fields, and verify queries after round-trip. |
| AUD-065 | Bound Timetable activation writes into safe chunks and make partial failure/retry leave exactly one active timetable. |
| AUD-066 | Read only the selected Timetable/date completion document for current-day state; bound any historical view by explicit date range. |
| AUD-067 | Enforce declared custom-capability field type/required rules in every Page/Node runtime and persist normalized typed values. |
| AUD-069 | Block Tool-default saves until the current UID's persisted settings snapshot has loaded successfully. |
| AUD-070 | Expose settings readiness to runtimes and prevent fallback defaults or late hydration from resetting active Focus state. |
| AUD-071 | Bind Dashboard Page/Node widgets to selected live capability data, including supported custom capabilities, not metadata placeholders. |
| AUD-072 | Replace broad Dashboard legacy subscriptions with server-bounded current/upcoming queries and a complete history strategy. |
| AUD-073 | Maintain one authenticated preference/config subscription across route changes and clean it up on UID changes. |
| AUD-074 | Make the mobile Sidebar drawer inert while closed and implement focus entry/trap, Escape close and focus restoration. |
| AUD-075 | Provide semantic data summaries/table alternatives and keyboard/screen-reader access for every chart widget. |
| AUD-076 | Guard localStorage reads/writes and fall back to safe in-memory navigation state when storage is unavailable. |
| AUD-077 | Remove unreachable legacy modules only after import/route graph, compatibility and backup checks prove they are unused. |
| AUD-078 | Run all six required Phase 3 browser tests in standard CI and retain exact-head evidence. |
| AUD-079 | Pin Firebase CLI deploy commands to focusos-7cd08 and fail preflight on any target mismatch. |
| AUD-080 | Trim and reject whitespace-only required strings at the data boundary for all affected record types. |
| AUD-081 | Parse and persist Number/Percentage fields as numbers; reject malformed values and verify cross-view round-trips. |
| AUD-082 | Move growing daily Page values into bounded per-date storage with backward-compatible migration and backup/restore coverage. |
| AUD-083 | Apply the saved Date Format preference through the shared formatter on all active date surfaces. |
| AUD-084 | Define one monthly/yearly recurrence boundary policy and align Reminders with the shared planning contract, including days 29–31 and leap years. |
| AUD-085 | Apply the saved 12h/24h preference to all time displays and TimePicker controls while retaining canonical HH:mm storage. |
| AUD-086 | Keep Gregorian as the first-release primary grid and disable primary Hijri selection until a true Hijri grid passes tests. |
| AUD-087 | Use logical-direction layout primitives for RTL navigation, content offsets, Page trees, forms and modal actions. |
| AUD-088 | Replace full legacy collection downloads used only for counts with aggregate counts or maintained metadata; fetch full rows only on explicit migration. |
| AUD-089 | Preserve dirty Node identity/schema drafts across snapshots and surface an explicit conflict/reload choice. |
| AUD-090 | Use one shared Node values state or field-scoped atomic patches so native and custom editors cannot overwrite stale copies. |
| AUD-091 | Batch/paginate Study Node value reads and avoid repeating every leaf read on unrelated Node snapshots. |
| AUD-092 | Scope Calendar Reminder and Activity queries to the selected month/date range on the server and bound read volume. |
| AUD-094 | Preserve dirty Page Builder configuration drafts across remote snapshots and require explicit conflict resolution before replacement. |
| AUD-095 | Preserve arbitrary valid minute values and carry hour overflow correctly; never silently round persisted timetable times. |
| AUD-096 | Persist active Focus/Time Tracking session state or provide a tested recovery/finalization contract across reload and unmount. |
| AUD-097 | Complete custom capability record read/edit/archive/history workflows and share stable record identity across Page and standalone views. |
| AUD-098 | Filter eligible Tasks before applying result limits, using server-side constraints or complete pagination. |
| AUD-099 | Validate finite positive manual durations and clamp/reject invalid Focus break values at both UI and domain boundaries. |
| AUD-100 | Add the Node progress-domain test to npm test and required CI so failures block merges. |
| AUD-101 | Declare one supported Node runtime range and align primary CI and production-smoke workflows to it. |
| AUD-102 | Declare Playwright as a reproducible development dependency and document clean-machine emulator/browser setup and test-account safety. |
| AUD-103 | Define and verify Hosting security headers without breaking Firebase Auth, SPA routing or required assets. |
| AUD-104 | Make multi-batch Page deletion resumable from durable operation state and prove failure/retry after a committed Page-delete chunk. |
| AUD-108 | Preserve dirty Page field-value drafts across remote snapshots and show an explicit conflict/reload path instead of silent overwrite. |
| AUD-110 | Declare least-privilege workflow permissions (contents: read by default) and test effective scopes for all workflow events. |


## 8. Sequential audit and implementation cadence

- **Before Phase 1:** complete the repository-wide baseline audit, product-scope reconciliation, requirements traceability, file ownership matrix and active documentation reconciliation. Phase 0 is not complete until its exit gate passes.
- **During an active phase:** review the files owned by that phase, their callers and tests; record any newly discovered dependency or defect. Do not start implementation work from a later phase.
- **At each phase exit:** run the phase-specific acceptance checks, review the complete diff, update the file freeze status, backlog, audit findings and verification record.
- **Before the next phase:** confirm that the prior phase's exit gate passes and that no unresolved P0/P1 issue blocks the dependent work.
- **Before release:** run the complete release checklist against the exact candidate commit and deployed Firebase project; no unresolved P0/P1 findings, owner decisions or mandatory verification gaps.

When an audit reveals a defect, fix it within the active phase when it is in scope. If it requires reopening a frozen file or changing an approved contract, record the reason, affected dependants and regression coverage. If the fix risks user data, security, production configuration or an irreversible migration, stop that operation and obtain explicit approval.

## 9. Initial release-readiness gates

Release readiness requires, at minimum:

- Owner-approved product/architecture model with no unresolved core-concept contradictions.
- Requirements traceability for all in-scope release features.
- All P0/P1 findings resolved and verified; P2 findings resolved or explicitly accepted by owner with rationale.
- Authenticated end-to-end workflows for every released capability.
- Firestore owner-isolation and rules tests, including unauthenticated and cross-user denial.
- CRUD, association, hierarchy, archive/restore/trash, migration and retry/failure recovery tests for applicable data.
- No known data-loss or duplicate-write defects.
- Responsive, keyboard and screen-reader checks on core journeys.
- Localization/time-zone/calendar checks for supported preferences and explicit disclosure of incomplete translations.
- Dependency/security review and documented accepted residual risk.
- Performance/bundle review on representative production build and devices.
- Backup/restore and recovery procedure verified.
- Exact deployed Hosting commit and deployed Firestore rules provenance verified.
- Production smoke test and rollback/recovery plan recorded.
- `CURRENT_VERIFICATION.md`, `PROJECT_STATUS.md`, `CHANGELOG.md` and release notes synchronized to the exact candidate.

## 10. Current checkpoint — 2026-12-21

**Phase 0 exit gate: PASSED — 2026-12-21.** Seven Phase 0 findings are verified and closed; 98 implementation findings remain active and are assigned to Phases 1–11. This section is the current audit handoff; later dated finding batches are evidence history.

- Repository: mdanasaaq-design/FocusOS.
- Default branch baseline: main at 1aa2fbf98318c362febf6a767aa2597ab32ab436.
- Audited implementation baseline: work/phase-2-3-mainline-integration at e6acb1df01c7a9d723b5040d23787901aede66b3.
- PR #91 remains open/draft with a 70-file mixed implementation diff across nine new owner phases; all 70 changed paths were re-fetched and matched to the ownership matrix. Preserve it and do not merge it wholesale.
- PR #92 is the open/draft documentation and roadmap transition on docs/layered-roadmap-transition; its 29 changed paths are documentation/planning only (27 baseline docs plus the two new planning authorities). It contains no application source, dependency, Firebase rules or deployment changes.
- The baseline contains 150 tracked files, including 77 under src/. FILE_OWNERSHIP_MATRIX.md assigns all 150 exactly once, with no missing, extra or duplicate paths.
- All 77 tracked source files have been reviewed line by line. The complete 1,437-line PageCapabilityRuntime has been reviewed in contiguous ranges.
- All nine unit/domain test files, all 57 E2E declarations/bodies/fixtures/helpers, all 16 test/support/config scripts, both GitHub Actions workflows, both Playwright configurations, the production smoke test and primary Firebase/Vite/Tailwind/PostCSS/Oxlint/public-asset configuration have received full-file line-by-line review. The generated package-lock was assessed through dependency-version and npm audit evidence, not manually line by line.
- The audit records 95 active findings through AUD-110: 14 P1, 78 P2 and 3 P3; there are no active P0 findings. Seven Phase 0 and three Phase 1 findings are verified/closed; AUD-030 is transferred to Phase 4; AUD-022, AUD-068 and AUD-109 are withdrawn and retained for traceability.
- All 14 PRD acceptance criteria have requirement IDs, source areas, evidence and owner phases. Detailed capability/caller/persistence/test gaps are explicitly recorded and assigned to later phases; the mapping does not imply feature acceptance.
- The historical baseline CI run #47894059378 on e6acb1d reported 50 passed and one Goals timezone/date-boundary failure (AUD-011); that is not the latest verification. Phase 3's final exact-head CI #51079631267 passed its verify job, five Firestore emulator regression suites and all 27 authenticated browser tests. Six tagged @phase3 route-level tests remain outside the standard E2E job and are assigned to Phase 10.
- The audit-only continuation has not run tests, lint, build, emulator or browser checks. It has not changed application source, dependencies, Firebase configuration, Firestore rules, production data or deployment.
- Local working-tree state is not available through the GitHub connection and has not been assumed clean.

**Phase 0 exit disposition:** all Phase 0 acceptance criteria passed. The 98 remaining findings are implementation work owned by Phases 1–11; they do not block Phase 0 because their source evidence, impact, required correction and verification acceptance are recorded. D-015–D-024 are accepted. Phase 1 is queued and has not started.

---
## 11. 2026-12-08 architecture-first baseline findings

### AUD-008 — Duplicate global preference editors

**Severity:** P2  
**Status:** Confirmed — Phase 4 consolidation required

SettingsHub renders SystemPreferences while Settings.jsx also exposes overlapping language, locale, time-zone, clock, greeting and calendar preferences. Both write overlapping values to the same user config document through separate component state. The controls expose different input options and can overwrite each other's changes. Establish one authoritative editor and shared preference state before freezing Settings.

### AUD-009 — Onboarding partial-write recovery

**Severity:** P1  
**Status:** Confirmed code-path defect — detailed root cause and correction criteria are recorded in AUD-028

The audited user-facing label in `src/pages/ProfileSetup.jsx` is “Create your first Page (optional)”; the earlier claim that the screen calls it a Node was incorrect and is superseded by AUD-020's source recheck. The actual defect is the multi-write completion sequence: profile is written with `onboardingCompleted: true`, then preferences, then the optional Page. The route Gate exits setup on profile existence, before later writes are acknowledged. An ambiguous Page write also uses an auto-generated ID and may duplicate on retry. See AUD-028 for the exact control-flow evidence and Phase 5 acceptance tests.

### AUD-010 — Legacy specialist routes and app-module registry drift

**Severity:** P2  
**Status:** Confirmed — legacy route policy accepted under D-018; Phase 7/8 compatibility cleanup remains

App.jsx still registers legacy specialist routes such as Study, Pomodoro, Exercise, Habits and Timetables. The Sidebar uses the fixed Dashboard/Pages/Tools/Calendar navigation with Settings in its footer, while src/modules/registry.js still contains older app-module definitions. src/tools/registry.js is the current Tool Registry. Decide which legacy routes remain useful, redirect them to canonical Tools where appropriate, and preserve data until migration/replacement is verified. NODE_MODULE_KEYS in the old registry remains an active Node contract and must not be removed casually.

### AUD-011 — Goals progress aggregation excludes a persisted event at a timezone boundary

**Severity:** P1  
**Status:** Open — root cause narrowed by exact CI trace; Phase 7 correction and regression required

CI run #47894059378 on e6acb1d passed the verify job and all Firestore emulator checks. Playwright passed 50 tests and failed one Goals progress assertion. The test expected 5 / 10 pages but the Goal remained at 0 / 10.

The downloaded Playwright error context and trace establish that the progress write did succeed: the “Recent progress” history displayed a 5-page entry dated 07 Dec 2026, and the progress input cleared after the write. The aggregate remained zero because the saved Goal had `metadata.startDate = 2026-12-08`, while its progress Activity had `date = 2026-12-07`. The Goal's `current()` aggregation filters progress entries to dates on or after the Goal start date, so it correctly excludes that mismatched event under the persisted data it receives.

The trace also shows the document timezone as UTC after the preference runtime loaded. `PageCapabilityRuntime.jsx` initializes Goal date state with a hard-coded Asia/Kolkata fallback before the asynchronous preference subscription applies the device's UTC setting; subsequent progress logging uses the now-configured UTC timezone. This creates a one-day mismatch around midnight for users whose resolved timezone differs from that fallback. This is a date-initialization/aggregation defect, not a failed Firestore write.

**Required correction:** ensure Goal date state and progress event dates use one resolved timezone from the same preference state, and do not initialize date-sensitive form state against a temporary timezone fallback. Preserve explicitly selected dates when preferences finish loading. Add a deterministic browser/emulator regression with a UTC clock and a non-UTC initial fallback (and the reverse boundary), then rerun the full Phase 7/feature integration suite. Do not mark resolved until the aggregate and history both show the same saved progress.

### AUD-012 — High dependency advisories in the gRPC dependency chain

**Severity:** P1 security investigation  
**Status:** Open — do not force the suggested downgrade

The current CI dependency audit reports four high production dependency advisories through the @grpc/grpc-js dependency chain. The reported automatic fix path would downgrade Firebase to 9.14.0. Do not apply a major downgrade or force fix without verifying the advisory, dependency path and supported patched versions. Keep the release gate open until a safe resolution or documented owner-approved risk disposition exists.

### AUD-013 — CI verification uses a dependency graph different from the committed lockfile

**Severity:** P2  
**Status:** Confirmed workflow design defect — Phase 10 CI correction required

The CI `verify` job runs `npm ci`, then `npm audit fix --package-lock-only --ignore-scripts`, then another `npm ci` before lint, unit tests and build. The dependency-fix preview artifact for run #47894059378 confirms the lockfile changed: committed `firebase` 12.18.0 / `@firebase/firestore` 4.17.1 became 12.19.0 / 4.17.2 in the verify job; `@grpc/grpc-js` remained 1.9.16. The separate `e2e` job checks out the source and runs `npm ci` against the committed lockfile, so verify and E2E do not test the same dependency graph.

The preview did not resolve the security inventory: the exact CI audit still reports four high findings across `firebase`, `@firebase/firestore`, `@firebase/firestore-compat` and `@grpc/grpc-js`. npm's suggested fix is `firebase@9.14.0`, explicitly marked as a breaking/major downgrade. Do not apply that downgrade automatically.

**Required correction:** make the primary verify and E2E jobs install and test the committed lockfile unchanged. Run `npm audit` and any lockfile remediation preview in a separate job/artifact that cannot mutate the dependency graph used by tests. Evaluate a supported patched dependency path with compatibility tests before changing package versions.

### AUD-014 — Dashboard date formatting is not consistently preference-aware

**Severity:** P2  
**Status:** Confirmed code-path gap — Phase 8/9

The central formatDate helper hardcodes en-IN, and daysUntil uses browser-local midnight. Dashboard uses these helpers for deadline labels/countdowns while the product supports configurable locale and time zone. Align all Dashboard date calculations and formatting with the saved preferences and test timezone boundaries.

### AUD-015 — Expired Trash cleanup has duplicate triggers

**Severity:** P2  
**Status:** Confirmed code-path duplication — Phase 4/6

The authenticated route Gate calls purgeExpiredTrash, and SettingsHub also calls it when Settings opens. Since route Gate components may remount during navigation, cleanup can be triggered repeatedly and concurrently. Centralize the cleanup trigger in one authenticated lifecycle boundary and keep the operation idempotent.

### AUD-016 — Page-scoped Activity reads do not apply query limits server-side

**Severity:** P2 performance/data-cost review  
**Status:** Confirmed code-path gap — Phase 7

subscribeCapabilityActivity applies optional limit and sinceDate constraints to the unscoped query, but its Page-scoped direct pageId and pageIds array-contains queries fetch all matching records and apply filtering/limit in memory. Measure expected history size and define pagination or safe query bounds before data volume grows. The unscoped query also applies the capabilities filter only after documents are fetched; standalone tools and Page views with recordScope=all therefore download unrelated Activity records before filtering to the requested capability. When a positive limit is supplied, Firestore applies that limit before the client-side capability filter, so the result can also omit older records of the requested capability even though matching records exist. Preserve the complete-result behavior when combining direct and associated records.

### AUD-017 — Shared Page Capability Runtime is oversized

**Severity:** P2 maintainability  
**Status:** Confirmed — Phase 7 decomposition

src/components/PageCapabilityRuntime.jsx is a large component that contains Tasks, Focus, Timer, Habits, Goals, Workouts, Measurements, Analytics and custom capability behavior. Split shared runtime contracts from feature-specific components before Phase 8 expands or revisits those modules.

### AUD-018 — Legacy data gateway overlaps newer repositories

**Severity:** P2 architecture/maintainability  
**Status:** Confirmed — Phase 6 boundary required

src/lib/data.js remains a broad legacy Firestore gateway used by active screens while src/data contains newer domain repositories. Define a compatibility adapter boundary, inventory callers and prevent new feature code from extending the legacy gateway. Preserve all collections and backup coverage until replacements are verified.

### AUD-019 — Phase 3 browser checks are not in the standard CI E2E run

**Severity:** P2 verification coverage  
**Status:** Confirmed

The E2E file contains six @phase3 tests for time format, language/RTL, keyboard focus/reduced motion, accessible names, responsive surfaces and regional preferences. package.json exposes test:e2e:phase3, but the current CI workflow runs the phase2 subset. Include the required quality suite in Phase 10 CI before release.

### AUD-020 — Onboarding terminology report was only partially a false positive

**Severity:** P3 user-facing terminology consistency  
**Status:** Original label claim superseded; residual copy inconsistency confirmed

The first-item input is correctly labelled “Create your first Page (optional)” and calls `addPage()`; the earlier claim that this input itself was labelled as a Node was incorrect. However, the same screen's final-step subtitle still says “create your first node”, and a card is titled “Workspace”, while `PRODUCT_DIRECTION.md` explicitly says Workspace is not a product concept. The user-facing copy therefore remains internally inconsistent even though the input label and persisted entity are correct.

**Required correction:** use the approved Page terminology consistently in the subtitle and final-step explanatory copy. Do not rename the Page data model or treat the internal `firstNode` state variable as a schema contract. The separate onboarding partial-write defect remains open under AUD-009/AUD-028.

### AUD-021 — Product status and historical documentation are inconsistent

**Severity:** P2 documentation  
**Status:** Verified — active roadmap/status/backlog/verification authorities are consistent and historical records are labelled.

PROJECT_STATUS, tasks.md, CURRENT_VERIFICATION and docs/testing contain historical snapshots and older phase percentages. The old plan/checklist and older benchmark/site-map documents describe superseded execution or product assumptions. The new roadmap is the active authority; historical records must be clearly labelled and must not compete with it.

### AUD-022 — WITHDRAWN: duplicate reference to the Settings/Page Builder finding

**Severity:** P2 UX/product (historical)  
**Status:** Withdrawn — duplicate of AUD-007 and AUD-033; not an active finding.

This described the same competing Page Builder surface already recorded in AUD-007. AUD-033 expands the canonical finding to include duplicate preference editors. Remediation remains tracked under AUD-007/AUD-033; no separate implementation task exists for AUD-022.

## 12. Current Phase 0 checkpoint

- Repository tree inventory: complete (150 files).
- Source import graph: complete at structural level.
- Key architecture, auth, database, Page/Node, Settings, Dashboard, Calendar and Tool runtime files: reviewed.
- Latest exact-head CI and production smoke evidence: retrieved.
- Full line-by-line source/test/config review: complete on e6acb1d; generated package-lock was assessed through dependency/audit evidence rather than manually line by line.
- All 14 PRD §14 acceptance criteria are mapped to requirement IDs, source areas, evidence and owner phases; the active finding register now assigns every active finding to exactly one primary owner phase.
- Route, 21 collection-family/3 fixed-document backup inventory and 70/70 PR #91 changed-file ownership mapping are recorded.
- Phase 0 exit gate: passed on 2026-12-21. The 98 remaining active findings have one owner phase, impact, required correction and closure verification; seven Phase 0 audit/documentation findings are verified/closed.
- Phase 0 exit gate: passed — 2026-12-21.


## 13. PR #91 change allocation against the new roadmap

PR #91 changes 70 files relative to main. The changed-file list was retrieved from GitHub and each path was assigned to its primary phase using FILE_OWNERSHIP_MATRIX.md.

| New phase | Changed files | Allocation |
|---|---:|---|
| Phase 0 — Product definition/audit | 7 | CHANGELOG.md, PROJECT_STATUS.md, docs/CONTINUOUS_PRODUCT_AUDIT.md, docs/PHASE_EXECUTION_CHECKLIST.md, docs/PROJECT_AUDIT_AND_PHASE_PLAN.md, prd.md, tasks.md |
| Phase 1 — Architecture/contracts | 6 | architecture.md, docs/DECISIONS.md, docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md, memory.md, package.json, src/lib/preferences.js |
| Phase 2 — UX/information architecture | 1 | design.md |
| Phase 3 — UI/design system | 0 | No changed files |
| Phase 4 — Frontend foundation | 5 | src/App.jsx, src/components/Sidebar.jsx, src/components/SystemPreferences.jsx, src/pages/Settings.jsx, src/pages/SettingsHub.jsx |
| Phase 5 — Authentication/identity | 0 | No changed files |
| Phase 6 — Database/backend | 3 | scripts/test-legacyMigration.mjs, src/data/legacyMigration.js, src/lib/data.js |
| Phase 7 — Core Pages/Nodes/Tools platform | 22 | scripts/test-nodePathRepair-emulator.mjs, scripts/test-nodeTree.mjs, scripts/test-nodeValidation.mjs, scripts/test-pageLifecycle-data.mjs, scripts/test-shared-records-emulator.mjs, src/components/NodeCapabilityDataEditor.jsx, src/components/PageCapabilityRuntime.jsx, src/data/capabilityActivity.js, src/data/nodeActivity.js, src/data/nodeValidation.js, src/data/nodes.js, src/data/pages.js, src/data/userCapabilities.js, src/domain/nodeTree.js, src/modules/capabilities.js, src/modules/registry.js, src/pages/NodeDetail.jsx, src/pages/Pages.jsx, src/pages/StandaloneTool.jsx, src/pages/ToolLauncher.jsx, src/pages/UserPage.jsx, src/tools/registry.js |
| Phase 8 — Feature modules | 15 | src/data/planning.js, src/domain/activityAttempt.js, src/domain/goalProgress.js, src/domain/measurement.js, src/domain/taskSchedule.js, src/lib/reminders.js, src/lib/timetable.js, src/pages/Calendar.jsx, src/pages/Exercise.jsx, src/pages/Habits.jsx, src/pages/Pomodoro.jsx, src/pages/Study.jsx, src/pages/Timetables.jsx, tests/planning.test.js, tests/timetable.test.js |
| Phase 9 — Dashboard/integration | 4 | src/components/DashboardBuilder.jsx, src/domain/dashboardMetrics.js, src/pages/Dashboard.jsx, tests/dashboardMetrics.test.mjs |
| Phase 10 — Quality/hardening | 7 | .github/workflows/ci.yml, CURRENT_VERIFICATION.md, docs/testing.md, e2e/focusos.spec.mjs, src/lib/i18n.js, tests/core.test.js, tests/preferences.test.mjs |
| Phase 11 — Release | 0 | No changed files |

**Interpretation:** PR #91 spans nine different new phases (0, 1, 2, 4, 6, 7, 8, 9 and 10) and contains product, architecture, UX, frontend, database, core platform, feature, Dashboard and QA changes in one branch. It was created under the previous execution model and cannot be accepted as one phase-complete unit under D-013.

**Disposition:** Preserve PR #91 and its useful changes. Do not merge it as-is. After Phase 0, review each changed behavior and test against the new acceptance criteria, then stage or port accepted changes in the new phase order. Do not discard changes solely because they were developed out of order; do not assume they are complete solely because they are present.


## 14. Existing implementation strengths to preserve

The audit has identified substantial work that should be reused rather than rebuilt. These are verified slices or strong architectural foundations on the audited branch, not claims that their entire future phase is complete.

- **Clear Firestore boundary:** the source import/API scan found no direct firebase/firestore imports in React page or component files. Firestore operations are concentrated in src/data, the legacy src/lib/data.js gateway and Firebase initialization. Preserve this separation while the legacy gateway is isolated.
- **Owner isolation:** firestore.rules scopes user data beneath the authenticated UID, and the emulator owner-isolation suite passed on the audited head.
- **Backup and restore:** src/data/export.js, exportManifest.js and restore.js implement explicit inventory/versioning and additive restore behavior. Backup/restore emulator tests passed. Preserve IDs, nested data, timestamps and retry behavior.
- **Page and Node separation:** Page and Node hierarchies have separate data/domain modules. src/domain/nodeTree.js, pageTree.js and pageLifecycle.js hold reusable domain logic; hierarchy and lifecycle regressions passed.
- **Lifecycle and path repair:** src/application/pageLifecycle.js and nodePathWrites.js centralize multi-document lifecycle/path operations. Page lifecycle and Node path-repair emulator tests passed.
- **Reusable Tool platform:** src/tools/registry.js and src/data/capabilityActivity.js establish a shared Tool/Activity model. Standalone and Page-embedded surfaces use the same underlying activity records; shared-record emulator tests passed.
- **Migration safety:** src/data/legacyMigration.js uses deterministic source-derived IDs for supported imports and preserves legacy source rows. Migration tests passed, but every legacy data family still needs a disposition.
- **Feature domain helpers:** src/data/habitRules.js, src/application/focusTimer.js, src/domain/taskSchedule.js, goalProgress.js, activityAttempt.js and measurement.js separate important rules from UI and have focused tests.
- **Dashboard de-duplication:** src/domain/dashboardMetrics.js provides a helper to avoid counting legacy records already represented by migrated Activity records. Its helper tests exist; full Dashboard acceptance remains open.
- **Scheduling workflows:** Calendar event/recurrence and Timetable persistence/completion flows have focused browser or domain test coverage. Their final product placement and end-to-end acceptance remain open.
- **Authentication baseline:** src/lib/auth.jsx, protected routes and session restoration have authenticated browser coverage. Onboarding partial-failure recovery is not yet proven.

Do not rewrite these foundations merely to conform to a new phase label. Their owner phases must review them, close their remaining acceptance gaps and freeze the stable contracts.


### AUD-023 — Large Page subtree permanent deletion is not retry-safe after a later chunk fails

**Severity:** P1 data integrity  
**Status:** Confirmed code-path defect; regression test and correction required in Phase 7

src/data/pages.js collects a Page subtree with the root first, then deletes Page documents in chunks of 400. If a subtree exceeds 400 documents and a later delete batch fails, the first batch may already have deleted the root while descendants remain. A retry by root ID then reaches collectPageSubtreeIds with a missing root and cannot reliably rediscover the orphaned descendants. The existing emulator failure-injection test uses a two-Page subtree and 403 Activity records. It injects failure during association detachment (after one Node detach and the first 400 Activity updates), before Page-document deletion begins. It therefore does not test a Page subtree spanning more than one 400-document deletion chunk or a failure during Page-document deletion. Make deletion resumable (for example, delete descendants before the root or use a durable deletion plan) and add an emulator regression with more than 400 Pages plus a failure after the first chunk. Do not change the lifecycle code before its Phase 7 owner phase, except if the defect is reproduced as an immediate blocker.

### AUD-024 — Page deletion leaves stale Dashboard widget references

**Severity:** P2 product/data consistency  
**Status:** Confirmed — Phase 7/9 integration required

DashboardBuilder stores Page IDs in global Dashboard widget configuration. Permanent Page deletion detaches Page references from operational collections but does not currently clean the Dashboard configuration document. Dashboard can therefore retain a widget that points to a deleted Page and display a “Page no longer available” state. Define the cleanup contract between Page lifecycle and Dashboard configuration; preserve unrelated widgets and user layout.

### AUD-025 — Dashboard deadline widget and Calendar use different deadline sources

**Severity:** P2 product integration  
**Status:** Confirmed code-path mismatch — Phase 9

Calendar derives task deadlines from Activity records with dueDate. Dashboard's deadlines widget currently reads the legacy deadlines collection, while its Tasks widget lists Activity tasks separately. A Task dueDate can therefore appear in Calendar but not in the Dashboard deadlines widget; legacy deadlines are also not part of the Calendar task subscription. Decide the canonical deadline model and make Dashboard and Calendar consistent without double-counting or losing legacy records.


## 15. Audit batch — 2026-12-08: Goal progress trace and ownership validation

### Exact-head Goal regression diagnosis

- Source baseline: `work/phase-2-3-mainline-integration` at `e6acb1df01c7a9d723b5040d23787901aede66b3`.
- CI run: [#47894059378](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47894059378).
- Verify job: passed. E2E job: failed only at the Goals progress assertion; 50 browser tests passed.
- Firestore owner-isolation, backup/restore, Node path repair, Page lifecycle and shared-record emulator checks all passed.
- Playwright artifact confirms the Goal progress Activity was persisted and displayed in history, but the aggregate excluded it because its date (2026-12-07) precedes the Goal's saved start date (2026-12-08).
- The browser document timezone was UTC after PreferenceRuntime loaded. Goal form state had been initialized using the Asia/Kolkata fallback before that asynchronous preference hydration. The progress logger then used UTC. This establishes the date-boundary mismatch described in AUD-011.
- No application code was changed in this audit batch. Correction belongs to the PageCapabilityRuntime owner phase and must include deterministic timezone-boundary regression coverage.

### File ownership matrix validation

The Phase 0 matrix was independently checked against the recursive Git tree at the exact audited source commit. The check parsed only the P0–P11 baseline allocation sections and excluded the separate planning-document and special-handling sections.

| Check | Result |
|---|---:|
| Git tree files | 150 |
| Matrix assignments | 150 |
| Unique assignments | 150 |
| Missing files | 0 |
| Extra paths / duplicate assignments | 0 |

This validates the inventory-to-owner mapping only. It does not mean all 150 files have received a complete line-by-line review.

### Remaining Phase 0 work

- Complete the file-by-file review of source, UI, domain/data, scripts, tests, configuration and documentation.
- Finish requirements-to-code-to-test traceability and identify all unmapped requirements.
- Complete legacy collection/caller disposition and the independent security review.
- Confirm all file freeze decisions and cross-phase shared contracts.
- Reconcile active documentation and pass the Phase 0 exit gate. Phase 1 remains queued.


### AUD-027 — Node deletion and retention lifecycle is not defined by the current product contract

**Severity:** Decision required — P2 product/lifecycle scope  
**Status:** Decision accepted under D-015 — archive/restore only for the first release; Phase 7 implementation and verification remain required

The PRD `prd.md` §5.2 says Node archive and deletion rules must be explicit, and §5.2/§5.3 require lifecycle behavior that preserves meaningful history. The audited implementation exposes Node archive/restore behavior (`src/data/nodes.js`, `src/pages/Study.jsx`) but has no `deleteNode` data operation, Node Trash state/retention flow, or permanent-delete action in `src/pages/NodeDetail.jsx`. Node values and activity are stored in nested subcollections and may be linked to operational records, so silently adding a delete action would create unresolved cascade/preservation semantics.

**Accepted decision (D-015):** Nodes remain archive/restore-only for the first release. Do not add Node Trash, permanent deletion or recursive cleanup. Phase 7 must verify the archive/restore UI and preservation of descendant relationships, values, activity and linked records.

### AUD-028 — Onboarding marks the profile complete before setup writes finish

**Severity:** P1 core onboarding reliability  
**Status:** Confirmed code-path defect; Phase 5 correction and failure-injection coverage required

`src/pages/ProfileSetup.jsx` `finish()` writes the profile with `onboardingCompleted: true` first, then writes preferences to `config/main`, then optionally creates the first Page. `src/App.jsx` `Gate` subscribes to the profile and switches to the main Layout as soon as the profile document exists; it does not wait for the config or first-Page write and does not inspect the completion flag. Therefore, a config or Page write failure can unmount ProfileSetup and route the user into the app with partially completed setup. The catch handler may then update state on an unmounted component, and the profile's existence prevents onboarding from being offered again. The first-setup E2E test covers only the happy path and does not inject failures between these writes.

**Required correction:** define an explicit onboarding state/completion contract; do not publish completion until all required writes are acknowledged. Make first-Page creation retry-safe with a stable attempt ID or deterministic idempotency key. Add browser/emulator failure injection after profile, config and Page writes; prove the user can resume safely without duplicate Pages or lost preferences. Phase 5 owns the correction.

## 16. Audit batch — 2026-12-08: Node lifecycle and onboarding control flow

### Node lifecycle review

- Reviewed the complete Node data API, Node detail surface, Study Node lifecycle controls, Node hierarchy domain contract, PRD, architecture and design requirements.
- Current code supports archive/restore and reparenting; there is no permanent-delete data operation or Node Trash lifecycle. The PRD requires deletion behavior to be explicit but does not specify the Node policy.
- Recorded AUD-027 as an owner decision. No delete semantics or destructive implementation are assumed.

### Onboarding failure-path review

- Reviewed `src/App.jsx` Gate, `src/pages/ProfileSetup.jsx` finish handler, profile/config repository functions and the new-account Playwright test.
- Confirmed the profile write sets `onboardingCompleted: true` before preferences and optional first-Page creation. Gate exits setup on profile existence, so later failures can leave setup partially complete and unresumable.
- Recorded AUD-028 for Phase 5 with stable-ID retry and failure-injection acceptance requirements. No application code was changed.

### Remaining Phase 0 review

The full line-by-line audit, all route/data caller tracing, independent Firestore security review, legacy data-family disposition, product decision resolution and requirements traceability remain open. The new findings do not change the active phase: Phase 0 only.


## 17. Audit batch — 2026-12-08: dependency verification provenance

- Retrieved the exact verify job log and dependency-fix preview artifact for CI run #47894059378.
- Committed source lock: `firebase@12.18.0`, `@firebase/firestore@4.17.1`, `@grpc/grpc-js@1.9.16`.
- Verify-job preview lock: `firebase@12.19.0`, `@firebase/firestore@4.17.2`, `@grpc/grpc-js@1.9.16`.
- Verify job runs lint/unit/build against the preview lock; E2E installs the committed lock. This confirms two dependency graphs are used within one CI run.
- The audit still reports four high production findings. npm proposes a breaking downgrade to Firebase 9.14.0; no downgrade or dependency change was applied.
- Record AUD-013 as a Phase 10 workflow correction. Keep all test gates on the committed dependency graph.


### AUD-029 — Legacy migration can duplicate the same source records across Pages

**Severity:** P2 data integrity / migration consistency  
**Status:** Confirmed code-path mismatch — Phase 6 migration contract required

`src/data/legacyMigration.js` scopes the deterministic IDs and completion markers for Tasks, Focus sessions and Fitness records to the selected target Page: `tasks-to-{pageId}`, `pomodoro-to-{pageId}` and `fitness-to-{pageId}`. Their `importActivity()` calls use the default `shareAcrossPages = false`, and the deterministic ID includes `pageId`. Importing the same legacy source rows into Page A and then Page B therefore creates separate Activity documents instead of adding Page B to the existing record's `pageIds`. The SettingsHub migration UI permits changing the destination Page and re-running these imports; `getLegacyCounts()` does not expose imported status for Tasks, Focus or Fitness. The migration tests verify same-Page retry for those families, but only Habits has a cross-Page reuse test.

This conflicts with the shared-record architecture: one Task/Focus/Workout/Measurement record should be visible in standalone and multiple Page views without duplication. Duplicates can inflate counts, analytics and history.

**Required correction:** define source-record identity independent of the target Page for these global legacy source collections; make re-import attach another Page association to the same Activity ID, or explicitly decide that a family is intentionally copied. Add cross-Page idempotency tests for Tasks, Focus and Fitness and show accurate migration state in Settings. Keep legacy source rows intact.

### AUD-030 — Date-dependent screens can initialize before the configured time zone is available

**Severity:** P2 cross-feature date/data consistency  
**Status:** Transferred to Phase 4 after the Phase 1 shared date contract was verified. Preference readiness and consumer migration remain open in Phases 4/8/9.

`PreferenceRuntime` subscribes to config in a React effect and applies the resolved timezone to `document.documentElement.dataset.timeZone` after the application and its child screens have mounted. It exposes no readiness state/context that prevents date-dependent screens from initializing before this subscription resolves. `todayKey()` reads the DOM dataset only when called; a component that initializes state or a subscription once before hydration is not automatically notified when the dataset changes.

Observed call sites include:
- `PageCapabilityRuntime.jsx`: Goal start-date state uses a separate timezone helper with an Asia/Kolkata fallback, while later progress logging uses the resolved timezone. This is the exact AUD-011 failure.
- `Dashboard.jsx`: its Activity subscription calculates `sinceDate` without passing the loaded preference timezone, while the displayed “today” key uses `preferences.timeZone`; the subscription effect depends only on the user.
- `UserPage.jsx`: reads today's Page values using `configuredTimeZone()`, but writes the history snapshot date with `todayKey()` and no explicit timezone.
- `NodeDetail.jsx` and `Study.jsx`: daily Node value dates are initialized/read without subscribing to the configured timezone.
- `NodeFieldValueEditor.jsx` contains a separate local-offset `todayKey()` implementation, but later import-graph review found this component is not used by active Node/Page flows (AUD-077); treat it as dead-code cleanup, not an active date-write path.
- Active legacy specialist screens `Exercise.jsx`, `Habits.jsx`, `Pomodoro.jsx` and `Timetables.jsx` call `todayKey()` without an explicit preference dependency. `Tasks.jsx` has a similar helper but is not routed; `/tasks` redirects to the Tool surface (AUD-077).

For users whose configured timezone differs from the device timezone, or when preferences hydrate after a screen's initial render, daily records can be written, queried or grouped under different date keys. `daysUntil()` and `formatDate()` also remain browser-local / hardcoded-locale helpers (AUD-014).

Additional cross-surface findings:
- `dates.js`: `daysUntil`, `formatDate`, `getMonthGrid`, `isSameDay` and `timeOfDayGreeting` still use device-local dates; `formatDate` also hardcodes `en-IN` rather than the configured locale.
- `reminders.js`: `nextOccurrence` derives recurrence dates from the device-local timezone, while Calendar day matching uses configured-timezone date keys. The same reminder can therefore resolve to different days in Calendar and Dashboard.
- `hijri.js`: conversion reads local Date fields, while Calendar/Dashboard may be displaying a different configured-timezone date.
- `Dashboard.jsx`: analysis-series date stepping and day labels use device-local calendar/locale operations rather than the configured timezone/locale.

**Required correction:** Phase 1 defines and verifies the shared date-key/timezone/locale helper contract. Phase 4 owns preference readiness before date-sensitive screen initialization; Phase 8 owns reminder recurrence, Calendar and Hijri consumer migration; Phase 9 owns Dashboard date windows. Existing consumer-specific failures remain tracked under AUD-011, AUD-014, AUD-083, AUD-084 and AUD-086. This finding is transferred to Phase 4 for the unresolved readiness/consumer work.


## 18. Audit batch — 2026-12-08: legacy migration identity and date readiness

- Reviewed the full migration path, Settings migration UI, Tool Registry record model, legacy migration tests and architecture shared-record contract.
- Confirmed Tasks, Focus and Fitness legacy imports use target-Page-scoped IDs/markers and can create duplicate Activity records when imported into another Page. Habits already uses shared identity and has a cross-Page test. Recorded AUD-029.
- Reviewed PreferenceRuntime, date helpers and all 19 page files for `todayKey()` call sites. Confirmed several date-dependent screens initialize without an explicit configured-timezone dependency, and Dashboard's Activity subscription uses a different date source from its displayed “today”. Recorded AUD-030.
- Refined AUD-023 test evidence: the existing emulator test injects failure during detachment with two Page docs and 403 Activity docs; it does not exercise failure during >400 Page-document deletion.
- No source code, dependencies, Firestore rules or production data changed.


### AUD-031 — Page and Page-scoped Node creation are not retry-idempotent

**Severity:** P1 core data integrity  
**Status:** Confirmed code-path gap — Phase 7 persistence correction required

`src/data/pages.js:addPage()` always uses `addDoc()` and does not accept a stable Page ID or perform create-if-missing. Both `Pages.jsx:createNewPage()` and `Pages.jsx:createChildPage()` call it without an attempt identity; `UserPage.jsx:createChildPage()` also creates a child Page this way. If Firestore commits the Page but the client loses the response, retrying the still-populated form creates a second Page.

The same inconsistency exists for core Nodes created from a Page: `UserPage.jsx:createChild()` calls `addNode()` without `nodeId`, which selects the auto-ID `addDoc()` path. The Study Node flow already uses `createNodeId()` and a create-if-missing transaction, and its Playwright test injects a response failure after persistence to prove retry safety. The Page-scoped Node creation path does not use that contract.

Current E2E coverage includes ambiguous-response retries for Tasks and Study Nodes, but no equivalent failure-injection test for Page creation, child-Page creation or Page-scoped core Node creation.

**Required correction:** add stable attempt IDs and create-if-missing semantics for Page creation; pass a retained stable Node ID through the Page-scoped Node flow; preserve the attempt ID until success or an intentional draft change. Add emulator/browser tests that commit the write, simulate a lost response, retry, and assert exactly one Page/Node exists with its expected parent and associations. Phase 7 owns the data contract and UI integration.


## 19. Audit batch — 2026-12-08: creation retry semantics

- Reviewed `addPage()`, Pages root/child creation handlers, UserPage child-Page and child-Node handlers, the Node data API and relevant Playwright tests.
- Confirmed Page creation always uses auto-ID `addDoc()`; Page-scoped Node creation also takes the auto-ID path because it does not pass `nodeId`.
- Confirmed the Study Node path already has stable-ID/create-if-missing behavior and a response-loss E2E test, demonstrating the desired existing pattern.
- No corresponding ambiguous-response test exists for Page creation, child-Page creation or Page-scoped Node creation. Recorded AUD-031 for Phase 7.
- No application source code was changed.


### AUD-032 — A visible child Page can disappear when its parent is hidden from navigation

**Severity:** P2 navigation/visibility contract  
**Status:** Confirmed code-path gap — navigation behavior accepted under D-017; Phase 4 implementation and browser verification required

`Sidebar.jsx` first filters the full Page list to `showInNavigation === true`, then renders the remaining Pages recursively starting only at `parentId === null`. If a child Page is configured as visible while its parent is not visible, the child remains in `visiblePages` but its parent is absent from the filtered tree. It is therefore never rendered at the root or under a parent. The Page editor's “Primary navigation” control says the Page should appear alongside Dashboard, Pages and Calendar, and Dashboard pinning automatically sets that visibility flag, but the sidebar silently ignores a visible child whose ancestor is hidden.

**Accepted decision (D-017):** a visible child is promoted to the nearest visible navigation level/root while retaining its actual parentId. Phase 4 must implement consistent Sidebar, search, active-state and Dashboard-pinned behavior with authenticated browser coverage. Do not leave a saved visibility setting that has no visible effect.

### AUD-033 — Settings has overlapping preference editors and a second Page Builder surface

**Severity:** P2 UX duplication / configuration consistency  
**Status:** Confirmed source duplication — Phase 2/4 consolidation required

The primary `/settings` route renders `SettingsHub.jsx` with `SystemPreferences`, backup/restore, Trash and legacy migration. It links to `/settings/configuration`, which renders `Settings.jsx`. That second surface contains another preference editor for language, locale, timezone, time format, week start, clock and greeting, plus Page creation/editing/capabilities and Dashboard Builder. `SystemPreferences.jsx` already edits overlapping language/locale/timezone/time format/calendar/date/week/greeting/clock/accessibility settings. Separately, `Pages.jsx` is already the canonical Page Builder with root/child creation, identity, fields, capabilities, navigation visibility/order, archive, Trash and reparenting.

This creates multiple places to change the same user preferences and Page configuration. The components write overlapping preference/config data through separate flows, and the user is sent from Settings to a second configuration route to find these controls.

**Required disposition:** retain one canonical global-preferences editor; retain Dashboard layout and reusable capability-definition management in Settings; keep all Page creation/editing/lifecycle in Pages; keep backup/restore, Trash and migration in Settings. Remove the duplicate Page editor and duplicate preference controls only after mapping any Settings-only behavior and routes. Add navigation and save-conflict regression tests.


## 20. Audit batch — 2026-12-08: navigation and settings UX

- Reviewed the Sidebar tree rendering and Page visibility filters. The earlier excess spacing correction is present in the integration branch: fixed links and user Page links share one navigation spacing stack. It remains unmerged with PR #91; visual browser verification is still required.
- Confirmed a visible child Page is dropped from the sidebar if its parent is not in the visible Page set. Recorded AUD-032; visibility semantics need an explicit UX decision and regression coverage.
- Compared `SettingsHub.jsx`, `SystemPreferences.jsx`, `Settings.jsx` and `Pages.jsx`. Confirmed overlapping preference editors and a second Page Builder surface. Recorded AUD-033 for sequential UX consolidation.
- No source code was changed.


### AUD-034 — Task “Reminder” control actually configures recurrence; Habit reminder time has no delivery contract

**Severity:** P2 user-facing behavior mismatch  
**Status:** Confirmed behavior mismatch — semantics accepted under D-016; UI implementation remains in Phase 2/8

In the Tasks capability, the control is labeled “Reminder” with daily/weekly/monthly options, but its value is passed to `createSchedule({ recurrence })` and stored as `metadata.recurrence`. Completing a recurring Task creates the next Task using `nextScheduledDate()`; no reminder is scheduled or delivered. The control is therefore a recurrence setting, not a notification reminder. The task list copy also says “deadline, priority and reminders,” which reinforces the wrong expectation.

Habits stores `metadata.reminderTime` and displays the selected time, but the audited repository has no notification delivery module, service worker or messaging integration. Calendar reminders are separate documents and are not generated from Task recurrence or Habit reminder time.

**Accepted decision (D-016):** rename the Task recurrence control to “Repeat”. Task/Habit reminder times are preferred-time metadata only until a real delivery mechanism is implemented and verified. Do not present stored time/cadence as a delivered reminder. Notification delivery remains a separate future contract.

### AUD-035 — Focus Sessions lack the required long-break cycle

**Severity:** P2 capability completeness  
**Status:** Confirmed product-direction gap — Phase 8 feature completion required

The active Focus runtime exposes only `focusMinutes` and `breakMinutes`, transitions from Focus to one short Break and then back to Focus, and offers 25/5, 50/10 and 90/15 presets. The Tool Registry global config schema contains no long-break duration or sessions-until-long-break counter. The accepted `PRODUCT_DIRECTION.md` Focus contract explicitly requires a configurable long break and a sessions-until-long-break setting.

**Required correction:** add a configurable long-break duration and cycle count, persist them in the Tool Registry global config, define pause/reset/completion behavior across the cycle, and add timer-domain plus browser tests for the transition sequence and exactly-once session persistence.


## 21. Audit batch — 2026-12-08: capability behavior against product direction

- Compared the active Focus runtime and Tool Registry config with the accepted Product Direction. Confirmed there is no long-break duration or sessions-until-long-break cycle; recorded AUD-035.
- Traced Task recurrence from the UI label through `createSchedule()` and `nextScheduledDate()`. Confirmed the “Reminder” control creates the next Task on completion and does not schedule a notification.
- Habit reminder time is persisted and displayed, but no delivery mechanism is present in the audited app. Calendar reminder documents are a separate workflow. Recorded AUD-034 for product semantics and scope.
- Measurement history includes the required delta from the previous measurement, and Workout history includes recent volume; these were checked and not recorded as gaps.
- No source code changed.


### AUD-036 — Universal core Nodes have no archive/restore action in their primary UI

**Severity:** P2 lifecycle completeness  
**Status:** Confirmed code-path gap — Phase 7 correction required

`src/data/nodes.js` provides `archiveNode()`, but the audited UI exposes it only from `Study.jsx`, which subscribes to the legacy `study` namespace. Page-created universal Nodes use `moduleKey: "core"`; `UserPage.jsx` creates and lists these Nodes without archive/restore controls, and `NodeDetail.jsx` imports only `subscribeAllNodes`, `updateNode` and `reparentNode` (not `archiveNode`). NodeDetail displays archived status but offers no action to change it. Thus the generic Node hierarchy cannot use the archive/restore lifecycle from its primary Page/Node UI.

**Required correction:** expose consistent archive/restore controls for core Nodes in the universal Node surface, respecting descendant/parent rules and preserving values/activity. Add authenticated tests for archive, restore, archived-parent constraints and Page-created Nodes. This is separate from the unresolved permanent-delete policy in AUD-027.

### AUD-037 — Legacy specialist routes remain writable after one-way migration

**Severity:** P1 data-source divergence  
**Status:** Confirmed transition risk — compatibility policy accepted under D-018; Phase 8 route/migration acceptance remains required

`App.jsx` still serves legacy `/habits`, `/pomodoro` and `/exercise` routes alongside the new `/tools/habits`, `/tools/focus`, `/tools/workout` and `/tools/measurements` surfaces. The old screens continue writing `habits`/`habitLogs`, `pomodoroSessions`, `exerciseLogs` and `weightLogs`; the new Tool Runtime reads/writes Activity records. The Settings migration imports legacy rows into Activity additively and preserves the original collections, but there is no synchronization, read-only mode, migration-complete redirect or warning on the old routes. After import, a user can continue changing the old route while the new Tool surface remains unchanged, creating two sources of truth. `/tasks` already redirects to `/tools/tasks`, demonstrating a compatibility pattern that is not applied to the other overlapping routes.

**Accepted decision (D-018):** preserve legacy routes and source data until each replacement and migration are verified, then redirect overlapping routes to canonical Tools. Study and Timetables have separate dispositions; Timetables remains a non-primary compatibility route with no further standalone expansion pending UX definition. Phase 8 must implement route changes only after replacement acceptance.

### AUD-038 — Study Nodes remain in a separate legacy namespace instead of the universal core hierarchy

**Severity:** P2 architecture/product-model mismatch  
**Status:** Confirmed source-model gap — target architecture accepted under D-019; Phase 7 migration and verification required

The module registry documents `core` as the universal Node namespace and `study` as legacy until Study is migrated into the universal Node model. However, `migrateStudyWork()` creates Nodes with `moduleKey: "study"`; `Study.jsx` subscribes only to that namespace, while Page-created universal Nodes use `moduleKey: "core"`. The two hierarchies therefore remain separate after the migration function runs. In addition, `src/modules/registry.js` still exports the old `MODULES` and `isModuleEnabled()` navigation model, but the current Sidebar and App navigation are driven by fixed routes/PageTree and the Tool Registry; the old module list is not the runtime navigation source. Preserve `NODE_MODULE_KEYS` validation until migration is complete, but do not treat the old `MODULES` list as an active navigation contract.

**Accepted decision (D-019):** migrate Study Nodes into the universal core namespace and expose Study/Work as a capability/surface over those Nodes. Phase 7 must preserve stable IDs, parent hierarchy/path, fields, values, activity, Page associations and references with idempotent validation/recovery. Keep legacy source data and backup coverage until verified.


## 22. Audit batch — 2026-12-08: Node lifecycle and legacy route convergence

- Confirmed the archive API exists but only the legacy Study surface exposes archive/restore; Page-created core Nodes have no archive action in UserPage or NodeDetail. Recorded AUD-036.
- Confirmed old Habits/Pomodoro/Exercise routes still write legacy collections after one-way migration to Activity; no route redirect, read-only mode or synchronization exists. Recorded AUD-037.
- Confirmed Study migration still creates `moduleKey: "study"` Nodes and Study subscribes only to that namespace, while Page-created Nodes use `core`. The old `MODULES` registry is not the current navigation source. Recorded AUD-038.
- No source code or legacy user data was modified.


### AUD-039 — Focus countdown drifts when the browser throttles background timers

**Severity:** P2 timer accuracy  
**Status:** Confirmed implementation limitation — Phase 8 correction required

The active Focus timer uses `setInterval(..., 1000)` to decrement a remaining-seconds state by exactly one on each callback (`PageCapabilityRuntime.jsx`, `application/focusTimer.js`). Browser background-tab throttling and device sleep can delay interval callbacks, so the timer can run substantially longer than the configured duration after the user switches tabs or locks the device. The separate Time Tracking timer correctly derives elapsed time from `Date.now() - started`; the Focus countdown does not use an absolute end timestamp. The legacy `Pomodoro.jsx` timer uses the same interval-decrement pattern through `decrementTimer()`, so the drift risk also affects the still-routable Pomodoro compatibility surface until its replacement and redirect acceptance under D-018 are complete.

**Required correction:** represent a running phase using an absolute `endsAt` timestamp; derive remaining seconds from `endsAt - Date.now()` on each render/tick and after `visibilitychange`/resume. On pause, preserve the exact remaining duration; on resume, recompute `endsAt`. Keep the existing exactly-once completion guard and stable Activity attempt ID. Add a deterministic test that advances wall-clock time while interval callbacks are throttled and verifies completion at the intended deadline.


## 23. Audit batch — 2026-12-08: Focus timer accuracy

- Compared Focus countdown and Time Tracking elapsed-time implementations.
- Confirmed Focus decrements one second per interval callback, so background timer throttling/device sleep causes countdown drift; Time Tracking derives elapsed time from wall-clock timestamps.
- Recorded AUD-039 for Phase 8. No source code changed.


### AUD-040 — Firebase email/password authentication has no password-recovery flow

**Severity:** P1 account recovery / production readiness  
**Status:** Confirmed missing capability — Phase 5 authentication acceptance required

`AuthProvider` exposes login, account creation and logout only; it does not expose Firebase `sendPasswordResetEmail()`. `Login.jsx` provides sign-in/create-account modes but no “Forgot password” action or recovery state. The authenticated browser suite covers protected routes, logout/re-login and expired-session handling, but contains no password-reset test. A user who loses their password has no in-product path to regain access to the account and its Firestore data.

**Required correction:** implement a password-reset flow using Firebase Auth's `sendPasswordResetEmail()`; provide accessible success/error states and a generic response that does not reveal whether an email is registered. Verify allowed domains/action URL configuration, emulator behavior and rate-limit handling. Add E2E coverage for valid, invalid and unknown email responses without account enumeration. Do not change production Auth settings as part of this audit.


## 24. Audit batch — 2026-12-08: authentication recovery

- Reviewed AuthProvider, Login UI, App route handling and authenticated Playwright coverage.
- Confirmed there is no password-reset API exposed by AuthProvider and no Forgot Password UI; current tests cover session restoration/expiry but not account recovery.
- Recorded AUD-040 as a Phase 5 production-readiness requirement. No Firebase Auth configuration or production account was changed.


### AUD-041 — Initial application bundle exceeds the warning threshold despite route-level lazy loading

**Severity:** P2 initial-load performance  
**Status:** Bundle-size warning confirmed; original root-cause attribution corrected; composition investigation required

The exact CI production build on e6acb1d emits an App JavaScript chunk of **647.96 KB minified (196.04 KB gzip)** and Vite reports the chunk exceeds its 500 KB warning threshold. However, reinspection of `src/App.jsx` shows that page routes are already declared with `React.lazy(() => import(...))`; the earlier claim that all route modules are statically imported was incorrect. The App entry still statically imports shared/authenticated dependencies, including Firebase-backed profile and expired-Trash functions, Layout and PreferenceRuntime. The current evidence confirms an oversized initial/shared chunk but does not yet isolate which dependencies account for its size.

**Required work:** inspect the production chunk graph/manifest and identify the actual large initial dependencies. Preserve existing route-level lazy loading, verify Dashboard first-load excludes unvisited feature route modules, and set measured initial/route chunk budgets. Do not add arbitrary manual chunks or dependencies before profiling the actual output. Phase 4 owns the frontend bundle investigation.


## 25. Audit batch — 2026-12-08: initial bundle review

- Rechecked `src/App.jsx` on exact head e6acb1d: route page modules are already loaded through `React.lazy()` dynamic imports. The earlier static-route attribution was incorrect.
- Confirmed the exact CI build warning: the App chunk is 647.96 KB minified / 196.04 KB gzip, above Vite's 500 KB warning threshold.
- The oversized initial/shared chunk remains a valid performance finding, but its dependency composition has not yet been profiled. AUD-041 is reclassified as a bundle-composition investigation, not a missing route-lazy-loading fix.
- No dependency or build configuration was changed.


### AUD-042 — Deleting a Timetable leaves orphaned completion records

**Severity:** P2 legacy data integrity  
**Status:** Confirmed code-path gap — Phase 8/10 cleanup required if Timetables remains supported

`src/lib/data.js:deleteTimetable()` deletes only the timetable document. Completion state is stored separately in `users/{uid}/timetableCompletions/{dateKey}` as map keys formatted `{timetableId}:{entryId}`. The delete handler in `Timetables.jsx` calls `deleteTimetable()` and does not remove the matching completion keys. Deleting a timetable therefore leaves its historical completion markers in every date document indefinitely. The backup manifest also exports these completion documents, so the orphaned keys persist through backup/restore.

**Required correction:** if Timetables remains a supported route, delete or explicitly archive all completion keys for the timetable ID as part of its lifecycle, with chunking/retry safety and an emulator test. If the route is retired, define how legacy completion history remains accessible/exportable and do not silently discard it.


## 26. Audit batch — 2026-12-08: Timetable lifecycle

- Traced Timetables delete UI to `deleteTimetable()` and the separate date-keyed completion map.
- Confirmed deletion removes only the timetable document and leaves `{timetableId}:{entryId}` completion keys in `timetableCompletions`.
- Recorded AUD-042. No legacy timetable data was changed.


## 27. Audit batch — 2026-12-09: Page Trash restoration and Dashboard failure states

### AUD-043 — Restoring a parent Page also restores descendants that were already in Trash

**Severity:** P2 Page lifecycle/data-state integrity  
**Status:** Confirmed code-path defect — Phase 7 lifecycle correction and regression required

`src/data/pages.js:141-174` has asymmetric subtree handling. `trashPage()` updates only descendants whose `trashedAt` is empty, correctly leaving a child that was independently trashed earlier untouched. `restorePage()`, however, selects every descendant with any `trashedAt` value and clears it, without distinguishing Pages trashed by the parent operation from Pages that were already in Trash. Restoring the parent can therefore unexpectedly restore an independently trashed child and restart its retention lifecycle. The existing data-layer test covers a fully active subtree being trashed and restored; it does not cover a pre-trashed descendant.

**Required correction:** persist enough operation provenance to restore only Pages moved to Trash by the specific parent operation. Preserve a descendant's prior Trash state and original `trashedAt`. Add data-layer and emulator tests for an independently trashed child, parent Trash/restore, and retention expiry. Do not delete or rewrite Page records as part of the audit.

### AUD-044 — Dashboard data subscriptions can fail without visible loading or error feedback

**Severity:** P2 core-surface reliability and experience  
**Status:** Confirmed code-path gap — Phase 9 Dashboard integration and quality acceptance required

`src/pages/Dashboard.jsx:45-72` subscribes to deadlines, legacy Habits/logs, profile, reminders, Timetables/completions, Pomodoro, exercise logs, Pages, Nodes and config without supplying error callbacks to most listeners. The Activity listener only writes failures to `console.error`; the config read also logs and falls back silently. The Dashboard has no consolidated per-source loading/error state or user-visible retry path. A permission/network failure can therefore appear as an empty or incomplete Dashboard rather than a failed read, which is misleading for a primary system surface.

**Required correction:** define source-level loading and error state for Dashboard data, distinguish genuinely empty data from failed reads, expose retry where safe, and avoid hiding partial failures behind zero-valued metrics. Add authenticated browser coverage for representative read failures and recovery. Reuse existing repository error callbacks where available; extend shared subscription contracts only if necessary.


## 28. Audit batch — 2026-12-09: semantic file ownership review

### AUD-045 — Shared Firebase, preference and date contracts are assigned to downstream owner phases

**Severity:** P2 architecture sequencing / file ownership  
**Status:** Verified — Phase 1 ownership and shared-contract correction accepted.

The ownership matrix assigned `src/lib/firebase.js` and `src/lib/preferences.js` to Phase 5 (Authentication), and `src/lib/dates.js` to Phase 8 (Feature Modules). These files define cross-cutting contracts consumed well beyond those phases: Firebase app initialization exposes both Auth and Firestore clients; preferences define the global user-preference schema, normalization and document behavior used by onboarding, Settings, navigation, Dashboard and Calendar; date helpers define timezone-aware date keys and calendar calculations used across multiple feature and system surfaces. Treating them as Authentication or one feature's files would force later phases to reopen shared foundations and undermines the one-owner/freeze objective.

**Required correction:** assign all three files to Phase 1 (Architecture and engineering contracts), audit their current contracts and dependencies there, then freeze them. Phase 4, Phase 5, Phase 6 and feature phases consume the approved interfaces. This is an ownership/documentation correction only; no application code was changed.

## 29. Audit batch — 2026-12-09: create retry safety, field contracts and Page navigation

### AUD-046 — Goal, custom-record and user-capability creation is not retry-idempotent

**Severity:** P2 data integrity  
**Status:** Confirmed code-path gap — Phase 7 creation contract and failure-injection tests required

`src/data/capabilityActivity.js:38` implements `addCapabilityActivity()` with Firestore `addDoc()`, which always allocates a new document ID. It is used by Goal creation in `src/components/PageCapabilityRuntime.jsx:856` and custom-capability record creation at line 1330. Habit creation at `src/components/PageCapabilityRuntime.jsx:552-565` generates a fresh Activity ID for each click and writes it with `setCapabilityActivity()`, so an ambiguous acknowledgement followed by retry can also create a duplicate Habit definition. `src/data/userCapabilities.js:23` similarly creates definitions with `addDoc()`, called by `Settings.jsx:269`. These forms preserve user input after a caught write error and allow retry; their `saving` flags prevent concurrent clicks but cannot distinguish a rejected write from a committed write whose acknowledgement was lost. Retrying after an ambiguous success can create duplicate Goals, custom records or capability definitions. The codebase already has `createCapabilityActivityIfMissing()` for other activity types, but these paths do not use a stable attempt ID.

**Required correction:** generate and retain one stable attempt ID per create attempt, use create-if-missing transactional writes, and clear the attempt only after confirmed success. Add failure-injection tests where the server-side write commits but the client observes an error, then prove retry does not duplicate or overwrite user data.

### AUD-047 — Node and Page custom-field types are not implemented consistently across views

**Severity:** P2 product completeness and experience consistency  
**Status:** Confirmed implementation mismatch — Phase 7 field contract and renderer consolidation required

`src/data/nodeValidation.js:8-20` accepts `duration` and `file` field types, and `src/components/NodeFieldBuilder.jsx` exposes both in the field builder. The two active value-rendering paths diverge: `NodeDetail.jsx` displays a “File storage will be connected in a later step” placeholder and falls back to text for duration; `UserPage.jsx` falls back to text for both file and duration. `NodeFieldValueEditor.jsx` is an unused third renderer candidate (AUD-077) and also falls back to text without duration normalization. No actual file-storage workflow exists. A field's behavior therefore changes depending on whether it is viewed through a Node or Page, and a configured File field is not a functional capability. The unused third renderer should be removed or archived rather than treated as an active user surface.

**Required correction:** define one supported field-type contract and shared renderer/normalizer for Page and Node views. Either implement and test file storage end-to-end or remove/disable File as a selectable type until storage exists. Implement duration input/normalization consistently, and add per-type tests across every supported surface. Do not silently persist a text string where the schema promises a typed duration or file value.

### AUD-048 — Sidebar does not preserve active Page context for Tool Views or reveal nested search results

**Severity:** P2 navigation experience  
**Status:** Confirmed route/rendering mismatch — Phase 4 navigation correction required

`src/pages/UserPage.jsx:34` builds embedded capability routes as `/page/:pageId/:viewKey`, but `src/components/Sidebar.jsx:20` marks a Page active only when `location.pathname === /page/:pageId`. Opening a Tool View therefore removes the active state from its owning Page. The same tree builds `matchedIds` with matching Pages and their ancestors, but `PageTree` still renders descendants only when the parent's saved `isExpanded` state is true (line 35); searching for a nested Page under a collapsed ancestor can report a match while hiding the actual result. Active-child highlighting also checks only direct children.

**Required correction:** derive the owning Page from route parameters/path and keep it active for all embedded Tool Views; expand matching ancestors while a search is active (and ensure active descendants remain discoverable). Verify consistent vertical spacing between fixed navigation links and Page entries. PR #91 removes the extra `pt-1` gap above the Page tree, but that change is still unmerged and needs visual acceptance at desktop and mobile widths. Add browser tests for nested Tool View routes, deep descendants, search beneath collapsed parents and navigation spacing.


## 30. Audit batch — 2026-12-09: authentication identity transitions and account isolation

### AUD-049 — A direct Firebase UID change can retain the previous account's UI state and write its settings into the new account

**Severity:** P1 account isolation / data integrity  
**Status:** Confirmed cross-surface code-path risk — Phase 5 authentication acceptance required

In `src/lib/auth.jsx:31-48`, the `onAuthStateChanged` callback handles a non-null user by awaiting `u.getIdToken()` before calling `setUser(u)`, but it does not first clear the previously authenticated user when the UID changes. During that interval the app can continue rendering the previous account's protected route. After the new UID is published, several surfaces retain account-scoped state instead of resetting it: `Dashboard.jsx` retains activity/legacy data arrays; `ToolLauncher.jsx` retains `globalSettings` and its `editedTools` ref; `PreferenceRuntime.jsx` retains the previous preference object/document settings; `StandaloneTool.jsx` retains global tool config; `NodeDetail.jsx` retains Nodes/capabilities until new snapshots arrive; and `UserPage.jsx` clears the selected Page but retains related Nodes, Pages, activity, capability definitions and tool settings. The same stale-state window is present in `Calendar.jsx` (Pages, Nodes, events and Activity), `Study.jsx` (Nodes and progress values), `Pomodoro.jsx` (Nodes and sessions), `Exercise.jsx` (exercise/weight history), `Habits.jsx` (habit definitions/logs) and `Timetables.jsx` (timetables/completions): their UID-dependent effects replace subscriptions but do not first clear the previous account's arrays/maps. The Settings and Pages surfaces explicitly reset state, while other surfaces do not. In ToolLauncher, an edited tool key is skipped when the new user's settings arrive; saving can therefore write the previous user's local defaults into the new user's account.

**Required correction:** treat every authenticated UID change as a hard session boundary. Clear the published user state before validating the new user's token so `Gate` unmounts protected routes and shows its loading state; only publish the new user after token validation. Ensure the authenticated subtree (including PreferenceRuntime) remounts for the new UID. Add an authenticated browser test that switches directly from account A to B without an intermediate null user, delays B's token resolution, and proves A's data/preferences/tool defaults are never rendered or written into B's account. Also verify same-UID refresh and transient token-network failure behavior remain correct.


## 31. Audit batch — 2026-12-09: Dashboard data-scope correctness

### AUD-050 — Dashboard applies a 90-day activity window to long-lived Tasks and habit streak calculations

**Severity:** P2 product/data accuracy  
**Status:** Confirmed query-scope mismatch — Phase 9 Dashboard integration required

`src/pages/Dashboard.jsx:67` subscribes to capability Activity with both `limit: 2000` and a `sinceDate` 90 days in the past. That single bounded result is then reused for fundamentally different purposes: recent activity, the full open/completed Task counts (`taskItems` at lines 138-140), and habit streak calculations (`activityHabitCheckins`/ `calculateHabitStreak`). A Task created more than 90 days ago remains valid and may still be open, but it is excluded from `openTasks` and the Dashboard's task totals. This is particularly clear for migrated legacy Tasks: `src/data/legacyMigration.js:92-103` preserves `row.date || null`, so a source Task without a date is excluded by the date-filtered Activity query; Dashboard has no corresponding legacy `tasks` subscription/fallback. The Task tool can still load the record, so Dashboard and Tool views disagree. The same 90-day window truncates a daily or weekly habit streak longer than the query window, causing the Dashboard to under-report the true streak. The 2,000-record cap can truncate results further.

**Required correction:** separate bounded recent-history data from long-lived active records. Load all active/open Tasks (with pagination or an appropriate status query) independently of creation date; ensure migrated Tasks with missing legacy dates remain visible. Calculate streaks from complete required check-in history or a verified aggregate that preserves the true streak. Keep the 90-day/2,000-record window only for widgets whose semantics are explicitly recent-history. Add tests for a 91-day-old open Task, a migrated Task with no date, and a habit streak longer than 90 days.


## 32. Audit batch — 2026-12-09: language support claims and default timezone policy

### AUD-051 — Language selector hides the documented partial-translation status

**Severity:** P2 product honesty and experience  
**Status:** Confirmed UI/documentation mismatch — first-release policy accepted under D-021; Phase 4/10 implementation and verification required

`src/lib/i18n.js:1-13` defines only ten shared translation keys per language and deliberately labels Urdu, Hindi, Arabic, Telugu and Bengali as partial translations in `LANGUAGE_OPTIONS`; `t()` falls back to English for untranslated keys. `design.md:151,217` explicitly requires the selector and explanatory copy to identify that most feature copy remains English. However, `src/components/SystemPreferences.jsx:37-40` hardcodes the six language options without the partial-translation qualifiers and provides no limitation note. Users can therefore reasonably interpret the listed choices as fully translated application languages.

**Accepted decision (D-021):** English is the only fully supported first-release language. Keep other selectable languages visibly marked partial and explain English fallback. Phase 4/10 must expose those qualifiers and verify string coverage/RTL before claiming full support.

### AUD-052 — Default timezone policy conflicts between product blueprint and implementation

**Severity:** P2 product configuration contract  
**Status:** Verified — D-020 policy and Phase 1 preference normalization contract are accepted; downstream preference readiness remains Phase 4.

`docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md:252` and project memory describe Asia/Kolkata as the default timezone, while the same blueprint later says FocusOS must not assume a particular timezone. The implementation in `src/lib/preferences.js:10,19` sets the initial default to the browser/device-resolved timezone and falls back to Asia/Kolkata only when timezone detection is unavailable. The PRD and architecture require configured-timezone correctness but do not settle this first-run default. Existing users with a saved timezone are unaffected; the discrepancy concerns new accounts and accounts with no saved preference.

**Accepted decision (D-020):** use the device-detected IANA timezone for new accounts, falling back to Asia/Kolkata only if detection is unavailable. Never overwrite existing saved timezone values. Phase 1/4 must align preference initialization and date-sensitive consumers.


## 33. Audit batch — 2026-12-09: accessibility presentation and preference editing behavior

### AUD-053 — High-contrast and density preferences affect only a subset of the interface

**Severity:** P2 accessibility and experience completeness  
**Status:** Phase 3 shared design-system correction and automated token contrast regression verified in exact-head CI #51079631267. Phase 10 retains route-level visual/accessibility verification.

`SystemPreferences.jsx:69-70` presents Density and High contrast as system-wide accessibility/presentation preferences. `preferences.js` applies the corresponding root attributes/classes, but `src/index.css:120-126` only changes card padding for density and only changes card/input border colours for high contrast. It does not define a high-contrast surface/text/link/focus palette or apply density consistently to navigation, lists, tables and other interactive surfaces. The current controls therefore promise broader system-wide behavior than the CSS implements.

**Phase 3 correction:** documented the preference scope in `docs/UI_DESIGN_SYSTEM.md`; replaced the border-only override with a semantic high-contrast palette; mapped Tailwind semantic colours through CSS variables; applied density tokens to shared cards, navigation rows, form controls, tables and primitives; preserved text scaling, large-target and reduced-motion preferences. `tests/uiTokens.test.js` checks default and high-contrast semantic text/status token ratios against all four semantic dark surfaces and verifies density, scaling, focus, reduced-motion and forced-colours contracts. Phase 10 still owns route-by-route visual contrast, keyboard and screen-reader verification.

### AUD-054 — System Preferences normalizes every keystroke and can overwrite unsaved drafts

**Severity:** P2 configuration UX and data integrity  
**Status:** Confirmed code-path defect — Phase 4 preference form correction required

`src/components/SystemPreferences.jsx:14` replaces the entire local preferences state whenever the config subscription emits, even if the user has unsaved edits. Its `update()` and `updateNested()` handlers at lines 18-19 call `normalizePreferences()` on every input change. That normalizer immediately replaces invalid/incomplete timezone and locale values with defaults and replaces empty greeting/time-message text with defaults. Consequently, manually typing a multi-character IANA timezone or locale can reset the field on an intermediate keystroke; clearing and retyping greeting text can also be interrupted. A concurrent config snapshot can discard a dirty local draft without warning.

**Required correction:** maintain raw editable draft values separately from normalized persisted preferences. Validate locale/timezone and required text on blur or save, show field-specific errors, and only normalize after successful validation. Track dirty fields so remote config snapshots do not silently overwrite unsaved edits; add browser tests for manual typing, invalid values, and concurrent config updates.


## 34. Audit batch — 2026-12-09: Node mutation and activity-history consistency

### AUD-055 — Node mutations and their activity-log writes are separate, non-atomic operations

**Severity:** P2 data integrity and user feedback  
**Status:** Confirmed partial-commit behavior — Phase 7 Node lifecycle acceptance required

`src/data/nodes.js` performs the primary Node mutation and then writes a separate activity document. `updateNode()` calls `updateDoc()` before `logNodeActivity()`; `archiveNode()` and `restoreNode()` follow the same pattern. `reparentNode()` commits the parent/path changes (potentially across multiple 400-write chunks) before appending its activity event. If the activity write fails after the primary mutation commits, the function rejects and the UI can report that the operation failed even though the Node has changed. A retry can append a duplicate event for ordinary updates, while a reparent retry can observe that the parent is already changed and omit the missing activity event. The stable-ID `addNode(nodeId)` path already demonstrates a transaction for creation plus its initial activity record, but update/archive/restore/reparent do not have equivalent operation semantics.

**Required correction:** define whether Node activity history is mandatory or best-effort. For single-document mutations, use stable operation IDs and transactionally commit the mutation plus activity event where feasible. For multi-chunk reparenting, persist a resumable operation marker and idempotent activity ID, or report the committed mutation separately from a failed audit-log append. Add injected-failure tests proving no false failure, duplicate event or permanently missing event after retry.


## 35. Audit batch — 2026-12-09: backup restore document-size preflight

### AUD-056 — Restore checks transaction size but not Firestore's per-document size limit

**Severity:** P2 backup/recovery reliability  
**Status:** Confirmed validation gap — Phase 6 persistence acceptance required

`src/data/restore.js:128-145` uses `MAX_TRANSACTION_BYTES = 6 MiB` to split restore work and rejects a record only when its serialized size exceeds that transaction threshold. It does not enforce Firestore's 1 MiB per-document size limit. A malformed or manually edited backup record between 1 MiB and 6 MiB therefore passes `chunkRecords()` and fails only when Firestore processes the transaction. `restoreFocusOSData()` commits earlier chunks sequentially before reaching that record, so the restore can be left partially applied; retry skips already-created documents but fails on the same oversized record again. The backup inspection step also does not report the offending record before writes begin.

**Required correction:** preflight every serialized document against the Firestore per-document limit (with an allowance for Firestore encoding overhead) before committing any restore chunk. Report the exact collection/document path and size. Add a test with an oversized record positioned after otherwise valid records and assert that inspection/restore rejects it before any write occurs.


## 36. Audit batch — 2026-12-12: production smoke-test signal coverage

### AUD-057 — Production smoke test captures request diagnostics but does not evaluate them

**Severity:** P2 verification reliability  
**Status:** Confirmed test-coverage gap — Phase 11 release-smoke correction required

`tests/production-smoke.spec.js:4-18` collects browser console errors, failed requests and HTTP responses with status 400 or higher. The test includes those arrays in failure diagnostics only when the app fails to mount or displays its startup-error screen. On the normal success path, the only browser-runtime assertion is that `pageErrors` is empty; `consoleErrors`, `failedRequests` and `badResponses` are never asserted, surfaced or attached to the test result. A production page can therefore pass the smoke test while a Firestore/API request or an application asset returns an error, provided the sign-in/navigation UI still mounts.

**Required correction:** define an explicit allowlist for expected non-critical failures (for example, blocked telemetry) and fail or report on application-critical failed requests, HTTP errors and console errors. Include the captured diagnostics in successful-run artifacts as well as failure messages. Add a deterministic test proving a critical request failure makes the smoke test fail while an allowlisted telemetry failure does not. Keep the test read-only and unauthenticated; do not add production data writes.


## 37. Audit batch — 2026-12-12: environment-file protection

### AUD-058 — Git ignore rules do not cover all Vite mode-specific environment files

**Severity:** P2 security hygiene  
**Status:** Verified — .env* ignore policy is active and the tracked-file inventory contains only the allowed .env.example template.

The repository `.gitignore` excludes `.env` and `.env.local`, and the generic `*.local` rule excludes files such as `.env.production.local`. It does not exclude Vite mode files such as `.env.production`, `.env.development` or other `.env.*` files without a `.local` suffix. These are valid Vite environment-file names and can be staged accidentally. README.md says never to commit secrets, but the ignore policy does not enforce that guidance for all standard Vite environment files. The audited tree currently contains only the intended `.env.example`; no leaked environment file was found.

**Required correction:** ignore `.env*` by default and explicitly allow `.env.example` (and any other intentionally safe template). Verify the tracked-file inventory contains no real environment files. Document that all `VITE_*` values are embedded in the browser bundle and must contain public client configuration only, never server credentials.


## 38. Audit batch — 2026-12-12: custom capability write validation

### AUD-059 — Updating a user-created capability can persist an empty name

**Severity:** P2 data-contract integrity  
**Status:** Confirmed data-layer validation gap — Phase 7 correction required

`src/data/userCapabilities.js:25-34` validates that a new capability has a non-empty name, but `updateUserCapability()` only applies `String(data.name).trim()` and writes the result. Passing an empty or whitespace-only name therefore persists a capability definition with no usable label. This is inconsistent with the create contract and can leave capability selectors and Page configuration displaying an unnamed option.

**Required correction:** apply the same non-empty string validation to updates before any Firestore write; reject invalid input without changing `updatedAt` or any other field. Add data-layer tests for empty, whitespace-only, null and valid renamed values, including a no-write assertion on rejection.


## 39. Audit batch — 2026-12-12: production Firebase configuration preflight

### AUD-060 — Deployment preflight validates .env rather than Vite's effective production environment

**Severity:** P1 release safety  
**Status:** Confirmed configuration mismatch — Phase 11 correction required

`package.json` runs `scripts/check-production-firebase-config.mjs` before `vite build` in `deploy:hosting`. The checker reads process environment variables and parses only the root `.env` file. Vite's production build also loads mode-specific `.env.production` and `.env.production.local` files, with mode-specific values taking precedence over generic `.env` values. The preflight can therefore validate a correct project ID/API key from `.env` while Vite embeds different production-mode values, or reject a valid production-only configuration because it never reads that file. This means the deployment guard does not necessarily validate the configuration that is actually built.

**Required correction:** validate the effective production configuration using Vite's own environment-loading rules (or a shared parser that exactly reproduces them), then pass the same resolved values to the build. Add tests for precedence and conflicting project IDs/API keys across process environment, `.env`, `.env.production` and `.env.production.local`. Keep deployment blocked unless the effective configuration targets `focusos-7cd08`, emulators are disabled and E2E test flags are off. Pin the Firebase CLI deployment target explicitly to `focusos-7cd08` (AUD-079). No deployment was attempted.


## 40. Audit batch — 2026-12-12: backup export consistency

### AUD-061 — Backup export reads collections and Node history across independent snapshots

**Severity:** P2 recoverability  
**Status:** Confirmed consistency limitation — Phase 6 correction/contract required

`src/data/export.js:createFocusOSBackup()` reads every top-level collection and singleton document through separate `getDocs()`/`getDoc()` calls, then separately reads each Node's `values` and `activity` subcollections. These reads run concurrently but are not part of one consistent Firestore snapshot. If the user creates, edits, moves or deletes records while export is running, the downloaded backup can combine states from different points in time—for example, a Node definition from one read with missing or newer history/values from another. The Settings export flow does not pause writes or disclose that the export is only best-effort.

**Required correction:** define a recoverable export consistency contract. Prefer a consistent read strategy where Firestore limits permit; otherwise introduce a bounded export protocol that detects concurrent changes (for example, read version/update markers before and after collection enumeration and retry or warn when the snapshot changed). Add failure-injection/concurrency tests covering Node plus subcollections and cross-record associations. Do not claim point-in-time backup consistency until verified.


## 41. Audit batch — 2026-12-12: long-term Habit streak calculation

### AUD-062 — Habit streak calculation silently caps history at 520 periods

**Severity:** P2 product correctness  
**Status:** Confirmed calculation limit — Phase 8 correction required

`src/data/habitRules.js:111-123` stops `calculateHabitStreak()` after 520 completed periods. Page and standalone Habit runtimes load the full Activity history for the selected record scope (`limit: 0`), so this cap is not imposed by Firestore pagination; it is a hard calculation limit. A daily Habit streak longer than 520 days (about 17 months) is therefore reported as 520 even when older consecutive check-ins exist. Weekly/monthly streaks have much longer effective caps, but are subject to the same unexplained truncation.

**Required correction:** remove the arbitrary cap or replace it with a documented, evidence-based computation strategy that preserves exact streak counts. Add tests for daily streaks beyond 520 periods and weekly/monthly boundaries. Ensure the Dashboard and Page Habit views use the same authoritative calculation.


## 42. Audit batch — 2026-12-12: Habit creation retry safety

### AUD-063 — Habit creation allocates a new ID on every retry

**Severity:** P2 data integrity  
**Status:** Confirmed retry gap — Phase 8 correction required

`src/components/PageCapabilityRuntime.jsx:564-565` creates a fresh `createCapabilityActivityId(user.uid)` inside every `Habits.add()` invocation, then calls `setCapabilityActivity()`. Unlike the Task, Workout and Measurement creation paths, it does not retain an attempt ID in a ref. If Firestore commits the Habit but the client receives an ambiguous network error, the form remains available and the next click generates a different document ID, creating a duplicate Habit.

**Required correction:** retain one stable attempt ID for the pending Habit creation and use a create-if-missing transaction (or an equivalent idempotent write). Clear the ID only after confirmed success or an explicit user cancellation. Add a failure-injection test where the first write commits but the client sees an error, then verify retry leaves exactly one Habit.


## 43. Audit batch — 2026-12-12: Firestore Timestamp backup round-trip

### AUD-064 — Backup export serializes Firestore Timestamps as JSON objects but restore does not rehydrate them

**Severity:** P1 data integrity and recoverability  
**Status:** Confirmed serialization mismatch — Phase 6 correction required

`src/data/export.js` places raw Firestore document data into the backup payload and downloads it with `JSON.stringify()`. Firestore `Timestamp` values serialize through their JSON representation (a tagged object containing seconds and nanoseconds). `src/data/restore.js:restoreFocusOSData()` writes the parsed record data directly with `transaction.set()`; it does not revive tagged Timestamp objects into Firestore `Timestamp` instances. A backup restore can therefore turn timestamp fields such as `createdAt`, `updatedAt`, `trashedAt` and other persisted timestamps into ordinary nested maps. Code that expects Timestamp methods or Firestore timestamp ordering/queries may then fail or behave differently after restore.

**Required correction:** define a versioned, lossless serialization contract for Firestore-specific values. Rehydrate tagged Timestamp values to SDK Timestamp instances before any restore write, and explicitly handle or reject other non-JSON Firestore value types. Add export → JSON stringify/parse → inspect → restore round-trip tests that verify restored timestamp types and lifecycle/query behavior. Do not treat a backup as recoverable until this passes.


## 44. Audit batch — 2026-12-12: Timetable activation scale limit

### AUD-065 — Activating a Timetable writes every Timetable in one Firestore batch

**Severity:** P2 scalability and availability  
**Status:** Confirmed Firestore operation-limit gap — Phase 6 correction required

`src/lib/data.js:setActiveTimetable()` reads the entire `timetables` collection and issues one `writeBatch` update for every document so exactly one record has `active: true`. Firestore batches are limited to 500 writes. Since the application does not cap the number of Timetables, a user with 500 or more records cannot activate any Timetable; the atomic batch fails. The full-collection read and rewrite also creates increasing read/write cost for a simple active-selection operation.

**Required correction:** replace the fan-out flag update with a bounded single-source-of-truth active Timetable reference (for example, an active ID in the user config) or another design that preserves the single-active invariant without rewriting every record. Define backward compatibility for existing `active` flags and add emulator tests at and above the 500-document boundary, including concurrent activation.


## 45. Audit batch — 2026-12-12: Timetable completion query scope

### AUD-066 — Dashboard and Timetables subscribe to the entire completion history to read today's record

**Severity:** P2 scalability and read-cost  
**Status:** Confirmed unbounded read — Phase 6 correction required

`src/lib/data.js:346-350` subscribes to the entire `timetableCompletions` collection with no date filter or limit. Both `Dashboard.jsx` and `Timetables.jsx` use the subscription only to read `completions[today]`; neither screen needs the full historical collection for its current UI. Since the collection stores one document per date, the listener grows by roughly one document per active day and re-reads the entire history for both screens.

**Required correction:** subscribe to the current date document directly for current-day completion state. If historical completion views are introduced, use bounded date-range queries and pagination. Add tests proving the current-day UI does not read unrelated historical documents and that changing the configured date/timezone selects the correct date key.


## 46. Audit batch — 2026-12-12: custom capability field runtime

### AUD-067 — Custom Capability runtime ignores declared field types and required flags

**Severity:** P2 product correctness and experience consistency  
**Status:** Confirmed schema/runtime mismatch — Phase 7 correction required

`Settings.jsx` creates user-defined capabilities with field definitions that include type, required, options and unit metadata. The shared `CustomCapability` runtime in `PageCapabilityRuntime.jsx:1317-1359` renders every declared field as a plain text input and does not validate required fields before saving. A capability configured with a Number, Date, Select, Checkbox or other supported field type is therefore not rendered according to its definition; a required field can remain empty as long as some other field has a value. This undermines the user's ability to define reusable, structured capabilities.

**Required correction:** use one shared field schema and renderer for custom capability definitions and record entry. Enforce required-field validation and type-specific normalization before writes. Add browser/data tests for every supported type, select options, required/optional behavior and invalid-value rejection.


## 47. Audit batch — 2026-12-12: Page-to-Page state isolation

### AUD-068 — WITHDRAWN: suspected Page-to-Page state leakage is prevented by route remounting

**Status:** Withdrawn after checking the full render tree — false positive; no implementation required.

The initial concern was based on `UserPage.jsx` resetting Page state in a passive effect after `pageId` changes. A subsequent inspection of `src/components/Layout.jsx` found that the entire route content is wrapped in `<div key={location.pathname}>`. React therefore unmounts and remounts the route subtree whenever `/page/:pageId` changes. The old `UserPage` instance and its Page-scoped state are discarded before the next route renders, so the suspected cross-Page values/history/Undo leakage does not occur through this navigation path. Keep this withdrawn entry for audit traceability; do not implement the proposed AUD-068 fix.


## 48. Audit batch — 2026-12-12: Tool Launcher initial-load save guard

### AUD-069 — Tool Launcher allows saving defaults before persisted settings have loaded

**Severity:** P2 data integrity and UX  
**Status:** Confirmed UI state gap — Phase 4 correction required

`src/pages/ToolLauncher.jsx` initializes `globalSettings` as an empty object and subscribes to persisted settings asynchronously. The UI displays registry defaults while the subscription is pending or has failed, but the Save defaults buttons remain enabled. `saveDefaults()` passes `globalSettings[toolKey] || {}` to `updateToolGlobalConfig()`, which normalizes and writes those defaults. If a user clicks Save before the initial snapshot arrives, existing saved values can be overwritten by defaults; the same risk exists after a settings-read error.

**Required correction:** track initial settings readiness per authenticated UID. Disable Save until the first successful snapshot has loaded, and keep it disabled when the read has failed until retry succeeds. Distinguish “no saved settings” from “settings not loaded.” Add a delayed-snapshot browser test proving an early click cannot overwrite existing persisted defaults.


## 49. Audit batch — 2026-12-12: Tool runtime preference hydration

### AUD-070 — Tool runtime mounts with fallback defaults before saved Tool settings hydrate

**Severity:** P2 experience and session reliability  
**Status:** Confirmed initialization race — Phase 4 correction required

`StandaloneTool.jsx` initializes `globalToolConfig` as `{}` and mounts `PageCapabilityRuntime` immediately, before `subscribeToolSettings()` emits the user's saved defaults. The Page runtime resolves fallback registry values during that interval. In particular, the Focus component's effect resets its phase, remaining time and running state whenever `focusMinutes` or `breakMinutes` changes. If a user starts a Focus timer before the settings snapshot arrives, the later snapshot can silently reset/cancel that active session to the saved configuration. The same readiness gap exists for Page runtimes that mount before the global Tool settings snapshot is available.

**Required correction:** expose explicit Tool-settings readiness and either defer runtime mounting until the first successful snapshot or preserve in-progress runtime state when configuration hydrates. A read failure may use clearly identified defaults, but a later retry must not silently discard active work. Add delayed-snapshot browser tests for Focus and any other stateful Tool.


## 50. Audit batch — 2026-12-12: Dashboard capability binding completeness

### AUD-071 — Page and Node Dashboard bindings render placeholders instead of capability data

**Severity:** P2 product completeness  
**Status:** Confirmed feature-contract mismatch — Phase 7 correction required

`DashboardBuilder.jsx` describes Page bindings as live capabilities and allows users to add both Page and Node capability widgets. However, `Dashboard.jsx` renders a Page-capability widget as only the Page name, capability key and an “Open Page” link. Node-capability widgets similarly show the Node name, capability key and total capability count, not the selected capability's actual data or activity. The stored `view` value is not used to select a capability-specific renderer. In addition, `DashboardBuilder.jsx` filters `custom:` keys out of its Page capability selector, so user-created capabilities cannot be selected for Page Dashboard binding even though they are supported Page capabilities. Users can therefore configure only a subset of the advertised binding surface, and configured built-in widgets still display navigation/metadata placeholders rather than live data.

**Required correction:** define supported summary views per capability and implement real data bindings for them, or relabel these as navigation shortcuts and disable “live capability” language until supported. Add acceptance tests proving each advertised widget displays the selected Page/Node capability's current data and respects record scope.


## 51. Audit batch — 2026-12-12: Dashboard legacy query bounds

### AUD-072 — Dashboard subscribes to several unbounded legacy collections for current-day/active records

**Severity:** P2 scalability and read-cost  
**Status:** Confirmed unbounded query scope — Phase 6 correction required

The Dashboard subscribes to the complete `deadlines`, `reminders`, `timetables`, `pomodoroSessions` and `exerciseLogs` collections through `subscribeCollection()`, and to all date-keyed `habitLogs` through `subscribeHabitLogs()`. Its current widgets primarily need upcoming deadlines/reminders, the active Timetable, today's Pomodoro sessions and today's Exercise logs; Habit streaks need a separately defined history/aggregation strategy. These listeners have no server-side query bounds, so read volume and listener update payloads grow with the user's entire legacy history. The same Dashboard also has a bounded 90-day Activity query, but that does not constrain these legacy collections.

**Required correction:** replace full-collection subscriptions with purpose-specific query contracts: active Timetable only, date-bounded Pomodoro/Exercise/Deadline reads, recurrence-aware Reminder reads, and a documented bounded/aggregated Habit-history strategy. Preserve any historical views through pagination. Add emulator tests that seed old records and verify current Dashboard widgets do not read unrelated history.


## 52. Audit batch — 2026-12-12: shared preference subscription lifecycle

### AUD-073 — PreferenceRuntime and Sidebar create separate config listeners on every route mount

**Severity:** P2 performance and experience consistency  
**Status:** Confirmed duplicated subscription contract — Phase 4 correction required

`PreferenceRuntime.jsx` exports `usePreferences()` as a hook that creates its own `subscribeConfig()` listener for each consumer, while the default `PreferenceRuntime` component creates a second listener to apply the same preferences to the document. `Layout.jsx` mounts both the Sidebar (which calls `usePreferences()`) and PreferenceRuntime, and the authenticated `Gate` is declared separately on each route. Navigating between routes therefore tears down and recreates these config listeners, causing repeated initial reads and independent asynchronous preference hydration. Other screens such as Dashboard also maintain their own config reads/listeners. This can briefly revert language/timezone/document settings to defaults and creates avoidable Firestore listener/read overhead.

**Required correction:** establish one authenticated preference store/provider with explicit readiness and error state, keep it mounted across route changes, and have Sidebar, date-dependent screens and document-level preference application consume the same snapshot. Remove duplicate `getConfig`/subscription reads where possible. Add route-navigation tests that assert one active config listener and no default-preference flash.


## 53. Audit batch — 2026-12-12: mobile navigation accessibility

### AUD-074 — Closed mobile Sidebar remains keyboard-focusable and the open drawer has no focus management

**Severity:** P2 accessibility  
**Status:** Confirmed keyboard/screen-reader gap — Phase 4 correction required

`src/components/Sidebar.jsx` hides the mobile Sidebar visually with a translate transform when `mobileOpen` is false, but leaves the `aside` and its links/buttons in the accessibility tree and tab order. When opened, focus is not moved into the drawer, trapped within it, or restored to the trigger on close; Escape does not close the drawer. The backdrop is also a generic clickable `div` rather than an accessible dismiss control. Keyboard and screen-reader users can therefore focus invisible navigation when closed and lose predictable focus when the drawer opens.

**Required correction:** make the closed drawer inert/hidden from assistive technology and keyboard focus; when opened, expose it as a labelled modal navigation region, move focus inside, support Escape and backdrop dismissal, trap focus while open, and restore focus to the opener. Add keyboard and screen-reader-oriented browser tests at mobile breakpoints.


## 54. Audit batch — 2026-12-12: Dashboard chart accessibility

### AUD-075 — Dashboard chart widgets expose visual shapes without accessible data descriptions

**Severity:** P2 accessibility  
**Status:** Confirmed accessible-output gap — Phase 10 correction required

The Dashboard's custom `lineChart` and `areaChart` widgets render SVG polylines/polygons without accessible names, titles or an equivalent data summary. The `barChart` and `heatmap` widgets communicate values primarily through bar height/opacity; the rendered text contains day labels but not the underlying numeric values or an accessible series description. Users relying on screen readers cannot retrieve the same chart information available visually.

**Required correction:** provide each chart with a meaningful accessible name and a textual data summary or table containing the underlying labels and values. Ensure decorative SVG paths are hidden from assistive technology when a complete text alternative is present. Add accessibility tests for all chart widget types.


## 55. Audit batch — 2026-12-12: Sidebar storage failure handling

### AUD-076 — Sidebar localStorage access is not consistently guarded

**Severity:** P3 resilience  
**Status:** Confirmed browser-storage edge case — Phase 4 correction required

`src/components/Sidebar.jsx` reads `localStorage.getItem(LS_KEY)` directly in a state initializer, while the expanded-state initializer catches read failures. Both `localStorage.setItem()` effects are also unguarded. In browsers or embedded contexts where storage access is disabled or throws a `SecurityError`/quota exception, the initial read can crash Sidebar rendering and writes can emit uncaught effect errors.

**Required correction:** centralize storage access behind safe read/write helpers that catch access and serialization failures, fall back to in-memory defaults, and do not prevent navigation from rendering. Add tests with getItem/setItem throwing.


## 56. Audit batch — 2026-12-12: unreachable legacy modules and duplicate implementations

### AUD-077 — Unreachable legacy pages/helpers remain alongside the active Page/Tool architecture

**Severity:** P3 maintainability and product coherence  
**Status:** Confirmed dead-code candidates — Phase 4/6 disposition required

The active route table in src/App.jsx does not import or render Academics.jsx, ComingSoon.jsx or Tasks.jsx; /tasks redirects to /tools/tasks. The old Tasks page still defines fixed categories such as Academics, UPSC, Skills/Career, Health and Finance and writes to the legacy tasks collection. Academics.jsx writes to the legacy subjects model. src/lib/study.js defines a separate fixed Study content-type enum but the active Study.jsx uses the Node tree and does not import it. NodeFieldValueEditor.jsx is a separate field renderer that is not used by the active NodeDetail/UserPage flows, which have their own renderers. ComingSoon.jsx also has no active route/import.

These files preserve obsolete concepts and duplicate implementations in the source tree, making it harder to identify the authoritative product contract and increasing the risk that future work is applied to the wrong surface.

**Required correction:** verify the full import/test graph, then remove or explicitly archive unreachable modules and their obsolete data helpers after preserving any required migration/backup compatibility. Update the file-ownership matrix and tests so no active import depends on removed files. Do not delete legacy Firestore collections or user data as part of code cleanup.


## 57. Audit batch — 2026-12-12: Phase 3 browser quality suite in CI

### AUD-078 — Six existing Phase 3 Playwright quality tests are excluded from standard CI

**Severity:** P2 verification coverage  
**Status:** Confirmed CI coverage gap — Phase 10 correction required

The E2E suite contains six `@phase3` tests covering time-format behavior, language/RTL, keyboard focus and reduced motion, accessible names, responsive surfaces and regional preferences. `package.json` exposes a separate `test:e2e:phase3` script, but the standard CI workflow runs only the Phase 2 E2E subset and excludes these quality tests. As a result, changes can pass the normal CI gate without exercising several release-critical Experience requirements.

**Required correction:** include the Phase 3 suite in the required CI/release gate after its known failures are resolved. If runtime cost requires a separate job, make it a required check for the release candidate rather than an optional/manual-only workflow. Keep test tags and exclusions documented and fail CI if a new test is silently excluded.


## 58. Audit batch — 2026-12-12: Firebase Hosting target pinning

### AUD-079 — Hosting deploy command relies on the mutable Firebase CLI default project

**Severity:** P1 production deployment safety  
**Status:** Confirmed deployment-target gap — Phase 11 correction required

`package.json` defines `deploy:hosting` as a preflight, Vite build and `firebase deploy --only hosting`. The command does not pass an explicit `--project` argument. The committed `.firebaserc` currently sets `default` to `focusos-7cd08`, but the Firebase CLI target is still controlled by the active/default project selection and can be changed in a local checkout. The preflight validates the Vite Web SDK project ID; it does not validate or pin the Firebase CLI deployment target. A correct client bundle can therefore be deployed to a different Firebase project if the CLI default is changed.

**Required correction:** make the deploy command explicitly use `firebase deploy --project focusos-7cd08 --only hosting` and have the preflight assert the intended deployment target. Add a test that changes the local/default CLI project and verifies the production deploy command remains pinned to `focusos-7cd08`. Do not deploy during this audit.


## 59. Audit batch — 2026-12-12: required-field whitespace validation

### AUD-080 — Required text fields accept whitespace-only values

**Severity:** P2 data validation  
**Status:** Confirmed validation gap — Phase 6 correction required

`src/data/nodeValidation.js:getMissingRequiredFields()` rejects undefined, null, empty strings and empty arrays, but it does not trim string values before checking emptiness. A required Text/URL or other string-backed field containing only spaces is therefore treated as complete and can be saved on a Page or Node. The same helper is used for custom capability fields.

**Required correction:** treat whitespace-only strings as empty for required string fields while preserving valid numeric zero, boolean false where permitted, and non-empty arrays. Add tests for spaces, tabs, newlines, zero, checkbox false/true, tags and valid values.


## 60. Audit batch — 2026-12-12: typed field value normalization

### AUD-081 — Numeric Page/Node field inputs persist strings instead of numbers

**Severity:** P2 data-contract integrity  
**Status:** Confirmed type mismatch — Phase 6 correction required

The active Page and Node field renderers use `<input type="number">` for Number and Percentage fields but pass `event.target.value` directly into state. `NodeCapabilityDataEditor` does the same, and `setNodeFieldValues()` writes the values object without schema-aware normalization. The Page save path likewise persists the raw input value. Consequently, values declared as Number/Percentage (and Duration where supported) are stored as strings, while Checkbox and Tags values are stored as boolean/arrays. This makes the persisted value type inconsistent with the declared field schema and forces every future calculation/export/validation consumer to coerce values independently.

**Required correction:** normalize typed values centrally at the data boundary using the field schema: finite numbers for Number/Percentage/Duration, booleans for Checkbox, arrays for Tags, and strings for text/date/time/select/URL. Reject invalid numeric input without overwriting the previous saved value. Add Page, Node and custom-capability round-trip tests for every field type.


## 61. Audit batch — 2026-12-12: Page daily-value document growth

### AUD-082 — Daily Page field values accumulate inside one Page document

**Severity:** P2 data integrity and scalability  
**Status:** Confirmed unbounded document growth — Phase 6 correction required

`src/data/pages.js:setPageValues()` writes each day's field values into a date-keyed map on the Page document itself (`values.{dateKey}`). The map is never pruned or paginated, so every daily entry increases the size of the same Page document. Firestore limits a document to 1 MiB; a Page with multiple fields and a long daily history can eventually reach the limit, after which further Page value updates fail. This differs from the Node value model, which stores each date in a separate `nodes/{nodeId}/values/{dateKey}` document.

**Required correction:** move Page daily values to a per-date subcollection or another bounded history model aligned with Node values. Define a backward-compatible migration/read fallback, include the new records in export/restore, and add emulator tests for long histories and migration retry safety. Do not delete existing embedded Page values until migration is verified.


## 62. Audit batch — 2026-12-12: Date-format preference implementation

### AUD-083 — Date Format preference is persisted but not applied by the shared formatter

**Severity:** P2 preference correctness  
**Status:** Confirmed inactive preference — Phase 4 correction required

`DEFAULT_PREFERENCES` defines `dateFormat` and `SystemPreferences.jsx` lets users choose Short, Medium, Long or Full. However, `formatConfiguredDate()` in `src/lib/preferences.js` does not read `preferences.dateFormat`; it only forwards caller-supplied Intl options. The inspected date-rendering call sites either pass their own fixed options or use other hard-coded/local formatters. Changing Date Format therefore does not consistently change displayed dates, despite the setting being presented as a system-wide preference.

**Required correction:** define one mapping from the four preference values to Intl `dateStyle` and use it as the default in the shared date formatter, while allowing explicit per-component overrides only where product requirements justify them. Migrate active date displays to the shared formatter and add tests for all four formats across locale/timezone settings.


## 63. Audit batch — 2026-12-12: monthly/yearly Reminder calendar boundaries

### AUD-084 — Monthly Reminders anchored on days 29–31 skip months without that day

**Severity:** P2 recurrence correctness  
**Status:** Confirmed boundary behavior — Phase 7 correction required

`src/lib/reminders.js:37-40` implements monthly recurrence by requiring the occurrence day-of-month to equal the anchor day exactly. A Reminder anchored on the 29th, 30th or 31st therefore has no occurrence in shorter months (for example, a 31st-anchored Reminder skips February, April, June, September and November). The shared planning helper `nextScheduledDate()` already clamps monthly recurrences to the last valid day of the month, so the two recurrence systems behave inconsistently. Yearly February 29 Reminders also have no occurrence in non-leap years, but the intended fallback is not documented.

**Required correction:** define one recurrence policy for month-end and leap-day anchors and use it consistently in Reminder and Task/Goal scheduling. Prefer clamping to the last valid day for monthly anchors; explicitly decide whether Feb 29 yearly events move to Feb 28 or Mar 1. Add tests for 29th/30th/31st, leap years and timezone boundaries.


## 64. Audit batch — 2026-12-12: Time-format preference coverage

### AUD-085 — Time Format preference is not applied consistently outside the LiveClock

**Severity:** P2 preference correctness  
**Status:** Confirmed inconsistent formatting — Phase 4 correction required

The shared `formatConfiguredTime()` respects the user's 12h/24h preference and is used by LiveClock. However, the active Timetable display uses `formatTime12()` in `src/lib/timetable.js`, which always formats 12-hour time, and the shared `TimePicker.jsx` always presents 12-hour hour/minute/AM-PM controls. Other active time displays also use fixed formatting rather than the preference-aware formatter. A user who selects 24-hour time therefore sees mixed 24h and 12h interfaces.

**Required correction:** use the configured time format consistently for displayed values and make TimePicker respect the preference while preserving the canonical stored `HH:mm` representation. Add tests for 12h/24h display and round-trip editing across midnight/noon.


## 65. Audit batch — 2026-12-12: Primary calendar preference scope

### AUD-086 — Calendar remains Gregorian when Primary Calendar is set to Hijri

**Severity:** P2 preference/product correctness  
**Status:** Confirmed on current main — D-023 selector gating and Calendar verification required in Phase 8; Phase 4 remains parked

Current main source inspection on 2026-12-26 confirms that both `src/components/SystemPreferences.jsx` and `src/pages/ProfileSetup.jsx` allow users to select Hijri as the primary calendar. `Calendar.jsx:59` reads that preference, but `Calendar.jsx:68` always builds month cells through `getMonthGrid(cursor.getFullYear(), cursor.getMonth(), weekStartsOn)`, which is Gregorian. The preference only changes the month label at `Calendar.jsx:194` to `formatHijri(cursor, ...)`; it does not change the grid's month boundaries, day count or cell dates. The user can therefore select “Hijri” as the primary calendar and still receive a Gregorian month grid with a Hijri month label. Dashboard uses the same preference for its primary date display, so the preference behaves differently across core calendar surfaces.

The Phase 3 regional-preferences E2E test only verifies that the primary-calendar selector persists as `hijri`; it does not assert that the grid becomes a Hijri month. It is excluded from standard CI in any case. The current Phase 5 Auth CI does not cover this separate calendar behavior.

**Accepted decision (D-023):** Gregorian remains the first-release primary month grid; secondary Hijri dates may be displayed. Disable new primary-Hijri selection until a true Hijri grid is implemented and verified. Preserve existing saved settings and date keys; add deterministic month-boundary, leap-year, timezone and selected-day tests before enabling the option.

**Verification required:** remove the unsupported primary-Hijri choice from onboarding and global preferences while preserving legacy saved settings safely; verify the Gregorian grid, secondary Hijri dates, Dashboard labels, month boundaries, leap years, timezone and selected-day behavior with unit and authenticated browser tests. Phase 8 owns this correction.
## 66. Audit batch — 2026-12-12: RTL layout behavior

### AUD-087 — RTL document direction does not mirror the primary application layout

**Severity:** P2 localization and experience correctness  
**Status:** Confirmed physical-direction layout gap — Phase 4 correction required

`applyPreferencesToDocument()` sets the document direction to RTL for Arabic and Urdu, but the active shell still uses physical-direction Tailwind classes: Sidebar is positioned with `left-0`, the main content uses `ml-64`, and Page-tree indentation uses left padding. The layout therefore keeps the navigation on the left and retains left-oriented spacing while text flows RTL. The preference changes text direction without mirroring the navigation shell and related controls, so the RTL experience is incomplete.

**Required correction:** use logical CSS properties/utilities for inline start/end and provide explicit RTL behavior for the Sidebar drawer, main-content offset, Page tree indentation, icon/action ordering and modal alignment. Include RTL browser tests for Arabic and Urdu at desktop and mobile breakpoints; make the Phase 3 RTL suite a required release check (AUD-078).


## 66. Audit batch — 2026-12-13: Independent source cross-check of application, lifecycle and persistence

**Implementation baseline:** `work/phase-2-3-mainline-integration` at `e6acb1df01c7a9d723b5040d23787901aede66b3`.  
**Audit activity:** read the complete files and exact line ranges listed below. This is a source-review batch, not a claim that every caller, test or browser workflow has been audited.

### File-level review coverage

| Commit | File(s) and line ranges | Review type | Findings / disposition | Status |
|---|---|---|---|---|
| `e6acb1d` | `src/App.jsx` 1–110; `src/lib/auth.jsx` 1–89; `src/lib/firebase.js` 1–27; `src/components/Layout.jsx` 1–19; `src/components/PreferenceRuntime.jsx` 1–20; `src/components/Sidebar.jsx` 1–150; `src/pages/Login.jsx` 1–132; `src/pages/ProfileSetup.jsx` 1–223 | Full-file review of route gate, auth provider, app shell, preference subscription, navigation and onboarding | Rechecked AUD-009/AUD-028, AUD-010, AUD-020, AUD-032, AUD-040, AUD-048, AUD-049, AUD-073, AUD-074 and AUD-076 | Complete for these files; caller/test acceptance remains open |
| `e6acb1d` | `src/data/pages.js` 1–279; `src/data/nodes.js` 1–336; `src/application/pageLifecycle.js` 1–52; `src/application/nodePathWrites.js` 1–20; `src/data/capabilityActivity.js` 1–172; `src/data/userCapabilities.js` 1–65; `src/data/nodeValidation.js` 1–130; `firestore.rules` 1–12 | Full-file review of Page/Node persistence, hierarchy/lifecycle operations, activity queries, capability definitions, validation and owner-scoped rules | Rechecked AUD-027, AUD-031, AUD-043, AUD-046, AUD-055, AUD-059, AUD-080, AUD-081 and Page-scoped query behavior | Complete for these files; emulator and UI caller review remains open |
| `e6acb1d` | `src/lib/data.js` 1–415; `src/data/export.js` 1–62; `src/data/exportManifest.js` 1–35; `src/data/restore.js` 1–175; `src/data/legacyMigration.js` 1–339 | Full-file review of legacy data gateway, backup inventory/export, additive restore and migration contracts | Rechecked AUD-029, AUD-061 and AUD-064; migration and backup data-family reconciliation remains part of Phase 0/Phase 1 acceptance | Complete for these files; safe-account restore rehearsal remains unverified |
| `e6acb1d` | `src/domain/pageLifecycle.js` 1–55; `src/domain/pageTree.js` 1–30; `src/domain/progress.js` 1–134; `src/domain/activityAttempt.js` 1–13; `src/domain/goalProgress.js` 1–13; `src/application/focusTimer.js` 1–16; `src/domain/taskSchedule.js` 1–13; `src/data/habitRules.js` 1–127; `src/data/planning.js` 1–114 | Full-file review of pure domain and scheduling contracts | Rechecked AUD-011/AUD-039/AUD-046/AUD-062/AUD-063 and recurrence/date-key dependencies | Complete for these files; cross-module acceptance remains open |
| `e6acb1d` | `src/lib/reminders.js` 1–101; `src/lib/dates.js` 1–122; `src/lib/preferences.js` 1–133; `src/lib/timetable.js` 1–120; `src/lib/hijri.js` 1–86 | Full-file review of date, timezone, locale, recurrence, timetable and calendar conversion helpers | Rechecked AUD-030, AUD-052, AUD-083–AUD-087; timezone/locale contract is not yet unified | Complete for these files; Phase 1 contract work remains queued |
| `e6acb1d` | `src/modules/capabilities.js` 1–26; `src/modules/registry.js` 1–66; `src/components/DraggableDashboardGrid.jsx` 1–83; `package.json` 1–36; `.github/workflows/ci.yml` 1–142; `scripts/check-production-firebase-config.mjs` 1–55 | Full-file review of capability/module registries, Dashboard drag/resize primitive, scripts, CI and deployment preflight | Rechecked AUD-010, AUD-013, AUD-057, AUD-078 and AUD-079; no production deployment performed | Complete for these files; release workflow review remains open |

### Source cross-check conclusions

- `Gate` is instantiated on individual protected routes and performs expired-Page cleanup on mount. The route shell and its preference runtime therefore remount during route changes; Sidebar and document preference consumers also create separate config subscriptions. This corroborates AUD-073 and its repeated-read/hydration risk.
- The auth listener validates a changed Firebase user before replacing the context value, without first clearing the previous user. This corroborates AUD-049; account-switch isolation must be tested at the provider and every user-scoped consumer.
- Onboarding writes the profile with `onboardingCompleted: true` before preferences and the optional Page. The route Gate treats profile existence as setup completion. The optional Page uses an auto-ID create, so retry after an ambiguous acknowledgement can create a duplicate. This corroborates AUD-028/AUD-031.
- Page restore selects every trashed descendant in the subtree, including descendants that may have been trashed independently before the parent. This corroborates AUD-043.
- Page subtree deletion detaches references before deleting Page documents in chunks. The current root-first deletion order still makes a failed later chunk difficult to resume from the root; AUD-003's remaining lifecycle review must include the >400-document failure/retry case.
- Node mutations and their activity-log writes are separate commits in the reviewed paths; this corroborates AUD-055's partial-commit and misleading-retry risk.
- Backup export reads collections, singleton documents and Node subcollections as separate reads rather than one consistent snapshot. Restore writes parsed JSON values directly; Firestore Timestamp instances serialized through JSON are not revived into Timestamp values. These corroborate AUD-061/AUD-064.
- Page-scoped Activity subscriptions merge direct and array associations client-side; the optional limit/sinceDate bounds are not applied to those server queries. This corroborates the existing query-volume concern recorded in the audit.
- The Hosting script still relies on the Firebase CLI's selected/default project. The preflight validates the Vite Web SDK project ID but does not pin the CLI deployment target. This corroborates AUD-079. No deployment was run.
- The standard CI workflow still performs a lockfile-mutating dependency-fix preview in the verify job while E2E installs the committed lockfile, and its normal browser step excludes the @phase3 suite. This corroborates AUD-013/AUD-078.

**No new finding was added in this batch.** The reviewed evidence corroborates existing findings. The full Phase 0 audit remains incomplete: Dashboard, Settings/SettingsHub, the large Page runtime, remaining feature modules, all test files/scripts and the full requirements-to-code-to-test matrix still require complete review. No application source, dependencies, Firestore rules, production data or deployment changed. No new tests, lint or build were run in this documentation-only audit batch.


### AUD-088 — Legacy migration counts download entire collections on Settings and Habit runtime mount

**Severity:** P2 scalability and Firestore read-cost  
**Status:** Confirmed unbounded read path — Phase 1/7 correction required

`getLegacyCounts()` in `src/data/legacyMigration.js:321-339` calls `getCollection()` for the complete `pomodoroSessions`, `tasks`, `exerciseLogs`, `weightLogs`, `meta`, `studyPrograms`, `subjects`, `studySubjects`, `studyContents` and `study` collections in parallel, then uses only array lengths (plus the legacy habit list and one migration marker) to produce counts. `SettingsHub.jsx:43-70` invokes this automatically whenever Settings mounts. The Habits capability in `PageCapabilityRuntime.jsx:488-507` also invokes the same full-count operation whenever a Page/standalone Habits runtime mounts, although that surface only consumes the habit count and imported flag. A user with large legacy history therefore downloads every document across multiple collections just to display migration counts; opening Settings or a Page with Habits can repeat the read volume.

**Required correction:** replace full-document reads used only for counts with Firestore aggregation count queries or maintained migration metadata, and fetch only the specific legacy habit-list and migration-marker documents needed by the Habits runtime. Keep full record reads inside an explicit, user-triggered migration operation. Add emulator tests that prove opening Settings or a Habits view does not download unrelated legacy records and that displayed counts remain accurate.

### Audit batch — 2026-12-13 continuation: Dashboard, Settings and capability runtime review

- Full-file review completed for `src/pages/SettingsHub.jsx` (1–233), `src/components/DashboardBuilder.jsx` (1–207), `src/pages/StandaloneTool.jsx` (1–53), `src/pages/ToolLauncher.jsx` (1–112), and `src/data/toolSettings.js` (1–31).
- Full-file review completed for `src/pages/Dashboard.jsx` (1–274) and `src/pages/UserPage.jsx` (1–288); targeted extracts reviewed the Tasks, Focus, Habits, Goals, Workout, Measurement and Custom Capability sections of `src/components/PageCapabilityRuntime.jsx` (1–180, 181–360, 361–540, 541–720, 721–900, 901–1080, 1081–1260 and 1261–1437). Because the large-file output was partially truncated during review, this is not counted as a complete line-by-line audit; a clean pass and caller/test trace remain required.
- Reconfirmed AUD-015/AUD-016, AUD-044, AUD-050, AUD-067, AUD-070, AUD-071, AUD-072, AUD-073 and AUD-088.
- Confirmed the Dashboard binding selector excludes user-created `custom:` capabilities; incorporated this limitation into AUD-071.
- The Page creation feature checklist is present in the audited source (`src/pages/Pages.jsx`); acceptance of the complete create/edit/child-Page flow and visual sidebar spacing remains pending.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run in this audit-only batch.


### AUD-089 — Node snapshot hydration can discard drafts in other open Node editors

**Severity:** P2 data integrity / unsaved-work loss  
**Status:** Confirmed state-reset path — Phase 7 correction required

`NodeDetail.jsx:89-96` runs an effect whenever the subscribed `node` object changes. It unconditionally replaces the identity, capability, capability-config, parent and schema drafts from the latest snapshot. The Identity and Configure schema panels can be open at the same time. Saving one panel updates the same Node document; the resulting snapshot runs this effect and can silently replace the other panel's unsaved draft. The same reset can occur when another tab/session updates the Node. The current E2E test saves Identity and schema sequentially, so it does not cover concurrent open drafts.

**Required correction:** give each editable panel an explicit dirty state and conflict policy. A remote snapshot may update untouched drafts, but must not overwrite a dirty draft without explicit user resolution. Add a browser regression that edits both panels, saves one, and verifies the other draft remains intact; also cover a remote snapshot while a draft is dirty.

### AUD-090 — Native Node fields and custom-capability fields use independent stale copies of the same values document

**Severity:** P1 data integrity / silent value overwrite  
**Status:** Confirmed competing write paths — Phase 7 correction required

`NodeDetail.jsx` loads a dated Node values document into its own `values` state and saves that complete object through `setNodeFieldValues()`. The same page mounts `NodeCapabilityDataEditor.jsx`, which independently calls `getNodeFieldValues()`, keeps a second local `values` object, and also saves the complete object through the same `setNodeFieldValues()` function. Both editors therefore hold separate snapshots of the same `users/{uid}/nodes/{nodeId}/values/{dateKey}` document. If one editor saves and the other subsequently saves its stale copy, fields changed by the first editor can be reverted. Neither component subscribes to the other's writes or submits a field-scoped patch. The current E2E tests validate native fields and custom capability fields separately, not interleaved saves.

**Required correction:** use one shared values state/repository for the entire Node detail surface, or implement atomic field-path updates with conflict-safe merging. Add emulator/browser tests that save native fields, then custom fields, and vice versa, proving neither write reverts the other's values. Include two-tab conflict behavior if the chosen contract supports concurrent editing.

### Audit batch — 2026-12-13 continuation: Node detail editors and test coverage

- Full-file review completed for `src/pages/NodeDetail.jsx` (1–339), `src/components/NodeFieldBuilder.jsx` (1–149), `src/components/NodeCapabilityDataEditor.jsx` (1–129), and `src/data/nodeValues.js` (1–29).
- Targeted review of E2E coverage at `e2e/focusos.spec.mjs:2257-2428` confirmed Node schema and identity save/retry tests are sequential, not simultaneous; the custom capability test does not interleave custom and native field saves. Added AUD-089/AUD-090.
- Reviewed pure domain tests, backup/restore tests, Firestore owner-rule tests, legacy migration tests, Page lifecycle data/emulator tests, Node tree/path tests, shared-record emulator tests, and the production smoke test/workflow.
- Confirmed that the 2,624-line E2E suite contains six `@phase3` tests excluded by the standard CI job; the current exact-head CI evidence remains 50 passed / 1 failed on the Phase 2 run.
- Existing Page lifecycle emulator coverage exercises 403 Activity references and detach-batch retry, but it does not exercise a Page subtree with more than 450 Page documents where the root Page deletion batch succeeds and a later Page-document chunk fails. AUD-003 remains open for this distinct retry case.
- Existing Node detail E2E coverage verifies a native required field and a custom capability separately, but does not cover interleaved writes to their shared dated values document.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this source-review batch.


### AUD-091 — Study tree performs an unbounded per-Node value read and repeats it after every Node snapshot

**Severity:** P2 scalability and Firestore read-cost  
**Status:** Confirmed N+1 read pattern — Phase 7/8 correction required

Study.jsx lines 49–57 filters all active leaf Nodes, then runs getNodeFieldValues(uid, node.id, todayKey()) once per leaf inside an unbounded Promise.all. The effect depends on the complete nodes array, so any Node snapshot update causes every leaf's dated values document to be read again, even when only one Node changed. A large Study hierarchy therefore produces one read per leaf on initial mount and another full set after each Node mutation. One failed read rejects the entire Promise.all; the error is shown, but there is no dedicated retry action for the progress-value read.

**Required correction:** define a bounded/batched progress-read contract or a queryable progress summary; avoid refetching every leaf on unrelated Node changes. Add emulator tests with a large hierarchy and read instrumentation to verify one Node mutation does not trigger a full N+1 reload. Provide a visible retry state for failed progress reads.

### AUD-092 — Calendar downloads all Reminder records and broad Activity history to display a selected month

**Severity:** P2 scalability and Firestore read-cost  
**Status:** Confirmed broad subscription scope — Phase 6/8 correction required

Calendar.jsx lines 32–35 subscribes to the entire reminders collection with no query constraints, and subscribes to Activity from the previous 365 days with limit: 0 and no capability/type filter. The component later filters the Activity client-side to open Task records (Calendar.jsx lines 53–55). Thus the Calendar downloads every Reminder definition (including old one-time events) and every Activity record in that date window across all capabilities just to render recurring events and Task deadlines. The current read error callback also does not clear the shared loadError when a later subscription callback succeeds; recovery requires a manual retry.

**Required correction:** define a recurrence-aware bounded Reminder query contract and a Task-specific Activity query that filters capability/type/status and the required due-date window server-side. Add pagination or history views for older records. Clear per-source errors on successful snapshots and test that a recovered listener clears its error without requiring a full page reload.

### Audit batch — 2026-12-13 continuation: calendar and legacy specialist routes

- Full-file review completed for src/pages/Calendar.jsx (1–244), src/pages/Study.jsx (1–195), src/pages/Habits.jsx (1–120), src/pages/Pomodoro.jsx (1–216), src/pages/Exercise.jsx (1–203) and src/pages/Timetables.jsx (1–444).
- Rechecked AUD-030/AUD-034/AUD-035/AUD-039/AUD-042/AUD-049/AUD-072. Extended AUD-039 to include the legacy Pomodoro interval timer, and AUD-049 to include stale account-scoped state in Calendar, Study and legacy specialist routes.
- Added AUD-091 for Study's per-leaf Node-value reads and AUD-092 for Calendar's unbounded Reminder and broad Activity subscriptions.
- D-018 remains unresolved; the legacy Habits, Pomodoro, Exercise, Study and Timetables routes must not be expanded or retired until their compatibility/redirect policy is approved. Their current implementation defects remain in the audit and are not considered accepted release behavior.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-094 — Pages editor snapshot hydration overwrites unsaved Page configuration drafts

**Severity:** P2 data integrity / unsaved-work loss  
**Status:** Confirmed state-reset path — Phase 4 correction required

Pages.jsx lines 176–186 run an effect whenever the selectedPage object changes and unconditionally replace the entire draft (name, description, icon, color and normalized configuration) from the latest subscription snapshot. The effect does not check the existing isDirty state, even though the component already computes that state and warns before manual Page switches. Firestore collection snapshots can replace the selectedPage object after another Page is edited, a second tab changes the selected Page, or a Page move updates its record. Any unsaved edits in the current editor can therefore disappear without a prompt. Settings.jsx uses a pageDraftDirtyRef guard, but the canonical Pages editor does not.

**Required correction:** preserve dirty drafts when subscription snapshots arrive. Track the last acknowledged server version and distinguish the editor's own successful save from external changes; show a conflict/reload/overwrite decision when the selected Page changed remotely. Add an authenticated browser test that edits a Page draft, triggers a different Page snapshot and then a same-Page remote update, and verifies the draft is not silently discarded.

### Audit batch — 2026-12-13 continuation: Pages editor snapshot lifecycle

- Full-file review completed for src/pages/Pages.jsx (1–595); the Page creation feature checklist is present and its selected capability keys are passed into addPage.
- Confirmed AUD-005's creation-time feature checklist exists in source; browser acceptance for selected/empty choices and reload persistence remains pending.
- Added AUD-094: the Pages editor's selectedPage hydration effect resets its draft on every selected Page object change without respecting the existing isDirty state.
- Confirmed the E2E Page save failure test covers a rejected save with a retained local draft, but does not cover an incoming Firestore snapshot while the draft is dirty.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-095 — TimePicker silently rounds valid timetable minutes and can wrap 60 minutes without carrying the hour

**Severity:** P2 user-data integrity  
**Status:** Phase 3 UI correction and exhaustive regression coverage verified in exact-head CI #51079631267. Phase 8 retains consumer-level Timetable persistence/reload integration verification.

TimePicker.jsx lines 14–18 rounds any minute that is not a multiple of five to the nearest five-minute option. When the rounded result is 60, it applies modulo 60 and returns 00 without incrementing the hour. Timetable validation in lib/timetable.js accepts every valid HH:mm minute value (00–59), so values such as 09:58 are valid and can exist in persisted data. Opening such an entry displays 09:00; changing only the hour or AM/PM then writes the snapped 00 minutes, silently changing the stored time. Other non-five-minute values are also silently changed when the user interacts with the hour/period controls.

**Phase 3 correction:** the control now preserves the exact minute value when the hour or AM/PM changes and includes a non-five-minute persisted value as a selectable option. `src/lib/timePicker.js` owns validated HH:mm conversion and minute-option generation. `tests/timePicker.test.js` round-trips every valid minute of the day (1,440 values) and includes the named edge cases. The regression is included in `npm test`. Phase 8 must still verify the control in the live Timetable workflow and confirm persistence/reload behavior.

### Audit batch — 2026-12-13 continuation: shared UI primitives and build/runtime configuration

- Full-file review completed for src/components/LiveClock.jsx (1–37), src/components/Logo.jsx (1–10), src/components/ProgressRing.jsx (1–50), src/components/StatCard.jsx (1–26), src/components/TimePicker.jsx (1–66), src/components/NodeFieldValueEditor.jsx (1–91), src/data/nodeActivity.js (1–27), src/domain/measurement.js (1–37), src/lib/study.js (1–63), src/modules/dashboard.js (1–154), src/domain/dashboardMetrics.js (1–13), src/lib/i18n.js (1–22), src/main.jsx (1–45), src/index.css (1–127), firebase.json (1–23), .firebaserc (1–7), vite.config.js (1–8), playwright.config.mjs (1–20), playwright.smoke.config.mjs (1–14), tailwind.config.js (1–50), postcss.config.js (1–7), .gitignore (1–33), index.html (1–14) and firestore.indexes.json (1–14).
- Added AUD-095 for TimePicker's valid-minute rounding/data-loss path. The timetable domain validator accepts arbitrary valid minutes, while the UI only offers five-minute increments.
- Reconfirmed AUD-058 (.env.production is not excluded by .gitignore), AUD-079 (Hosting deployment target is not explicitly pinned by the deployment command), AUD-041 (initial/shared bundle remains above the warning threshold), AUD-013 (CI dependency graph mismatch) and AUD-019 (Phase 3 E2E suite excluded from standard CI).
- NodeFieldValueEditor.jsx appears unreferenced by active routes/components in the reviewed source graph; retain as a dead-code candidate only until the full import/caller inventory is verified.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-096 — Active Focus and Time Tracking sessions exist only in component memory until completion

**Severity:** P2 data integrity / session continuity  
**Status:** Confirmed unpersisted active-session state — Phase 7/8 correction required

The Focus component keeps running state, remaining time, phase, associations and its attempt ID only in React state/refs. The Time Tracking Timer similarly keeps startedAt and elapsed state only in component state; the legacy Pomodoro route also keeps its phase and countdown in component state. No active-session document or durable local recovery record is written until the user completes/stops the timer. Navigating to another route, switching to another Page, refreshing, closing the tab or unmounting the component discards the active session and elapsed work without a warning. The current Focus E2E test explicitly treats Reset as a discard action and verifies that no session is saved. That behavior is not counted as a defect if it is the approved contract, but the UI should make the discard consequence clear. The unresolved continuity defect is loss on route unmount/reload without an explicit Reset action.

**Required correction:** define the lifecycle of an active timer explicitly. Persist a minimal active-session record (owner, tool, Page/Node/Task association, startedAt, configured duration/phase and status) or provide a deliberate stop/discard confirmation and recovery behavior. On mount, reconcile stale active sessions using wall-clock timestamps. Add browser tests for route navigation, reload, tab close/reopen and reset while running; verify no elapsed work disappears silently.

### AUD-097 — Custom capability records can be created but are not displayed or managed in the Page runtime

**Severity:** P2 product completeness  
**Status:** Confirmed incomplete record workflow — Phase 7 correction required

The CustomCapability component in PageCapabilityRuntime.jsx:1325-1359 receives only the user capability definition and renders a data-entry form. It calls addCapabilityActivity() to persist a custom_record with capability=custom:{id}, but it does not receive or query the existing matching Activity records and renders no saved-record list, history, edit, archive or delete controls. The user can therefore submit custom records successfully but cannot view or manage those records from the Page where the capability is configured. This compounds AUD-067's field-type/required-validation gap and AUD-046's retry-idempotency gap.

**Required correction:** implement a complete custom-record workflow: query records for the exact custom capability and Page scope, render history and empty/loading/error states, support edit/archive with stable IDs, and preserve shared-record semantics across Page views. Add E2E coverage for create, reload, edit, archive, restore and multi-Page display before calling custom capabilities complete.

### Audit batch — 2026-12-13 continuation: Page capability runtime completion

- Completed targeted line-level review of PageCapabilityRuntime.jsx across Tasks, Focus, Time Tracking, Habits, Goals, Workouts, Measurements, Analytics and Custom Capability sections. The complete 1,437-line file still needs a final uninterrupted review and test/caller trace before Phase 0 can close.
- Expanded AUD-016 to include unscoped Activity queries that fetch unrelated capabilities before client-side filtering.
- Expanded AUD-046 to include non-idempotent Habit definition creation.
- Added AUD-096 for active timer state being lost on component unmount/reload and AUD-097 for custom capability records having no Page history/management surface.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-098 — Focus Task association selector applies a 500-record limit before filtering to Tasks

**Severity:** P2 data completeness  
**Status:** Confirmed query-order defect — Phase 7 correction required

The Focus component in PageCapabilityRuntime.jsx:62 subscribes to Activity with capabilities=["tasks"] and limit=500. In capabilityActivity.js:141-149 the unscoped Firestore query orders and limits the entire Activity collection first; subscribeCapabilityActivity then filters the returned documents by capability in emit() at lines 105-112. If the user's 500 most recent Activity records contain fewer than all Tasks, older Tasks are omitted from the Focus association selector even though they still exist. The 500-record limit is therefore not a limit of 500 Tasks; it is a limit of 500 mixed Activity records.

**Required correction:** apply the capability predicate in the Firestore query before the limit, or use a dedicated Task repository query. Add an emulator regression with more than 500 recent non-Task Activity records and an older Task; the older Task must remain available in the Focus association selector.

### Audit batch — 2026-12-13 continuation: Activity query correctness

- Expanded AUD-016 to record that unscoped capability filtering occurs after the Firestore limit and can truncate relevant records.
- Added AUD-098 for the Focus Task association selector's 500 mixed-Activity record limit.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-099 — Time Tracking accepts zero/negative manual duration and Focus break input is not clamped

**Severity:** P2 input/data validation  
**Status:** Confirmed handler-level validation gap — Phase 7 correction required

The Time Tracking Timer renders its manual-minutes input with min=1, but the Add manual button calls save() directly rather than submitting a form, and save() only converts Number(minutes) without requiring a finite positive value. A user can enter 0 or a negative number and persist an invalid time_entry. The Focus component clamps the Focus duration to at least one minute in its input handler, but the Break input handler stores the raw string; the completion path later multiplies Number(breakMin) by 60 without enforcing a positive value. A zero/empty break can therefore silently skip the configured break.

**Required correction:** validate finite positive durations inside the save/transition handlers, not only through HTML min attributes. Normalize or reject invalid Focus/Break settings consistently. Add unit and browser tests for empty, zero, negative, non-numeric and valid positive values; invalid values must never be persisted or silently treated as a zero-duration break.

### Audit batch — 2026-12-13 continuation: runtime input validation

- Added AUD-099 for Time Tracking manual-duration validation and Focus break-duration normalization.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### Audit milestone — 2026-12-13: Full tracked source-file review complete

- Completed end-to-end line-by-line review of all 77 tracked files under src/ on the exact implementation baseline e6acb1df01c7a9d723b5040d23787901aede66b3. The reviewed set matches the 77-file source inventory in FILE_OWNERSHIP_MATRIX.md.
- The large PageCapabilityRuntime.jsx was reviewed in bounded contiguous ranges from line 1 through line 1,437; this is now complete, not merely a targeted extract.
- All source-level findings are recorded in this audit, including the latest AUD-096 through AUD-099. No source file was edited or deleted.
- Dead-code candidates remain candidates only: Academics.jsx, ComingSoon.jsx, Tasks.jsx, ProgressRing.jsx, NodeFieldValueEditor.jsx and lib/study.js require final caller/compatibility/test review before any removal.
- Phase 0 remains open. The remaining audit work is full review of every test/E2E/script/workflow and non-source configuration file, requirements-to-code-to-test traceability, unresolved owner decisions D-015–D-023, and active-document reconciliation.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint or build were run during this documentation-only audit milestone.


### AUD-100 — Core Node progress-domain checks are not part of the standard test or CI suite

**Severity:** P2 regression coverage gap  
**Status:** Confirmed test orchestration gap — Phase 10 CI correction required

scripts/test-progress.mjs exercises calculateLeafProgress(), aggregateChildrenProgress() and computeNodeProgress(), but package.json's npm test command does not invoke it and no separate CI workflow step runs it. The script is therefore a manual-only check for a core Node progress contract. A future regression in progress aggregation can pass the standard lint/unit/build and emulator jobs. The script also contains a stale assertion label: it describes [80,80,80,0,0] and “Namaz-style” while the actual input is [100,100,100,100,0] and the expected average is 80.

**Required correction:** add the progress contract to the standard automated test command (or a clearly named required CI job), remove the stale assertion label, and verify the test is reported in the exact-head CI run. Do not claim the progress contract is CI-covered until that change is merged and observed.

### Audit batch — 2026-12-13 continuation: test orchestration and E2E coverage review

- Reviewed all 57 E2E test declarations; six are tagged @phase3 and excluded from the standard Phase 2 CI run. The current exact-head result remains 50 passed / 1 failed on the included suite.
- Confirmed the Page creation E2E test creates a blank Page but does not exercise the creation-time feature checklist's selected-capability path or reload persistence.
- Confirmed profile setup E2E verifies route entry and remembered authentication, but does not assert that initial config and first-Page persistence both completed before the profile subscription unmounts setup.
- Confirmed Focus E2E explicitly tests Reset as a discard action; AUD-096 concerns unmount/reload continuity, while Reset semantics should be made explicit in the product UX rather than treated as an untested behavior.
- Confirmed custom-capability E2E covers Node field values only, not Page custom-record creation/history/edit/archive or shared associations.
- Confirmed Page/Node draft-conflict, direct UID-switch, active timer recovery, >450-Page subtree deletion retry, and Focus selector >500 mixed-Activity cases are not covered by the current E2E/emulator suite.
- Added AUD-100: progress-domain checks are not part of npm test or the standard CI workflow; the manual script also has a stale assertion label.
- Reviewed package.json: npm test does include nodeValidation, nodeTree, pageTree, pageLifecycle, pageLifecycle-data and legacyMigration scripts; it does not include test-progress. Emulator-specific real-Firestore scripts are invoked by the CI emulator job.
- No application code, dependencies, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-101 — Production smoke workflow builds and tests on Node 22 while primary CI uses Node 24

**Severity:** P2 verification consistency  
**Status:** Confirmed runtime-contract and release-workflow drift — Phase 1 declares the supported Node range; Phase 11 aligns production-smoke.yml

The primary CI workflow uses Node 24 for npm ci, lint, unit/domain tests and production build. The separate production-smoke workflow uses Node 22 for npm ci, npm test and build. The repository's documented development baseline and current CI verification use Node 24, so the smoke workflow can exercise a different runtime/dependency behavior from the release verification path. package.json does not declare an engines.node range, so the supported runtime is not enforced for local installs either. The smoke test also targets the deployed URL rather than proving the checked-out commit is deployed; that limitation remains documented separately under AUD-057.

**Required correction:** Phase 1 must declare the supported Node range in package.json and align the local/primary CI baseline; Phase 11 must align production-smoke.yml with that declared range or explicitly test a supported matrix. Keep deployed-site smoke status separate from source-commit verification.

### Audit batch — 2026-12-13 continuation: CI and workflow configuration

- Reviewed the full primary CI and production-smoke workflows, Playwright configurations and test orchestration. Confirmed primary CI uses Node 24, while production smoke uses Node 22.
- Confirmed the E2E job builds with VITE_FOCUSOS_E2E_TESTS=true and emulator credentials, and the source hooks are guarded by that explicit Vite environment flag.
- Confirmed docs-only changes are excluded from the primary CI workflow by paths-ignore; no CI run is expected for this documentation-only PR.
- Added AUD-101 for Node runtime drift in the production-smoke workflow. Existing AUD-012/AUD-013/AUD-057 remain the authority for dependency advisories, split dependency graphs and deployed-smoke limitations.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-102 — E2E scripts are exposed but Playwright is not a declared dependency or fully documented local prerequisite

**Severity:** P2 developer-workflow reproducibility  
**Status:** Confirmed clean-checkout setup gap — Phase 10 correction required

package.json exposes test:e2e, test:e2e:phase2 and test:e2e:phase3 scripts, and playwright.config.mjs imports @playwright/test. However, @playwright/test is not declared in package.json or package-lock.json. CI installs @playwright/test@1.55.0 with --no-save and installs Chromium separately, but the required local installation, emulator build environment, emulator startup and seed-account steps are not documented as a reproducible local procedure. A clean npm ci checkout cannot run the E2E scripts as advertised without additional undocumented setup.

**Required correction:** either declare and lock the Playwright test dependency (with browser installation remaining an explicit setup step) or provide a maintained script/documented command sequence that pins the no-save dependency, builds with emulator/E2E flags, starts Auth/Firestore emulators, seeds the account and runs the selected suite. Verify the documented procedure from a clean Windows and Linux checkout.

### Audit batch — 2026-12-13 continuation: local browser-test reproducibility

- Reviewed package.json, Playwright config and CI install/build steps against docs/testing.md.
- Confirmed CI installs @playwright/test@1.55.0 transiently, while the package manifest and lockfile do not declare it; docs/testing.md exposes the Phase 3 command without explaining local prerequisites.
- Added AUD-102 for clean-checkout local E2E reproducibility. CI remains the current browser verification authority; no local browser run was performed.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-103 — Firebase Hosting has no explicit, verified application security-header policy

**Severity:** P2 production security hardening  
**Status:** Confirmed repository configuration gap — Phase 11 production-security release gate

firebase.json defines the Hosting site, public directory, ignore rules and SPA rewrite, but no explicit response headers. The repository therefore does not define or test an application policy for Content-Security-Policy/frame-ancestors, X-Content-Type-Options, Referrer-Policy, Permissions-Policy or HSTS expectations. The production smoke test verifies HTTP response and application mount but does not assert security headers. Firebase Hosting may provide platform defaults, but those defaults are not a substitute for a documented and verified application policy.

**Required correction:** define a least-privilege header policy compatible with Firebase Auth, required Google endpoints and the current external font source; add production smoke assertions for the headers actually expected. Verify CSP in report-only mode before enforcement to avoid breaking authentication, fonts or emulator/browser workflows.

### Audit batch — 2026-12-13 continuation: Hosting security posture

- Rechecked firebase.json, .firebaserc, the deployment preflight and production-smoke test. Confirmed no explicit Hosting response-header policy or header assertions are defined in the repository.
- Added AUD-103 as a release-hardening requirement; no header policy was deployed or changed during this audit.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint or build were run during this audit-only batch.


### Audit milestone — 2026-12-13: Test, E2E and CI harness review complete

- Reviewed all nine tests/*.test.* files, the 57 E2E test declarations in e2e/focusos.spec.mjs, all test and emulator scripts under scripts/, both GitHub Actions workflows, Playwright configurations, package scripts, Firebase rules/indexes/configuration and the production smoke test.
- Six E2E tests tagged @phase3 are excluded from the standard CI E2E job; the included suite has 51 tests, with the latest observed exact-head result of 50 passed and one Goals date/timezone failure.
- Confirmed npm test includes the Node validation/tree, Page tree/lifecycle, migration and backup domain scripts, but excludes scripts/test-progress.mjs (AUD-100).
- Confirmed emulator-backed CI checks cover owner rules, backup/restore, Node path repair, Page lifecycle and shared records; their current fixtures do not cover every large-volume, draft-conflict, active-session or custom-record workflow listed in the audit.
- Recorded test/workflow findings AUD-100–AUD-103. No test, lint, build, emulator or browser command was executed during this review; this is source inspection, not new verification evidence.
- Remaining Phase 0 work is final per-finding evidence/impact/correction/verification reconciliation, active-document consistency and exit-gate review. D-015–D-024 are accepted.


### AUD-104 — Multi-batch Page deletion can remove the root before all descendants are deleted

**Severity:** P1 data integrity / lifecycle recovery  
**Status:** Confirmed partial-commit failure path — Phase 7 correction and emulator regression required

`collectPageSubtreeIds()` in `src/domain/pageLifecycle.js:12–28` initializes its ordered Set with the requested root Page and returns that root first. `deletePageWorkspace()` in `src/application/pageLifecycle.js:40–49` passes this ordered ID list to the persistence adapter after all record references have been detached. `deletePageDocuments()` in `src/data/pages.js:220–228` deletes the IDs in sequential batches of 400. If a subtree contains more than 400 Pages and a later delete batch fails, the first batch has already permanently deleted the root Page while one or more descendants remain. A retry through `permanentlyDeletePage(uid, rootId)` then fails because the root no longer exists and cannot be collected as a subtree. The remaining descendants are orphaned from their original root and cannot be recovered through the normal root-based retry flow.

The existing tests do not cover this case. `scripts/test-pageLifecycle-data.mjs` exercises 401 associated Activity records and a failure during reference detachment, then separately exercises a single Page-document deletion failure. `scripts/test-pageLifecycle-emulator.mjs` exercises a real Firestore failure during record detachment and retry, but uses a two-Page subtree. Neither injects a failure in the second Page-document deletion batch for a subtree larger than 400 Pages. In addition, `scripts/test-pageLifecycle.mjs` explicitly asserts that the deletion adapter receives root-first subtree order, so its current contract test reinforces the unsafe ordering and must be revised with the implementation.

**Required correction:** make Page-document deletion resumable without requiring the root document to remain present, or use a deletion protocol that preserves a durable operation/root marker until every descendant is confirmed deleted. The operation must remain retryable after any committed chunk and must not leave untracked orphan Pages. Add fake-adapter and real Firestore-emulator tests with at least 401 trashed Pages, inject failure in the second Page-document batch, verify the persisted partial state, retry through the supported recovery entry point, and prove all Page documents are removed without touching unrelated Pages, Nodes, values, history or records. Keep record detachment idempotent across retries.

### Audit batch — 2026-12-13 continuation: Page subtree deletion chunk failure

- Reviewed `collectPageSubtreeIds()`, `deletePageWorkspace()`, `deletePageDocuments()`, and the fake/emulator Page lifecycle tests.
- Confirmed the root Page is first in the deletion list and Page documents are deleted in sequential 400-write batches. A failure after the first batch can delete the root while leaving descendants, making the normal root-based retry impossible (AUD-104).
- Existing 401-record tests cover Activity detachment batches, not a 401-Page subtree deletion batch.
- No application code, user data, Firestore rules or deployment changed. No tests, lint or build were run during this audit-only batch.


### AUD-105 — PRD assigns Page Builder responsibilities to Settings, contradicting the approved product direction

**Severity:** P2 product-scope and documentation consistency  
**Status:** Verified — PRD, rules, design, architecture and Product Direction consistently assign Page Builder ownership to Pages.

`prd.md:64` previously described Settings as configuring “preferences, Pages, capabilities, and system behavior.” This conflicts with `PRODUCT_DIRECTION.md` § Ownership and consolidation rules, which states that Pages is the sole Page Builder and owns Page creation, identity, hierarchy, fields, capabilities, Tool Views and navigation visibility; Settings owns global preferences, Dashboard configuration, backup/restore and system-wide configuration, and must not duplicate Page editing. `rules.md:72` also called Settings simply “the configuration surface,” which left the same ownership boundary ambiguous. `design.md` also listed “Nodes and Builder” as a Settings section despite assigning Page editing to Pages and Node editing to Node Detail; that grouping is now clarified as global capability/Tool configuration. `architecture.md` §3.7 likewise describes Settings as the application-preference/system-behavior surface, while `design.md` §7 identifies Pages as the canonical Page Builder and treats the existing Settings Page controls as duplicate implementation to consolidate.

This ambiguity can perpetuate the duplicate Page Builder and overlapping preference/configuration surfaces already recorded in AUD-033, and can lead future implementation work to add Page editing to Settings as if it were an intended requirement.

**Correction:** the PRD's Fixed System Areas section and `rules.md` Page Rules now state that Settings owns account-wide preferences, Dashboard layouts/widgets, backup/restore and system-wide behavior, while Pages alone owns Page creation, hierarchy, fields, capabilities, Tool Views and Page navigation visibility. This is a documentation correction to align the PRD with the existing owner-approved PRODUCT_DIRECTION contract; it does not authorize removal of current Settings controls until the owning UX/frontend phases and migration/compatibility review.

**Verification (2026-12-21):** active-document scan confirms one canonical Page Builder (Pages) and a distinct global configuration owner (Settings). No application code or user data changed.


### AUD-106 — PRD capability examples still advertise reconsidered legacy features as primary capabilities

**Severity:** P2 product-scope and terminology consistency  
**Status:** Corrected — PRD examples align with Product Direction and accepted D-018; replacement/retirement implementation remains conditional

`prd.md:103–120` previously listed Reminders and Pomodoro as Productivity capabilities, Timetables as an unconditional Planning capability, generic Tracking as a named capability family, and used a Personal Page combining Habits, Routines and Notes as a composition example. `PRODUCT_DIRECTION.md` explicitly says to remove/reconsider Routines, generic Tracking, standalone Reminders, duplicate Timetables and legacy specialist surfaces unless each has a clear user-facing purpose. It defines Focus Sessions as the intended Page-bound experience and distinguishes record-linked reminders from a standalone Reminders product surface. Accepted D-018 keeps Timetables non-primary and preserves legacy compatibility until replacement/migration is verified.

This inconsistency can cause later work to preserve or add duplicate specialist products that the approved product direction intends to consolidate.

**Correction:** the PRD now names Focus Sessions instead of Pomodoro, describes reminders as record-linked behavior rather than a standalone primary tool, defines checkbox/count/duration/percentage/progress as tracking primitives rather than a generic Tracking tool, removes Routines from the Personal Page example, and records Timetables as a non-primary compatibility surface under accepted D-018. No route retirement or destructive migration is authorized.

**Verification (2026-12-21):** PRD capability families and examples agree with Product Direction and accepted D-018. Legacy route replacement and migration remain implementation acceptance work; no route or data is retired by this documentation decision.


## 7. Requirements-to-code-to-test traceability — initial domain pass

**Implementation baseline:** `work/phase-2-3-mainline-integration` at `e6acb1df01c7a9d723b5040d23787901aede66b3`.  
**Evidence boundary:** test names and source assertions below were inspected in the repository. The latest exact-head CI evidence remains run #47894059378; no tests, lint, build, emulator or browser checks were executed during this documentation-only continuation. A mapped test is evidence of coverage, not proof that every requirement is accepted.

| Product requirement / PRD area | Implementation and data path | Existing test evidence | Current traceability status and known gaps |
|---|---|---|---|
| Fixed system areas, authentication and onboarding — PRD §§1–4, 9 | `src/App.jsx`, `src/lib/auth.jsx`, `src/pages/Login.jsx`, `ProfileSetup.jsx`, `Layout.jsx` | E2E: protected routes, logout/re-login, sign-in errors, new-account setup and remembered session; CI run #47894059378 | **Partial.** Profile completion can precede config/first-Page persistence (AUD-028); no password recovery (AUD-040); Auth UID transitions can expose prior-account state (AUD-049). |
| Page creation, configuration, hierarchy and lifecycle — PRD §§3.1, 5 | `src/pages/Pages.jsx`, `UserPage.jsx`, `src/data/pages.js`, `src/domain/pageTree.js`, `src/domain/pageLifecycle.js`, `src/application/pageLifecycle.js` | `scripts/test-pageTree.mjs`, `test-pageLifecycle.mjs`, `test-pageLifecycle-data.mjs`, `test-pageLifecycle-emulator.mjs`; E2E Page create/configure, Tool View placement, archive, Trash, restore, move, shared records and save failure | **Partial.** Selected-capability creation-checklist path is not exercised by E2E; Page/Node create retries lack stable IDs (AUD-031); hidden-parent navigation (AUD-032); independent Trash restore (AUD-043); draft loss in the Page configuration editor (AUD-094) and Page runtime field editor (AUD-108); root-first 400-document deletion failure (AUD-104). |
| Node identity, hierarchy, fields, progress and lifecycle — PRD §§3.2, 5 | `src/pages/NodeDetail.jsx`, `src/pages/Study.jsx`, `src/data/nodes.js`, `nodeValues.js`, `nodeActivity.js`, `nodeValidation.js`, `src/domain/nodeTree.js`, `progress.js` | `scripts/test-nodeTree.mjs`, `test-nodeValidation.mjs`, `test-nodePathRepair-emulator.mjs`; E2E Node creation, field configuration, progress, reparent, archive/restore and failure paths | **Partial.** Node archive/restore-only policy is accepted under D-015; universal core Node migration is accepted under D-019 and owned by Phase 7; Node mutations/activity history can partially commit (AUD-055); concurrent editor draft/value conflicts (AUD-089/AUD-090); progress script is not in standard CI (AUD-100). |
| Tool catalog, standalone launch, Page Tool Views and capability contracts — PRD §§3.3–3.5, 6 | `src/tools/registry.js`, `src/modules/capabilities.js`, `src/pages/ToolLauncher.jsx`, `StandaloneTool.jsx`, `UserPage.jsx`, `src/components/PageCapabilityRuntime.jsx` | `tests/tool-registry.test.js`; E2E Tool Launcher, unknown-key rejection, standalone tools, multiple Page views, global defaults and per-view overrides | **Partial.** Capability and Tool View semantics are accepted under D-022; same-key duplicate prevention and typed custom-field parity remain implementation requirements (AUD-047/AUD-067); custom Page records lack management/history (AUD-097); runtime settings hydration can reset active Focus (AUD-070). |
| Tasks and recurring Tasks — PRD §§6.1–6.3 | Tasks capability in `PageCapabilityRuntime.jsx`; `src/domain/taskSchedule.js`; generic owner-scoped `activity` records; legacy `src/pages/Tasks.jsx` route redirects to `/tools/tasks` | E2E task create/retry, completion/reopen, edit, search/archive, recurrence, standalone and shared Page associations | **Partial.** “Reminder” currently means completion-driven recurrence; Repeat/reminder semantics are accepted under D-016; actual delivery remains unimplemented (AUD-034); ambiguous create acknowledgement and long-lived Task query limits (AUD-046/AUD-050/AUD-098). |
| Focus Sessions, Timer and elapsed-time tracking — PRD §§6.1–6.3 | `PageCapabilityRuntime.jsx`, `src/application/focusTimer.js`, generic `activity` records; legacy Pomodoro route and collection remain separate | `tests/focusTimer.test.js`; E2E Focus completion/reset/pause/resume and associations; manual Timer entry persistence | **Partial.** Long-break cycle missing (AUD-035); interval drift (AUD-039); late settings hydration reset (AUD-070); active sessions lost on unmount/reload (AUD-096); invalid duration bounds (AUD-099). Timer's live elapsed-time lifecycle lacks full browser coverage. |
| Habits, check-ins and streaks — PRD §§6.1–6.3 | `src/data/habitRules.js`, `PageCapabilityRuntime.jsx`, legacy `src/pages/Habits.jsx` and legacy collections | `tests/habitRules.test.js`; E2E targets, idempotent check-ins, archive and shared Page views | **Partial.** Streak calculation has a hard history cap (AUD-062); create retry can duplicate (AUD-063); legacy route/data divergence (AUD-037); migration-count queries are unbounded (AUD-088); reminder-time metadata semantics are accepted under D-016; actual delivery remains unimplemented and must not be implied. |
| Goals, Workouts and Measurements — PRD §6 | `PageCapabilityRuntime.jsx`, `src/domain/goalProgress.js`, `measurement.js`, `activityAttempt.js`, generic `activity` records | E2E Goals progress/history/edit/archive; Workouts dated records/edit; Measurements units, deltas, Node/Goal association and persistence | **Partial.** Ambiguous create retries require stable IDs/failure-injection proof (AUD-046); domain-level unit tests for Measurement/Goal edge cases are not as comprehensive as the browser journeys; timezone/start-date CI regression remains open (AUD-011). |
| Calendar, events, deadlines and recurrence — PRD §8 | `src/pages/Calendar.jsx`, `src/lib/reminders.js`, `src/domain/taskSchedule.js`, owner-scoped `reminders` and `activity` records | E2E event CRUD, recurrence, Page/Node associations, filters, selected-day panel, retry and read-error recovery; CI exact-head evidence | **Partial.** Goals/Calendar date initialization mismatch (AUD-011); unbounded Reminder and Activity reads plus subscription recovery feedback (AUD-092); task due-date source consistency with Dashboard remains open. |
| Timetables and completion history — PRD §§6.1, 8 | `src/pages/Timetables.jsx`, `src/lib/timetable.js`, `timetables` and `timetableCompletions` | `tests/timetable.test.js`; E2E create, overlap/conflict validation, activation and completion | **Partial.** Timetable deletion leaves completion keys (AUD-042); activation can exceed 500-write batch (AUD-065); unbounded completion reads (AUD-066); minute rounding/carry defect (AUD-095); Timetables remain a non-primary compatibility route under accepted D-018; replacement/retirement remains conditional on UX and migration verification. |
| Study/Work hierarchy and legacy import — PRD §§5–6 | `src/pages/Study.jsx`, generic `nodes` in the `study` namespace, `src/data/legacyMigration.js`; `src/lib/study.js` has no active source imports | `scripts/test-legacyMigration.mjs`; E2E Study Node hierarchy, reparent, archive/restore and repeatable legacy import | **Partial.** Study values load N+1 per active leaf (AUD-091); universal `core` Nodes are the accepted target under D-019, with preservation-first migration owned by Phase 7; legacy route compatibility remains governed by D-018. |
| Dashboard layouts, widgets and cross-feature summaries — PRD §7 | `src/pages/Dashboard.jsx`, `src/components/DashboardBuilder.jsx`, `DraggableDashboardGrid.jsx`, `src/domain/dashboardMetrics.js`, `src/modules/dashboard.js` | `tests/dashboardMetrics.test.mjs`; E2E layout/widget create, configure, reorder, duplicate, remove and persist | **Partial.** Page/Node live capability widgets render metadata placeholders (AUD-071); legacy data queries are unbounded/truncated (AUD-050/AUD-072); Page deletion can leave global widget references; Dashboard read errors lack consistent retry feedback (AUD-044). |
| Settings, preferences, profile and Dashboard configuration — PRD §§4, 9–10 | `src/pages/Settings.jsx`, `SettingsHub.jsx`, `src/components/SystemPreferences.jsx`, `PreferenceRuntime.jsx`, `src/lib/preferences.js` | `tests/preferences.test.mjs`; E2E preference persistence, timezone/locale, Dashboard layout persistence and settings workflows | **Partial.** Duplicate preference/Page Builder surfaces (AUD-033); draft normalization/hydration conflicts (AUD-054); device-detected timezone with Asia/Kolkata fallback is accepted under D-020; migration count read amplification (AUD-088). PRD ownership wording corrected under AUD-105. |
| Backup, restore and legacy data migration — PRD §11 | `src/data/export.js`, `exportManifest.js`, `restore.js`, `legacyMigration.js`, `src/pages/SettingsHub.jsx` | `tests/export-manifest.test.js`, `scripts/test-backup-restore.mjs`, `test-backup-restore-emulator.mjs`, `test-legacyMigration.mjs`; E2E backup/restore and Study import | **Partial.** Backup is not a consistent cross-collection snapshot (AUD-061); Timestamp JSON values are not revived on restore (AUD-064); per-document size preflight is missing (AUD-056); migration idempotency across Page scopes remains open (AUD-029). |
| Localization, accessibility and responsive behavior — PRD §10 | `src/lib/i18n.js`, `src/lib/preferences.js`, shared UI and Calendar/date helpers | Six `@phase3` E2E checks cover translation qualifier, RTL, keyboard focus, reduced motion, accessible names and responsive overflow; preferences unit tests | **Partial / release gate.** Six Phase 3 checks are excluded from standard CI; translations are partial and English-only full support is accepted under D-021; high contrast/density parity remains incomplete (AUD-051/AUD-053). |
| Security, CI, hosting and production operations — PRD §11 | `src/lib/firebase.js`, `auth.jsx`, `firestore.rules`, `firebase.json`, `.firebaserc`, GitHub workflows and production preflight | Firestore rules emulator, backup/restore and owner-isolation scripts; primary CI run #47894059378; production smoke test/workflow | **Partial / not release-approved.** Dependency advisories and split dependency graphs (AUD-012/AUD-013); production smoke diagnostics and source provenance (AUD-057); Vite/preflight environment precedence and unpinned deploy project (AUD-060/AUD-079); Node runtime drift (AUD-101); local E2E reproducibility (AUD-102); Hosting headers (AUD-103). |

### Traceability gaps requiring a deeper pass

1. Convert each retained PRD requirement and acceptance criterion into a stable row with its exact implementation file/function, active callers, persisted collection/fields, and exact test/assertion.
2. Verify every active route against the fixed-area/legacy-route product decision; reconcile route reachability, sidebar exposure and data collection ownership.
3. Trace every exported data-layer operation to callers, Firestore rules, backup manifest coverage, migrations, unit/emulator/browser tests and deletion/retention behavior.
4. Map each of the eight registered Page capabilities to its configuration schema, record discriminator, collection, create/read/update/archive/history behavior, standalone parity, Page-view parity and Dashboard binding.
5. Trace accepted decisions D-015–D-024 to affected requirements and owner-phase acceptance tests; D-019 migration is owned by Phase 7 and D-024 recovery by Phase 5.
6. Resolve known omissions before marking any capability Verified: Page creation checklist selection, Page deletion >400 subtree retry, Node concurrent editors, active timer recovery, custom-record management, Dashboard live bindings, large Activity/Reminder query behavior, and Phase 3 browser checks.
7. Preserve the distinction between **Implemented**, **Tested**, **Verified on exact CI head**, and **Accepted for release**. No requirement is complete merely because a corresponding route or test exists.


### AUD-107 — Claude instructions misclassify legacy modules, navigation, Tool storage and Calendar capability

**Severity:** P2 developer documentation accuracy  
**Status:** Verified — Claude guidance matches the audited route, registry, persistence and Calendar contracts.

The `CLAUDE.md` architecture map described `src/modules/registry.js` as the active closed capability catalog, although the current source uses it for legacy specialist app-module metadata and Node namespace validation; the active built-in Page capability list is `src/modules/capabilities.js`, and the current Tool catalog is `src/tools/registry.js`. It also said all eight Tool Registry entries store records in `activity`, although Analytics is derived and has no operational record types. The Calendar map said “Gregorian+Hijri grid,” while the current surface is a Gregorian month grid with secondary Hijri date display; a primary Hijri month grid is not implemented. Finally, Academics.jsx was described as an app being superseded by Study even though no active route/import was found in the audited source graph.

The earlier `CLAUDE.md` instructions also described `MODULES` as the active toggleable navigation registry, implied that `config/main.enabledModules` controls current feature visibility, and said Tasks navigation should eventually return through a config-driven toggle. The audited `Sidebar.jsx` and `Settings.jsx` do not use `MODULES` or `enabledModules`; the active navigation model is fixed system areas plus configured user Pages, while Tools are discovered through the Tool Launcher. `src/modules/registry.js` still exports legacy `MODULES` metadata and the active `NODE_MODULE_KEYS` namespace contract, but those responsibilities must not be conflated.

These statements could mislead future implementation/review work about which registry controls capabilities, where records are persisted, how navigation visibility works, what Calendar supports and whether legacy modules are active.

**Correction:** `CLAUDE.md` now distinguishes legacy app-module metadata, Node namespace validation, current Page capability definitions and the Tool Registry; clarifies that Analytics derives summaries; accurately describes the Calendar's secondary Hijri display; labels Academics as an unreferenced/unrouted dead-code candidate; and replaces the obsolete module-toggle instructions with the fixed-area/Page/Tool Launcher navigation contract. It also clarifies that Settings.jsx is a legacy configuration surface containing duplicate Page controls and that ComingSoon.jsx is unreferenced/unrouted. Legacy code and data remain protected pending compatibility review.

**Verification required:** retain these descriptions only while they match the exact source graph; do not remove legacy code or data based solely on the dead-code classification.

### AUD-108 — Page runtime snapshot hydration can discard unsaved Page field values

**Severity:** P2 data integrity / editing reliability  
**Status:** Confirmed dirty-draft loss path — Phase 7 correction and browser regression required

`src/pages/UserPage.jsx:117–120` runs `setValues(...)` whenever the subscribed Page object changes. `subscribePage()` in `src/data/pages.js:267–271` emits a new Page object for every Firestore document snapshot, including changes unrelated to the local field editor. The Page field editor stores edits in local `values` state and saves them separately through `setPageValues()` (`UserPage.jsx:149–177`; `pages.js:274–277`). There is no dirty-draft guard or comparison of the persisted field-values payload before replacing local state. If another tab/editor changes Page metadata/configuration while the user has unsaved Page field edits, the resulting snapshot overwrites those local edits without warning. The same can occur after any external Page document update before the user presses Save.

This is distinct from AUD-094, which covers the Pages configuration editor replacing its draft when the selected Page snapshot changes. Both editors need explicit dirty-state and authoritative-hydration contracts.

**Required correction:** initialize field values only on first Page load or when the Page identity changes; when a snapshot updates the persisted field-values payload, preserve a dirty local draft and surface a conflict/reload choice rather than silently replacing it. Define how successful local saves reconcile with the authoritative snapshot. Add a two-tab Playwright regression: edit a required/custom Page field without saving in tab A, update Page metadata/config in tab B, assert tab A retains the draft and shows a conflict/reload affordance, then verify save/reload behavior and that no edit is silently lost.


### Detailed traceability — Pages (first domain)

| PRD / Product Direction requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Create a genuinely blank Page; user chooses name and icon; optional feature checklist can attach capabilities at creation — PRD §3.1, PRODUCT_DIRECTION §Page creation | `src/pages/Pages.jsx`: `newPageCapabilities`, `allCapabilities`, `createNewPage()`; `src/data/pages.js:addPage()` stores selected keys in `config.capabilities` | E2E “Pages can be created, configured with a Tool View, and opened” creates a blank Page, then adds a capability later in the editor | **Partially verified.** The checklist is implemented and empty selection creates a blank Page, but E2E does not select a capability in the creation form and verify it after reload. Optional color and description are available in the Page editor after creation, not in the initial create form; confirm whether the intended single-step creation UX requires them in the initial form. Create attempts also use auto-generated Firestore IDs and are not retry-idempotent (AUD-031). |
| Create child Pages with their own feature selection and recursive hierarchy | `Pages.jsx:createChildPage()`, `UserPage.jsx:createChildPage()`, `data/pages.js:addPage()`, `domain/pageTree.js` | E2E child Page creation, hierarchy display, move/reparent and reload; `scripts/test-pageTree.mjs` | **Partial.** Hierarchy and reparent contracts have pure/E2E coverage. Child creation uses auto-generated IDs; ambiguous successful writes can duplicate (AUD-031). |
| Configure Page identity, description, color, custom fields, capabilities, Tool Views, child-content support, sidebar visibility/order, Dashboard pin/order and collapsed-by-default behavior | `Pages.jsx:savePage()`, `normalizePageConfig()`, `NodeFieldBuilder.jsx`, Tool Registry placement helpers | E2E “Pages can be created, configured with a Tool View, and opened” checks identity, required custom field, Focus capability, Tool View, child content, sidebar/Dashboard visibility and ordering, collapse preference and reload | **Partially verified.** Core configuration persistence has one broad journey; per-field type/required validation, malformed legacy config and concurrent edits need dedicated cases. Snapshot hydration can discard the configuration draft (AUD-094). |
| Persist Page custom-field values and required-field validation | `UserPage.jsx:saveFields()`, `data/pages.js:setPageValues()` | E2E checks required-field rejection, saves a Reference code and verifies after reload | **Partial.** Basic save/reload is covered. A new Page snapshot replaces local values even when they are dirty (AUD-108); no two-tab conflict test exists. |
| Place multiple independent Tool Views while keeping underlying records shared | `src/tools/registry.js:createToolViewPlacement()`, `Pages.jsx:addToolView()/duplicateToolView()/moveToolView()`, `UserPage.jsx` runtime rendering | `tests/tool-registry.test.js`; E2E duplicates, reorders, removes and saves placements; Page/standalone Task journey compares record IDs | **Partially verified.** Placement/config isolation and shared Task identity have browser coverage. Full parity for all eight Tools and custom capabilities is not established (AUD-047/AUD-067/AUD-097). |
| Show user Pages in navigation only when configured; respect hierarchy, ordering and collapsed state | `Sidebar.jsx`, `Pages.jsx` Page config, `normalizePageConfig()` | E2E verifies Page pin, primary navigation, ordering, collapsed child branch and reload | **Partial.** A visible child beneath a hidden parent can disappear from navigation (AUD-032). |
| Pin Pages and show configured Page summaries on Dashboard | `Pages.jsx`, `Dashboard.jsx`, `DashboardBuilder.jsx`, dashboard data bindings | E2E verifies Page pin/unpin and Dashboard Page card ordering | **Partial.** Live Page/Node capability bindings are metadata placeholders rather than selected capability data (AUD-071); Dashboard legacy queries and global Page references need further review (AUD-072 and open Page-deletion cleanup task). |
| Move a Page without reparenting its descendants or changing record associations | `data/pages.js:reparentPage()`, `domain/pageTree.js:reparentPageInTree()` | E2E “moving a Page changes its parent without moving or deleting descendants”; pure Page tree tests | **Covered for the tested case.** Concurrent moves, corrupt legacy cycles and large-tree behavior still require acceptance-level coverage. |
| Archive and restore Page subtrees without changing independent descendant archive/Trash states | `data/pages.js:archivePage()`, `restorePage()` | E2E Page archive/restore, independently archived descendant, and independently trashed descendant cases | **Partially verified.** Known independently trashed descendant restore defect is recorded as AUD-043; retain explicit regression coverage. |
| Trash and restore a Page subtree with a 30-day retention policy | `data/pages.js:trashPage()`, `restorePage()`, `trashExpiresAt()`; Pages Trash UI | E2E restores Page subtrees and verifies associated records are preserved | **Partial.** Large-tree partial-batch retry and expiry cleanup need stronger failure-injection coverage; expired-trash cleanup is triggered from multiple app entry points. |
| Permanently delete Page metadata but preserve underlying Nodes, records, histories and associations outside the deleted subtree | `application/pageLifecycle.js`, `data/pages.js:permanentlyDeletePage()`, `detachPageReferences()`, `deletePageDocuments()` | `scripts/test-pageLifecycle-data.mjs`, `test-pageLifecycle-emulator.mjs`; E2E verifies preservation of legacy collections, Node subcollections and shared records | **Partial / data-integrity blocker.** Root-first 400-document Page deletion can strand descendants after a later chunk fails (AUD-104). Existing 401-record tests cover Activity detachment, not a 401-Page subtree deletion. |
| Provide durable Page activity/history with filtering, edit, soft-delete and undo | `UserPage.jsx` history view; `src/data/capabilityActivity.js` | Page task records appear in the shared Activity flow; no dedicated complete Page-history CRUD acceptance journey identified in the current E2E declarations | **Unverified end-to-end.** Page-scoped Activity queries do not apply optional limit/sinceDate server-side (AUD-016); verify history retention and edit/undo behavior independently of capability views. |

**Page-domain acceptance conclusion:** Page creation, configuration, Tool View placement, hierarchy, navigation, shared-record associations and basic lifecycle flows have meaningful implementation and test coverage. The domain is not release-accepted: retry-idempotent creation, unsaved-draft preservation in both editors, large-subtree permanent deletion recovery, hidden-parent navigation, Page history/query bounds, and full capability parity remain open.

### Detailed traceability — Nodes (first domain)

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| General-purpose Node identity, stable ID, namespace, parent relation, order, fields, tracking and capability configuration | `src/data/nodes.js:addNode()/updateNode()`, `src/data/nodeValidation.js`, `src/modules/registry.js:NODE_MODULE_KEYS`, `src/pages/NodeDetail.jsx` | `scripts/test-nodeValidation.mjs`; E2E integrated Page/Node/Task journey and Study Node detail/configuration | **Partial.** Node creation can use stable caller-supplied IDs and a transaction, but several active creation callers still use generated IDs and separate activity writes (AUD-031). Generic Node Trash/permanent deletion policy is not defined (D-015). |
| Independent recursive Node hierarchy with authoritative `parentId` and derived `path` | `src/domain/nodeTree.js`, `src/data/nodes.js:reparentNode()/repairNodePaths()`, `src/application/nodePathWrites.js` | `scripts/test-nodeTree.mjs`; `scripts/test-nodePathRepair-emulator.mjs` includes 451 Nodes and second-chunk failure/retry; E2E Study Node reparent/reload | **Strongly tested slices, not fully accepted.** Parent/path repair and reparent recovery have pure and emulator evidence. Concurrent reparent operations and every malformed legacy graph still require acceptance review. |
| Prevent cross-namespace hierarchy links and validate Node restoration under active ancestors | `validateNodeReparent()`, `validateNodeRestore()`, `addNode()`, `reparentNode()` in `src/domain/nodeTree.js` / `src/data/nodes.js` | `scripts/test-nodeTree.mjs`, `test-nodePathRepair-emulator.mjs`; Study E2E archive/restore and reparent journeys | **Covered for tested cases.** The `study` namespace remains a compatibility/migration dependency; D-019 decides whether Study Nodes converge to `core`. |
| Custom Node fields, required validation, typed inputs and dated values | `src/data/nodeValidation.js`, `src/data/nodeValues.js`, `NodeDetail.jsx`, `NodeFieldBuilder.jsx` | `scripts/test-nodeValidation.mjs`; E2E Study Node schema configuration and required custom capability value save/reload | **Partial.** File fields have no storage implementation and Duration/File rendering is not consistent across views (AUD-047). Node field values are loaded once per editor rather than coordinated through one shared authoritative draft. |
| Node capabilities and user-created capability schemas/values | `src/modules/capabilities.js`, `src/data/userCapabilities.js`, `NodeDetail.jsx`, `NodeCapabilityDataEditor.jsx` | E2E creates a user-defined capability, attaches it to a Study Node, enforces required input and verifies persisted values after reload | **Partial.** The Node flow is covered, but custom field type/required metadata is not enforced consistently in Page runtime views (AUD-067); custom capability record management/history remains incomplete (AUD-097). |
| Daily progress calculation for checkbox/count/duration/target/percentage/manual and derived Nodes | `src/domain/progress.js`, `src/data/nodes.js`, `NodeDetail.jsx`, `Study.jsx` | `scripts/test-progress.mjs`; E2E Study Node tracking configuration and progress | **Not a standard CI gate.** `scripts/test-progress.mjs` is excluded from `npm test` and the CI test job (AUD-100). Period semantics remain daily; weighted/sum/any/all aggregation is deliberately not implemented. |
| Preserve Node values and history across reparent/archive/restore operations | `src/data/nodes.js`, Node `values/{date}` and `activity/{id}` subcollections | `scripts/test-nodePathRepair-emulator.mjs` explicitly verifies value/history preservation after reparent; E2E checks Study Node reload/reparent | **Partial.** Node mutations and activity-log writes are separate commits and can report failure after the Node write succeeds (AUD-055). |
| Keep unsaved Node identity/schema drafts and dated values consistent across concurrent editors | `NodeDetail.jsx` identity/schema hydration; `NodeCapabilityDataEditor.jsx`; `src/data/nodeValues.js` | No dedicated two-editor/two-tab conflict regression in the current E2E declarations | **Known data-integrity gap.** Node snapshot hydration can replace unsaved editor drafts (AUD-089); native Node fields and custom-capability fields keep separate stale copies of the same dated values document and can overwrite each other (AUD-090). |
| Archive and restore Nodes without hiding active descendants or accidentally restoring independent descendants | `src/data/nodes.js:archiveNode()`, `validateNodeRestore()`, Study UI controls | `scripts/test-nodePathRepair-emulator.mjs`; E2E Study Node archive/restore and descendant visibility cases | **Partial.** Universal core Nodes do not expose the same archive/restore controls as legacy Study Nodes (AUD-036); permanent deletion/Trash behavior remains unresolved under D-015. |
| Study/Work uses the generic Node hierarchy without silently destroying legacy source data | `src/pages/Study.jsx`, `src/data/legacyMigration.js`, `src/data/nodes.js`; legacy Study collections retained | `scripts/test-legacyMigration.mjs`; E2E explicit, repeatable import verifies legacy sources remain and imported Node parent/path links | **Partial.** Study currently writes to the `study` namespace; convergence to `core` and external-reference handling require D-019 and Phase 1/7 migration design. |

**Node-domain acceptance conclusion:** the hierarchy/path model has meaningful pure and real-emulator coverage, including a 451-Node partial-write/retry scenario. The domain is not release-accepted: generic Node lifecycle/Trash decisions, create and activity idempotency, Node editor draft preservation, shared dated-value coordination, typed field parity, progress CI inclusion and Study namespace migration remain open.

### Detailed traceability — Tools and capabilities (first domain)

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Maintain a controlled catalog of built-in Tools, supported surfaces, record models, actions and versioned schemas | `src/tools/registry.js`; `src/modules/capabilities.js` | `tests/tool-registry.test.js` verifies eight tool definitions, view surfaces, config normalization, default/override resolution and stable placements | **Partially verified.** Pure registry contracts are tested; the test does not prove that every advertised runtime action, record lifecycle and UI surface works. |
| Discover Tools through the Tool Launcher and launch them independently | `src/pages/ToolLauncher.jsx`, `StandaloneTool.jsx`, `src/data/toolSettings.js` | E2E “Tool launcher opens registered standalone tools and rejects unknown keys”; standalone Task and Pomodoro journeys | **Partial.** Tool settings readiness can permit default writes before persisted values hydrate (AUD-069); late config hydration can reset active Focus state (AUD-070). Legacy specialist routes remain compatible under D-018 until replacement/migration is verified. |
| Place multiple independent Tool Views inside a Page while sharing the same underlying records | `Pages.jsx` placement editor; `src/tools/registry.js:createToolViewPlacement()`; `UserPage.jsx` renders placements through `PageCapabilityRuntime` | Registry unit tests; E2E placement duplicate/reorder/remove/configuration isolation and shared Page/standalone Task record ID | **Partially verified.** Tasks has the strongest placement/record-sharing coverage. Full behavior and configuration parity across all eight tools is not established. |
| Keep global Tool defaults separate from per-Page-view overrides | `src/data/toolSettings.js`, `src/tools/registry.js:resolveToolViewConfig()`, `StandaloneTool.jsx`, `UserPage.jsx` | Registry unit tests; E2E verifies global defaults persist and Page views override independently | **Partial.** Delayed settings hydration and in-progress state preservation remain open (AUD-069/AUD-070). |
| Support Tasks with creation, priority, deadlines, estimates, recurrence, search, filtering, edit, completion, archive and shared associations | Tasks implementation in `PageCapabilityRuntime.jsx`; `src/domain/taskSchedule.js`; generic `activity` collection | E2E create/retry, status transitions, edit/search/archive, deterministic recurrence, standalone and multiple Page associations | **Partial.** Task reminder semantics are unresolved (AUD-034); create idempotency and long-lived query truncation remain (AUD-046/AUD-050/AUD-098). |
| Support Focus Sessions with focus/break cycles, presets, task/Node association, pause/reset and completed history | `PageCapabilityRuntime.jsx:Focus`, `src/application/focusTimer.js`, generic `activity` collection | `tests/focusTimer.test.js`; E2E completed-session persistence, task/Node associations, presets and config overrides | **Partial.** Long-break cycle is missing (AUD-035); interval drift (AUD-039); settings hydration reset (AUD-070); active-session loss on unmount/reload (AUD-096); invalid duration bounds (AUD-099). |
| Support Timer with elapsed-time measurement and manual entry, persisted to Page history | `PageCapabilityRuntime.jsx:TimeTracking`, generic `activity` records | E2E manual Timer entry persists after reload | **Partial.** Live running-session recovery and interruption behavior are not covered; active sessions are component-local (AUD-096), and zero/negative manual durations are accepted (AUD-099). |
| Support Habits with cadence, target count, reminder time, idempotent check-ins, streak history, archive and shared views | `src/data/habitRules.js`, `PageCapabilityRuntime.jsx:Habits`, generic `activity` records | `tests/habitRules.test.js`; E2E target/check-in/archive/shared-view journey | **Partial.** Reminder-time metadata semantics are accepted under D-016; delivery remains unimplemented; long streak horizon (AUD-062), create retry (AUD-063), legacy-route divergence (AUD-037) and migration-count reads (AUD-088) remain. |
| Support Goals with target/unit/period, progress entries, completion percentage, date range, Node association and history | `src/domain/goalProgress.js`, `PageCapabilityRuntime.jsx:Goals`, generic `activity` records | E2E create/progress/edit/archive/history and Node association; exact-head CI failure in Goal date-boundary case | **Partial.** Goal creation retry idempotency (AUD-046) and timezone/start-date mismatch (AUD-011) remain. |
| Support Workouts and Measurements with dated records, typed values, units, associations, editing and useful history | `PageCapabilityRuntime.jsx:Workouts/Measurements`, `src/domain/measurement.js`, generic `activity` records | E2E Workouts and Measurements create/edit/persist, units, Node/Goal associations and measurement delta display | **Partial.** Failure/retry idempotency and edge-case domain test coverage remain weaker than the browser happy-path coverage (AUD-046). |
| Support Analytics as derived summaries without duplicating operational records | `PageCapabilityRuntime.jsx:Analytics`, `src/domain/dashboardMetrics.js`, Tool Registry Analytics definition with no record types | `tests/dashboardMetrics.test.mjs`; E2E Dashboard layout/widget configuration | **Partial.** Summary calculation has pure tests, but actual Page/Node capability binding and selected-scope rendering are placeholders (AUD-071); large source queries remain unbounded/truncated (AUD-050/AUD-072). |
| Support user-created capabilities with validated schemas, Node attachment, typed values and Page runtime behavior | `src/data/userCapabilities.js`, `Settings.jsx`, `NodeDetail.jsx`, `NodeCapabilityDataEditor.jsx`, `PageCapabilityRuntime.jsx` custom capability path | E2E creates a custom capability, attaches it to a Node, enforces a required field and verifies persisted values after reload | **Partial.** Node flow is covered; Page custom capability selection/record creation has no equivalent full E2E lifecycle. Type/required metadata is inconsistently enforced (AUD-067), custom records lack history/edit/archive management (AUD-097), and update validation can accept empty names (AUD-059). |
| Explain the distinction between enabling a Page capability and placing a Tool View | `Pages.jsx` has separate Capabilities and Tool views sections; `UserPage.jsx` renders capability navigation and Tool View placements separately | E2E covers a Page with a Focus capability and a Tasks Tool View, but not the same Tool enabled in both forms | **Product acceptance gap.** The eight keys in `CAPABILITIES` and `TOOL_DEFINITIONS` overlap. A Page can expose both a capability navigation view and one or more Tool View placements for the same key. The product contract requires the distinction to be understandable; add an explicit acceptance case and owner-approved explanation of whether this dual surface is intentional or should be prevented. |

**Tool-domain acceptance conclusion:** the registry and configuration contracts are pure-testable, and Tasks/Focus/Habits/Goals/Fitness have meaningful E2E slices. No Tool is release-accepted solely from its registry entry. Standalone/Page parity, runtime lifecycle/recovery, custom Page capability management, Dashboard live bindings and the capability-versus-Tool-View UX contract remain incomplete.

### Detailed traceability — Calendar and Timetables (first domain)

#### Calendar and scheduling

| PRD / Product Direction requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Calendar month navigation, Today, selected-day detail panel, event counts and open Task deadlines | `src/pages/Calendar.jsx`, `src/lib/dates.js`, `src/domain/taskSchedule.js`; Task records read from generic `activity` | E2E selected-day deadlines/events panel, Task deadline filtering and Page/Node filters | **Partial.** Core month and selected-day journeys are covered. The Calendar currently renders a Gregorian month grid with secondary Hijri date display; a primary Hijri month grid is not implemented. |
| Create, edit, delete and recur calendar events | `Calendar.jsx`; `src/lib/reminders.js`; reminder data functions in `src/lib/data.js` | E2E event create/edit/delete, weekly recurrence, retry after ambiguous save/delete acknowledgement and reload persistence | **Meaningful coverage.** Event creation uses a stable attempt ID and create-if-missing transaction. Recurrence/date behavior still requires configured-timezone edge-case tests (AUD-030). |
| Associate events independently with Pages and Nodes; filter by either association | `Calendar.jsx` event form and filters; `matchesCalendarFilters()` in `src/lib/reminders.js`; Page/Node repositories | E2E verifies Page/Node association, filters and association persistence after reload | **Covered for tested cases.** Verify archived/trashed association presentation and stale references after Page/Node lifecycle operations. |
| Show Task deadlines on Calendar without duplicating Task records | `Calendar.jsx` derives open Task list from `activity`; `matchesCalendarFilters()` | E2E verifies Task deadlines associated with multiple Pages appear under the relevant Page filters | **Partial.** Calendar and Dashboard use different deadline sources and require a single documented source/semantics; Calendar's Activity subscription is broad/unbounded (AUD-092). |
| Respect configured locale, timezone, calendar system and first day of week | `src/lib/dates.js`, `src/lib/hijri.js`, `Calendar.jsx`, shared preferences | E2E weekday order, regional preferences and selected date; Phase 3 regional test is excluded from standard CI | **Partial / release gate.** Several Calendar/header/date operations still use host-local Date formatting and initialize before preferences hydrate (AUD-030). Device timezone with Asia/Kolkata fallback is accepted under D-020; English-only full support with partial-language disclosure is accepted under D-021. |
| Provide useful read failure feedback and retry | Calendar subscriptions and `retryCalendarLoad()` | E2E “Calendar read errors expose a retry path” | **Covered for injected read failure.** Subscription errors from multiple sources currently share one load-error path; verify partial-source recovery and avoid clearing unrelated errors. |
| Deliver user-selected Task/Habit reminders at the configured time | Task recurrence and Habit `reminderTime` configuration; no verified delivery service in current source | No end-to-end notification-delivery test identified | **Not implemented; semantics accepted under D-016.** Task “Repeat” is completion-driven recurrence and Habit reminder time is metadata only until a delivery service is implemented and verified (AUD-034). |

#### Timetables

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Create/edit Timetables with stable IDs, valid 24-hour times, unique entry IDs and non-overlapping ranges | `src/pages/Timetables.jsx`, `src/lib/timetable.js`, Timetable persistence in `src/lib/data.js` | `tests/timetable.test.js`; E2E create, edit, overlap rejection and reload persistence | **Meaningful coverage.** Missing/duplicate legacy entry IDs have explicit repair placeholders and are only repaired on explicit valid save. |
| Maintain at most one active Timetable | Timetable activation operation in `src/lib/data.js` | E2E switches between two Timetables and verifies only one is active | **Partial / scale blocker.** Activation rewrites every timetable in one Firestore batch and has no 500-write guard; concurrent large sets can exceed Firestore's limit (AUD-065). |
| Persist daily entry completion independently from active Timetable selection | `timetableCompletions/{date}` records and completion helpers in `src/lib/data.js` | E2E checks completion after reload and after renaming/switching Timetables | **Partial.** Deleting a Timetable leaves its completion keys orphaned (AUD-042); Dashboard and Timetable screens subscribe to the full date-keyed history although they use only today's record (AUD-066). |
| Preserve valid user-entered minute precision and normalize time values safely | `src/components/TimePicker.jsx`, `src/lib/timetable.js` | Pure timetable tests validate HH:MM parsing and duration; no explicit UI regression for every minute value/carry boundary | **Defect confirmed.** TimePicker rounds valid non-five-minute values and can wrap 60 minutes without carrying the hour (AUD-095). |
| Define Timetable's long-term product role and legacy route behavior | `/timetables` route, legacy module metadata, Page/Tool architecture | E2E covers current specialist route and core Timetable workflow | **Disposition accepted under D-018.** Timetables remains a non-primary compatibility route; no separate-product expansion or route retirement until UX/replacement acceptance. Preserve source records and backup coverage. |

**Calendar/Timetable acceptance conclusion:** core event and timetable workflows have useful browser and pure-domain tests. Neither domain is release-accepted: configured timezone/locale behavior, reminder delivery semantics, unbounded reads, Timetable deletion cleanup, 500-write activation behavior, minute normalization and D-018 product disposition remain open.

### Detailed traceability — Study/Work and legacy migration (first domain)

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Represent Study/Work as an arbitrarily deep parent-child Node hierarchy, not fixed Program/Subject/Unit screens | `src/pages/Study.jsx`, `src/data/nodes.js`, `src/domain/nodeTree.js`; current route reads `moduleKey: "study"` | E2E creates nested parent/child/grandchild Nodes, opens Node detail and verifies reparent/reload | **Partial.** The runtime uses generic Node contracts but keeps a separate `study` namespace rather than `core`; D-019 accepts convergence to universal core Nodes; Phase 7 must migrate idempotently without breaking legacy references. |
| Calculate leaf progress and derived parent progress from active children | `src/domain/progress.js`, `Study.jsx:progressById`, dated Node values | `scripts/test-progress.mjs`; E2E configures count target, saves a value and verifies 70% progress | **Partial / CI gap.** The progress script is excluded from standard `npm test` and CI (AUD-100). Only daily period and average-derived aggregation are implemented by design; other aggregation semantics require explicit product requirements. |
| Persist Node values and load Study progress by date | `src/data/nodeValues.js`, `getNodeFieldValues()`, `Study.jsx` | E2E Node data save/retry/reload and required-field validation | **Performance gap.** Study issues one dated values read per active leaf and repeats the full set after any Nodes snapshot, creating N+1 read amplification (AUD-091). |
| Create Nodes safely when a write succeeds but the client loses acknowledgement | `Study.jsx:createNode()`, `createNodeId()`, `addNode(nodeId)` transactional create path | E2E injects a create response failure after persistence, retries, and verifies exactly one Node exists | **Covered for Study caller.** Other Page/Node creation callers still need the same stable attempt ID contract (AUD-031). |
| Reparent Study Nodes while rebuilding derived descendant paths and preserving unrelated data | `src/data/nodes.js:reparentNode()`, `src/domain/nodeTree.js`, `src/application/nodePathWrites.js` | Pure Node tree tests; emulator path-repair failure/retry; E2E reparent with descendant retention and simulated write failure | **Strongly tested slices.** Verify very large descendant graphs and simultaneous edits; keep `parentId` authoritative and use repair tooling after partial path-cache writes. |
| Archive/restore Study Nodes without hiding active descendants or changing independent descendant states | `Study.jsx:toggleArchive()/restoreNode()`, `src/data/nodes.js:archiveNode()`, `validateNodeRestore()` | E2E “Study Node archive prevents active descendants from becoming hidden”; emulator archive/restore checks | **Covered for tested cases.** This UI is not shared by all generic core Nodes (AUD-036); global Node lifecycle/Trash semantics remain unresolved (D-015). |
| Import legacy Study/Work hierarchy explicitly, repeatably and without deleting source data | `src/data/legacyMigration.js:migrateStudyWork()`, deterministic `legacyMigrationActivityId()`, `migrations/{key}` marker | `scripts/test-legacyMigration.mjs` injects a partial failure, retries and verifies parent/path structure and preserved source records; E2E imports five levels, reloads, repeats and checks source collections remain | **Meaningful migration coverage.** Keep the importer explicit and additive until owner-approved backup, rollback and external-reference handling are complete. |
| Preserve legacy Pomodoro, Tasks, Habits, Exercise and Weight records while migrating to generic Activity | `legacyMigration.js:migratePomodoro()`, `migrateTasks()`, `migrateHabits()`, `migrateExerciseAndWeight()`; generic `activity` records | `scripts/test-legacyMigration.mjs`; E2E repeatable Study import and compatibility backup/restore checks | **Partial.** Per-Page import counts and legacy route disposition need reconciliation; migration count UI downloads whole collections (AUD-088), and importer scans Activity records for existing source matches (AUD-029). |
| Keep legacy specialist Academics/Study collections recoverable until migration acceptance | `src/pages/Academics.jsx` unreferenced candidate; `studyPrograms`, `subjects`, `studySubjects`, `studyContents`, `study` collections remain in backup/migration manifest | E2E verifies source collections remain after import; backup manifest tests list compatibility collections | **Not retired.** Do not delete the route file or source collections until D-018/D-019, migration verification and backup/rollback acceptance are complete. `src/lib/study.js` has no active imports and is a separate dead-code candidate. |

**Study/Work acceptance conclusion:** the generic hierarchy, reparenting, Node detail, progress display and explicit additive migration have meaningful test coverage. Study is not release-accepted: the `study` namespace decision, N+1 progress reads, progress CI omission, generic Node lifecycle, legacy route/collection retirement and full migration/rollback acceptance remain open.

### Detailed traceability — Dashboard, Settings and data safety (first domain)

#### Dashboard

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Configure named Dashboard layouts, columns, widgets, positions, sizes, visibility and order | `src/modules/dashboard.js`, `DashboardBuilder.jsx`, `DraggableDashboardGrid.jsx`, config persistence in `Settings.jsx` | `tests/dashboardMetrics.test.mjs`; E2E Dashboard layout/widget create, edit, reorder, duplicate, remove and reload persistence | **Partial.** Grid and layout normalization have pure/browser coverage. Multiple layout selection, malformed legacy layouts and concurrent config editing need additional acceptance coverage. |
| Show current system summaries from Tasks, Habits, Focus, Workouts, Measurements, Timetables and Calendar | `src/pages/Dashboard.jsx`, legacy adapters in `src/lib/data.js`, new generic `activity` records, `dashboardMetrics.js` | Dashboard E2E checks widgets/layout; metrics pure tests cover summary calculations | **Partial / product coherence gap.** Several widgets still read legacy `deadlines`, `habits`, `pomodoroSessions`, `exerciseLogs` and `timetableCompletions` while current Tasks/Habits/Focus/Workout records are in `activity`; migration-aware aggregation is incomplete and query limits can truncate results (AUD-050/AUD-072). |
| Pin Pages and show meaningful Page summaries | `Pages.jsx` Page config; `DashboardBuilder.jsx` Page selector; `Dashboard.jsx` Page widget rendering | E2E Page pin/unpin and Dashboard Page card order | **Not functionally complete.** Page capability widgets render Page name/key and an Open Page link, not the selected capability's live data (AUD-071). |
| Bind Node capabilities and custom capabilities to Dashboard widgets | `DashboardBuilder.jsx` Node/Capability selectors; `Dashboard.jsx` widget renderer | E2E configures Dashboard layouts; no complete live capability-binding acceptance test | **Not functionally complete.** Node widgets render Node metadata and capability count, not selected capability data; custom Page capability keys are excluded from the Page selector (AUD-071). |
| Provide predictable loading, error, retry and empty states | `Dashboard.jsx` subscription and configuration effects | Dashboard E2E covers layout persistence; no complete injected subscription-error/retry journey identified | **Gap.** Several listeners lack user-visible error/retry state and configuration failures are only logged to console (AUD-044). |
| Keep Dashboard reads bounded to current/upcoming data and relevant date windows | `Dashboard.jsx` subscriptions for legacy collections, Activity and timetable completions | `dashboardMetrics.test.mjs` tests pure date calculations; no query-bound emulator assertion for all Dashboard sources | **Performance/data-cost blocker.** Legacy collection reads are unbounded, Activity has a fixed 2,000-row cap and timetable completions are downloaded across all dates (AUD-050/AUD-066/AUD-072). |

#### Settings, preferences and global configuration

| PRD / Product Direction requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| One coherent Settings surface for account-wide preferences, Dashboard configuration, backup/restore and system-wide behavior | `src/pages/SettingsHub.jsx`, `Settings.jsx`, `SystemPreferences.jsx`, `PreferenceRuntime.jsx` | `tests/preferences.test.mjs`; E2E preference and Dashboard configuration persistence | **Product/UX gap.** SettingsHub and Settings expose overlapping preference/configuration surfaces, and Settings still contains Page Builder controls despite Pages being the canonical Page Builder (AUD-033/AUD-054/AUD-105). |
| Persist language, locale, timezone, calendar system, week start, clock, Hijri adjustment and accessibility preferences | `src/lib/preferences.js`, `src/lib/dates.js`, `SystemPreferences.jsx`, `PreferenceRuntime.jsx` | `tests/preferences.test.mjs`; E2E locale/timezone and preference reload; six Phase 3 browser checks are excluded from standard CI | **Partial / implementation pending.** Device timezone for new accounts with Asia/Kolkata fallback is accepted under D-020. English-only full support and partial-language disclosure are accepted under D-021; RTL and high-contrast/density parity remain implementation gaps (AUD-051/AUD-053). |
| Configure global Tool defaults without resetting active Page/standalone runtime state | `src/data/toolSettings.js`, `StandaloneTool.jsx`, `ToolLauncher.jsx`, `PreferenceRuntime.jsx` | Registry tests and E2E global default/per-view override persistence | **Partial.** Runtime may mount before saved Tool settings hydrate; late values can reset active Focus state (AUD-069/AUD-070). |
| Create and manage user-defined capability schemas safely | `src/data/userCapabilities.js`, `Settings.jsx`, `NodeDetail.jsx`, `NodeCapabilityDataEditor.jsx` | E2E creates a capability, attaches it to a Node, validates required fields and verifies reload | **Partial.** Empty-name update validation (AUD-059), inconsistent custom field metadata/runtime (AUD-067), missing Page custom-record lifecycle (AUD-097) and duplicate Settings/Page ownership need resolution. |
| Show migration/legacy-data status without excessive reads | `src/data/legacyMigration.js:getLegacyCounts()`, `Settings.jsx`, `SettingsHub.jsx`, Habit runtime | Legacy migration tests and Settings/Habit browser journeys | **Performance blocker.** Settings and each mounted Habits runtime download every legacy collection merely to calculate counts (AUD-088). Counts should be derived from bounded metadata or explicit migration status, not full collection scans. |

#### Backup, restore and migration safety

| PRD / architecture requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Export all active and compatibility collections/documents plus Node values and history | `src/data/exportManifest.js`, `src/data/export.js:createFocusOSBackup()` | `tests/export-manifest.test.js`; `scripts/test-backup-restore.mjs`; emulator backup/restore test; E2E v3 backup/restore | **Partial.** Manifest is explicit and tested, including legacy collections and Node subcollections. Export reads collections independently in parallel and is not a consistent cross-collection snapshot (AUD-061). |
| Validate backup schema, IDs, duplicates, record count and size before restore | `src/data/restore.js:buildRestoreRecords()/chunkRecords()` | Backup/restore pure and emulator tests; E2E v3 and legacy v2 restore, duplicate skip behavior | **Partial.** Transaction chunk size is bounded, but the preflight uses a 6 MiB transaction budget rather than Firestore's 1 MiB per-document limit (AUD-056). |
| Restore missing data additively without overwriting or deleting existing records | `restoreFocusOSData()` uses transactions and skips existing documents | E2E restores a Page, repeats the same backup and verifies the existing document is skipped | **Covered for tested case.** Multi-chunk partial restore/retry and conflicts across interdependent Page/Node references still need explicit failure-injection tests. |
| Preserve Firestore Timestamp semantics through portable JSON export/restore | `export.js` uses `JSON.stringify`; `restore.js` writes parsed values directly | No Timestamp round-trip regression in current backup/restore suite | **Defect confirmed.** Firestore Timestamp instances serialize as plain JSON objects and are not revived to Timestamp values during restore (AUD-064). |
| Make backup and migration retry-safe without losing legacy source records | `legacyMigration.js`, deterministic migration IDs, migration markers, additive restore | Migration fake-adapter failure/retry tests; E2E Study import verifies source preservation and repeat import | **Partial.** Some importers scan all Activity records for matching source IDs; legacy count and import reads scale with entire collection sizes (AUD-029/AUD-088). Keep source records until owner-approved rollback and retention criteria are met. |

#### Security, CI and release verification

| Requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Enforce per-user data isolation for every Firestore document path | `firestore.rules`, `src/lib/auth.jsx`, owner-scoped data repositories | Firestore rules emulator tests, backup/restore emulator checks and cross-owner Page/Node parent rejection | **Partial.** UID transitions can retain prior-account state in React and permit stale writes into a new session (AUD-049); verify every data path against current rules and auth state. |
| Keep CI dependency resolution deterministic and security findings actionable | `package.json`, `package-lock.json`, `.github/workflows/ci.yml` | Exact-head CI run #47894059378 | **Release blocker.** The audit job mutates the lockfile and ignores failures before the later `npm ci`, creating a different dependency graph and hiding advisories (AUD-013); Node runtime drift is separately recorded (AUD-101). |
| Reproduce E2E locally with committed dependencies and documented commands | `package.json`, Playwright config, E2E helpers, `docs/testing.md` | CI installs Playwright explicitly and runs the tagged suite | **Developer workflow gap.** Local E2E command does not reliably install the `@playwright/test` package required by the spec, and setup/emulator/test-account instructions are incomplete (AUD-102). |
| Run Phase 3 browser checks in release CI and retain evidence | `e2e/focusos.spec.mjs`, Playwright projects/tags, workflow | Six Phase 3 checks exist for regional, accessibility and responsive behavior | **Not a release gate.** Standard CI excludes these checks; add a required release workflow and store its artifacts/evidence (AUD-019). |
| Deploy only to the explicitly approved Firebase project with production-equivalent configuration | `firebase.json`, `.firebaserc`, `scripts/check-production-firebase-config.mjs`, deployment scripts/workflow | Production smoke and preflight scripts exist; no new deployment run in this audit | **Release blocker.** Vite production env precedence differs from preflight (AUD-060); Hosting deploy script does not pin the project (AUD-079); do not deploy until corrected and explicitly approved. |
| Apply and verify production security headers and operational smoke assertions | `firebase.json`, Hosting configuration, production smoke spec | Production smoke workflow exists but current assertions are incomplete | **Release blocker.** No explicit verified application security-header policy is present (AUD-103). |

**Dashboard/Settings/data-safety acceptance conclusion:** core layout/preferences and backup/restore paths exist with pure, browser and emulator coverage. The product is not release-accepted: live Dashboard bindings, bounded data reads, consolidated Settings ownership, timezone/language policy, Tool readiness, snapshot-consistent backups, Timestamp revival, document-size validation, Auth session isolation, deterministic CI dependencies, reproducible local E2E and Hosting security headers remain open.

### AUD-109 — Duplicate finding withdrawn; merged into AUD-086

**Status:** Withdrawn — duplicate of AUD-086; not counted as an active finding.

The 2026-12-13 review re-confirmed the primary-Hijri selector/grid mismatch already recorded in AUD-086. The additional evidence from `SystemPreferences.jsx`, `ProfileSetup.jsx`, `Calendar.jsx` and the Phase 3 regional-preferences E2E test has been merged into AUD-086. The duplicate finding is retained only for audit traceability; Phase 4 acceptance remains tracked under AUD-086.
### Detailed traceability — Authentication, onboarding and account isolation (first domain)

| PRD / security requirement | Source implementation | Existing test evidence | Assessment / gap |
|---|---|---|---|
| Create accounts and sign in with email/password; offer persistent or session-only login | `src/lib/auth.jsx`, `src/pages/Login.jsx`, Firebase Auth | E2E valid login, invalid credentials, network failure, account creation, remembered session and sign-out/re-login | **Partial.** No password reset/recovery flow exists (AUD-040); account verification and recovery policy need an explicit product/security decision. |
| Protect every application route until authentication and profile setup are ready | `src/App.jsx:Gate`, `AuthProvider`, React Router routes | E2E protected route redirect, login, logout and session restore | **Covered for tested flows.** Legacy routes remain reachable and require D-018 disposition; verify every redirect and nested route remains behind the correct gate. |
| Complete first-run profile and preferences without leaving a partially initialized account | `src/pages/ProfileSetup.jsx:finish()`, `src/lib/data.js:setProfile()/setConfig()`, `src/data/pages.js:addPage()` | E2E new-account onboarding and reload; no failure-injection test for each sequential write | **Data-integrity blocker.** Profile, config and optional first Page are separate sequential writes. Profile may become visible to Gate before config/Page creation finishes; a later failure can leave an account that bypasses onboarding on reload (AUD-028). The profile's `onboardingCompleted` field is not used as a recovery gate. |
| Resolve Auth state changes safely when switching between different accounts in one browser session | `src/lib/auth.jsx:AuthProvider()`, `Gate`, user-scoped subscription effects | E2E logout/re-login and expired-refresh-token handling; no direct A-to-B account-switch regression | **P1 account-isolation blocker.** The Auth callback awaits `getIdToken()` before replacing the previous React user and does not clear old user state at callback entry. During a UID transition, existing screens/subscriptions can retain the previous account's state; several components also need explicit UID-scoped reset/cleanup (AUD-049). |
| Enforce owner-only access at the Firestore boundary for reads, lists, creates, updates and deletes | `firestore.rules` owner-subtree match | `scripts/test-firestore-rules.mjs` tests two authenticated owners and unauthenticated operations for CRUD/list; Node/Page emulator tests reject foreign parent references | **Strongly covered for current path model.** The rule permits all authenticated writes inside the owner's subtree; schema validation remains a trusted application-layer contract. Re-audit if any data moves outside `users/{uid}/...`. |
| Keep auth and profile failures recoverable without exposing another account's data | `AuthProvider`, `Gate`, `Login.jsx` | E2E network sign-in error, expired token, profile load retry | **Partial.** The session transition defect remains; profile setup partial writes are not recoverable as a guided resume flow. |
| Provide a reproducible disposable account and emulator fixture for browser tests | `e2e/focusos.spec.mjs`, CI workflow and emulator seed scripts | CI provisions `e2e@focusos.test`; E2E creates unique accounts and uses demo Auth/Firestore endpoints | **Developer workflow gap.** Local Playwright dependency/setup and disposable account/emulator instructions remain incomplete (AUD-102). Never point these destructive E2E flows at production user data. |

**Authentication/account acceptance conclusion:** basic email/password authentication, route gating, owner-scoped Firestore rules and onboarding happy paths exist. Account lifecycle is not release-accepted: interrupted onboarding recovery, password reset, seamless UID switching without stale account state, full route/legacy disposition and reproducible local E2E setup remain open. AUD-049 must be treated as a P1 security/data-isolation issue and changed only in the Phase 1 security/data-integrity phase with explicit regression coverage.

### AUD-110 — GitHub Actions workflows do not declare least-privilege token permissions

**Severity:** P2 security hardening  
**Status:** Confirmed workflow configuration gap — Phase 1 defines least-privilege policy; Phase 10 owns ci.yml and Phase 11 owns production-smoke.yml implementation

Neither `.github/workflows/ci.yml` nor `.github/workflows/production-smoke.yml` declares a workflow- or job-level `permissions` block. Both workflows perform checkout, dependency installation, build/test execution and artifact upload; neither requires the repository's `GITHUB_TOKEN` to write repository contents, create releases, manage deployments or modify pull requests. Without an explicit permission declaration, the effective token scope depends on repository/organization defaults and can be broader than the workflow requires.

**Required correction:** declare the minimum required permissions explicitly, starting with `permissions: contents: read` at workflow scope; add any additional permission only to the specific job that demonstrably requires it. Do not grant `contents: write`, `pull-requests: write`, `deployments: write` or `id-token: write` to test/smoke jobs. Add a workflow configuration check or review gate that prevents accidental permission expansion.

**Verification required:** inspect the effective permissions for pull-request, push, scheduled and workflow_dispatch events after the change; verify checkout, cache and artifact upload still work. No workflow or application configuration was changed during this audit-only review.


## 18. Phase 0 decision closeout — 2026-12-21

The product owner delegated the outstanding Phase 0 product decisions to the project lead. The following decisions are accepted and recorded in docs/DECISIONS.md: D-015, D-016, D-017, D-018, D-019, D-020, D-021, D-022, D-023 and D-024. D-019 is accepted, with migration owned by Phase 7; D-024 is accepted, with implementation owned by Phase 5.

| Decision | Accepted direction | Implementation owner |
|---|---|---|
| D-015 Node lifecycle | Archive/restore only; no Node Trash/permanent delete in first release | Phase 7 |
| D-016 Repeat/reminders | Separate recurrence from reminder time; no delivery claim until implemented | Phase 2/8 |
| D-017 Hidden parent navigation | Visible child remains discoverable without hierarchy mutation | Phase 2/4 |
| D-018 Legacy routes | Preserve compatibility until replacement/migration is verified; Timetables remain non-primary | Phase 2/8 |
| D-020 Timezone | Device timezone for new accounts; Asia/Kolkata fallback; preserve saved settings | Phase 1/4/8 |
| D-021 Localization | English fully supported; other languages visibly partial | Phase 2/4/10 |
| D-022 Capability/Tool View | Prevent duplicate same-key Page surfaces; Tool View is configurable record presentation | Phase 2/7 |
| D-023 Primary calendar | Gregorian primary grid; secondary Hijri; no primary Hijri selector until real grid passes tests | Phase 2/4/8 |
| D-019 Study/Work namespace | Universal core Nodes; idempotent preservation-first migration | Phase 7 |
| D-024 Account recovery | Password reset required; email verification not required for initial single-owner release | Phase 5 |

This closes the product-decision portion of Phase 0. It does not close the implementation findings linked above. The remaining Phase 0 gate is acceptance-level PRD traceability, confirmation that every active finding has severity/evidence/impact/disposition/verification ownership, reconciliation of the active documents and an exact-baseline review of the PR #91 allocation. No application source was changed by this decision record.


### AUD-111 — Duplicate finding withdrawn; merged into AUD-086

**Status:** Withdrawn — duplicate of AUD-086; not counted as an active finding.

The 2026-12-26 source inspection reconfirmed that both `src/pages/ProfileSetup.jsx` and `src/components/SystemPreferences.jsx` allow Hijri as a primary-calendar preference while `src/pages/Calendar.jsx` still renders Gregorian month boundaries. This evidence is merged into AUD-086. Phase 8 owns the correction under D-023; Phase 4 remains parked.

## 19. 2026-12-30 product/release planning reconciliation

This is a documentation and research supplement, not a new application audit closure. All main 156 files (including 30 Markdown) were inventoried and fetched in the review; prior PR #100 added/reconciled 24 Markdown documents. Current main exact-head CI #51945479421 and hosted smoke #51945479376 passed their configured scopes; dependencies/lint and release limitations documented in CURRENT_VERIFICATION.md. No fresh local or authenticated production test. Keep every existing audit finding's disposition until actual implementation and verification. Phase 6 preflight and AUD-061 owner decision remain outstanding. AUD-111 stays withdrawn as duplicate AUD-086. New product requirements are assigned to roadmap Phases 12 and 14 with separate specs; they are planned, not claimed defects fixed or implemented. V1 target is a scoped conditional personal beta, not audit closure; record evidence/limitations in PROJECT_STATUS.md/CURRENT_VERIFICATION.md. APP_BENCHMARK.md records updated research sources and links. Historical audits/old package plans are explicitly non-authoritative.

## Historical evidence retention

Archived documentation is pinned in [Git history at bc3f50b](https://github.com/mdanasaaq-design/FocusOS/tree/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0); it is not active implementation guidance. Historical coverage tables above intentionally retain filenames from the audited snapshots, even when those files were subsequently retired. The README has all eight pinned links; current evidence and phase status remain in this audit and CURRENT_VERIFICATION.md.
