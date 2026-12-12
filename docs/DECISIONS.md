# FocusOS — Architecture and Product Decisions

This log records durable decisions that affect product behavior, architecture, data, or engineering workflow. It complements `prd.md`, `architecture.md`, and `design.md`; it does not replace them.

## How to maintain this log

- Add an entry when a decision is durable and has meaningful alternatives or trade-offs.
- State the date, status, decision, rationale, and consequences.
- Use **Accepted**, **Proposed**, **Superseded**, or **Rejected**.
- When superseding a decision, keep the old entry and link the replacement.
- Update the relevant source-of-truth document in the same change.
- Do not use this log for every implementation detail or temporary bug fix.

## D-001 — User-defined personal operating system

- **Status:** Accepted
- **Decision:** FocusOS is a configurable personal operating system. Users define their own organization and workflows; the product must not force them into fixed life categories.
- **Rationale:** The product should adapt to different people and uses rather than assume a student, professional, or particular lifestyle.
- **Consequences:** Prefer composable Pages and tools, flexible user-defined structure, and progressive configuration. Keep the initial experience understandable and do not expose unnecessary complexity by default.
- **Source:** `prd.md`, `architecture.md`

## D-002 — Distinct Page and Node concepts

- **Status:** Accepted; implementation and documentation must remain aligned with the current architecture contract.
- **Decision:** Page hierarchy and Node hierarchy are distinct. Pages organize user-facing workspaces; Nodes are general-purpose organizational entities. Do not merge their parent-child relationships or treat the two hierarchies as interchangeable.
- **Rationale:** They have different lifecycle and presentation responsibilities, and conflating them risks data integrity and navigation behavior.
- **Consequences:** Page and Node operations require separate validation and tests. Moving or deleting a Page must not silently rewrite Node relationships or destroy associated records.
- **Source:** `architecture.md`

## D-003 — Shared records, independent views

- **Status:** Accepted
- **Decision:** A record presented in a standalone tool and in one or more Page views remains the same underlying record. View-specific layout, filters, grouping, and visible fields are presentation configuration, not record data.
- **Rationale:** Users need consistent data across contexts without accidental duplication or cross-view configuration leakage.
- **Consequences:** Define explicit record association semantics, preserve stable IDs, and test updates across views. General/unassociated records must remain possible where supported.
- **Source:** `architecture.md`, `prd.md`

## D-004 — Incremental, reversible evolution

- **Status:** Accepted
- **Decision:** Preserve working features and existing user data while introducing architectural changes incrementally. Prefer additive migrations, validation, and rollback paths over destructive rewrites.
- **Rationale:** A conceptual cleanup must not compromise persisted records, history, or working user workflows.
- **Consequences:** Migrations need explicit preconditions, post-migration validation, and recovery plans. Legacy functionality must not be removed before replacement behavior is verified.
- **Source:** `architecture.md`

## D-005 — Documentation is part of implementation

- **Status:** Accepted
- **Decision:** Each change must update all affected project documents and distinguish intended behavior from implemented and verified behavior.
- **Rationale:** Architecture drift and stale verification notes lead to unsafe decisions and misleading completion claims.
- **Consequences:** Follow `AGENTS.md`; use `tasks.md` for backlog status, `CURRENT_VERIFICATION.md` for observed evidence, and this file for durable decisions.
- **Source:** `AGENTS.md`


## D-006 — Fixed system areas and separate tool launcher

- **Status:** Accepted
- **Decision:** The fixed system areas are Dashboard, Pages, Calendar, and Settings. Tools are discovered and launched through a separate tool-launching surface; a tool may run standalone or appear as a configured view inside a Page.
- **Rationale:** Core navigation should remain predictable while specialist functionality remains composable rather than becoming a permanent top-level system area for every feature.
- **Consequences:** Navigation, onboarding, and design documentation must preserve this distinction. Standalone and Page-embedded tool views must use the same underlying records.
- **Source:** `prd.md`, `architecture.md`, `design.md`

## D-007 — Evidence-driven phased completion plan (2026-10-18)

- **Status:** Superseded by D-008 for execution ordering; retained as historical rationale.
- **Decision:** Use evidence-driven phases and explicit exit gates. The current sequence and authoritative paths are defined by D-008 and its linked documents.
- **Rationale:** Merged code and green CI do not independently prove live deployment, complete workflows, data preservation across every record family, or mobile/accessibility readiness.
- **Consequences:** Keep implementation, verification, and deployment status distinct. Compare stale PRs against current main before merging. Use reversible, user-triggered, additive migrations. Close phases only with evidence, residual risks, recovery plans, and synchronized documentation. Awwab remains deferred until stable permission-checked domain APIs exist.


## D-008 — Outcome-based accelerated completion phases (2026-12-03)

- **Status:** Superseded by D-013 on 2026-12-08; retained for historical traceability
- **Decision:** Organize remaining FocusOS work into five outcome-based phases: (0) current-state audit and scope lock, (1) secure foundation and core data workflows, (2) complete product workflows, (3) product quality/settings/compatibility, and (4) release candidate and production verification.
- **Rationale:** The previous package portfolio mixed architecture, product features, governance, cleanup, and release tasks into many separate units. Grouping work by user-visible outcomes and dependencies reduces sequencing overhead while preserving data-safety and verification gates.
- **Consequences:** The phase plan and checklist become the authoritative execution sequence. Historical package IDs remain traceability references, not mandatory standalone work packages. Revalidate old findings against current source; close work already satisfied; defer speculative cleanup. Reforecast timing only after the Phase 0 audit. Awwab remains deferred.
- **Source:** `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`, `docs/PHASE_EXECUTION_CHECKLIST.md`


## D-009 — Capability references and Node identity (2026-12-03)

- **Status:** Accepted; reconciles the existing product/architecture contract.
- **Decision:** A capability is a reusable behavior definition, distinct from a Node, Page, tool implementation, and operational record. A Node may reference supported capabilities through its `capabilities` and `capabilityConfig` fields. A capability reference does not make the capability and Node the same entity.
- **Rationale:** The PRD and architecture allow Nodes to support capabilities; the module registry says capabilities can attach to Nodes; current Node documents persist capability references. The contrary sentence in `rules.md` was a documentation conflict.
- **Consequences:** Keep capability definitions, Node identity, Page placements, tool runtime, and operational records as separate concepts with explicit ownership. No data migration is implied.
- **Source:** `prd.md`, `architecture.md`, `src/modules/registry.js`, `src/data/nodes.js`, `rules.md`.


## D-010 — Retry-safe imports and complete user backups (2026-12-03)

- **Status:** Accepted
- **Decision:** Every legacy import must be idempotent at the source-record level, not merely guarded by a final completion marker. Reuse a matching earlier imported record when possible; use deterministic target IDs for new imports. Keep source records until an independently approved retirement. User backups must use an explicit tested inventory of all current and compatibility data families, including configuration documents and nested Node history/value data.
- **Rationale:** A failure midway through a migration previously left imported records without a completion marker, so retrying with auto-generated IDs could duplicate data. The existing backup omitted persisted legacy data and global Tool settings.
- **Consequences:** Add failure/retry coverage and a manifest test to the regular test gate. A green export test does not prove restore/recovery; conduct a safe-account rehearsal before claiming recoverability.
- **Source:** `docs/PHASE0_SOURCE_AUDIT.md`, `src/data/legacyMigration.js`, `src/data/export.js`, `src/data/exportManifest.js`.


## D-011 — Additive, idempotent JSON backup restore (2026-12-03)

- **Status:** Accepted
- **Decision:** Restoring a FocusOS v2 or v3 JSON backup may create missing documents under the authenticated user's data tree, but it must never overwrite or delete existing documents. Version 2 is a legacy partial inventory and must display a warning; version 3 uses the complete manifest. Existing IDs are skipped. Restore operations are transaction-bounded and safe to retry after partial failure.
- **Rationale:** A recovery feature must not turn a backup into an accidental destructive import. Users need a predictable way to recover missing records while preserving current work.
- **Consequences:** Validate the backup manifest and document IDs before writing; restore only manifest-owned paths; include Node values/activity subcollections; report added/skipped counts; keep a safe-account restore rehearsal as a separate release gate.
- **Source:** architecture.md, src/data/restore.js

## D-012 — Sequential phase execution (2026-12-06)

- **Status:** Superseded by D-013 on 2026-12-08; its no-parallel-phases rule is retained and strengthened
- **Decision:** Complete and verify Phase 2 in full before starting Phase 3 implementation. Phase 2 is executed in dependency order: 2A (Pages/Nodes/Tools/Tasks), 2B (Calendar/Reminders/Timetables), 2C (Focus/Habits/Goals/Fitness/Study-Work), then 2D (Dashboard/cross-feature integration). Phase 3 remains queued until the Phase 2 exit gate is satisfied.
- **Rationale:** The owner explicitly requested completion of Phase 2 followed by Phase 3. Parallel phase implementation diluted focus and made phase-level closure unclear.
- **Consequences:** Do not add Phase 3 feature work while any Phase 2 acceptance item remains open. Existing partial Phase 3 code already present on PR #91 is frozen and may be reconciled after Phase 2 closes. Each Phase 2 package must be implemented, verified, documented and accepted before proceeding to the next package.
- **Source:** Owner direction in the 2026-12-06 FocusOS project conversation; `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md`, `docs/PHASE_EXECUTION_CHECKLIST.md`



## D-013 — Layered, dependency-ordered product development (2026-12-08)

- **Status:** Accepted
- **Decision:** Replace the feature-package execution order with a sequential product-layer roadmap: (0) product definition and repository audit, (1) architecture and engineering contracts, (2) UX and information architecture, (3) UI/design system, (4) frontend foundation, (5) authentication/identity, (6) database/backend, (7) core Pages/Nodes/Tools platform, (8) feature modules, (9) Dashboard/cross-feature integration, (10) product-wide quality, and (11) release/production readiness.
- **Rationale:** Repeatedly completing feature packages caused shared files and foundational contracts to be revisited across phases. Stabilising product scope, architecture, UX, UI and platform dependencies first reduces rework and prevents feature implementations from diverging.
- **Consequences:** Phase 0 is the only active phase until its exit gate passes. No dependent implementation phases run in parallel. The previous Phase 0–4 percentages and execution order are historical and must not be reused. Existing code is audited and allocated to the new phases; it is not automatically rebuilt or accepted.
- **Source:** Owner direction in the 2026-12-08 FocusOS project conversation; docs/MASTER_DEVELOPMENT_ROADMAP.md.

## D-014 — One primary owner phase per file; freeze after acceptance (2026-12-08)

- **Status:** Accepted
- **Decision:** Every audited file has one primary owner phase in docs/FILE_OWNERSHIP_MATRIX.md. The owner phase is responsible for its planned structural/behavioral changes and for stabilising the file's contract. After the phase passes acceptance, the file is frozen against incidental changes.
- **Rationale:** Repeated edits to shared files across feature phases increase regression risk, blur ownership and make it difficult to know when a foundation is stable.
- **Consequences:** New files are assigned before or in the same change that creates them. A frozen file may be reopened only for a reproduced defect, security/data-integrity issue or approved contract change; the reason, affected dependants, regression tests and re-freeze decision must be recorded. This is a primary-owner rule, not an absolute ban on necessary fixes.
- **Source:** Owner direction in the 2026-12-08 FocusOS project conversation; docs/FILE_OWNERSHIP_MATRIX.md.


## D-015 — Node deletion and retention policy (2026-12-08)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** Whether Nodes remain archive/restore-only, gain a 30-day Trash lifecycle, or support another explicit deletion policy.
- **Current implementation:** Node archive/restore exists; there is no permanent-delete operation or Node Trash flow. Node values and activity are stored in nested subcollections, and operational records may reference Nodes.
- **Proposed interim safeguard:** Keep Nodes archive/restore-only. Do not add permanent deletion or recursive cleanup until the owner approves the retention and recovery contract.
- **Alternatives and trade-offs:** Archive-only preserves history but can accumulate unused Nodes; Trash supports recovery but requires recursive descendant and reference handling; permanent deletion is simpler for users but risks destroying Node history and dangling linked records.
- **Required consequences if deletion is approved:** Define descendant behavior, Node values/activity subcollections, Activity/Dashboard references, backup/restore, recovery and retention before Phase 7 implementation.
- **Source:** AUD-027 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `prd.md` §5.2.

## D-016 — Task recurrence and reminder delivery semantics (2026-12-08)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** Separate recurrence from reminders. The current Task control labeled “Reminder” actually configures completion-driven recurrence; Habit reminder time is stored/displayed but no notification is delivered.
- **Proposed interim direction:** Rename the Task control to “Repeat” and reserve “Reminder” for a behavior that actually alerts the user. Decide whether Task/Habit reminders are display-only preferred times, in-app alerts while FocusOS is open, or device notifications.
- **Alternatives and trade-offs:** Display-only preferences are simple but must be labeled honestly; in-app alerts need an active-session scheduler; device notifications require permission, scheduling, offline behavior and potentially additional Firebase infrastructure.
- **Required consequences:** Update PRD/Product Direction, define permissions and delivery semantics, and add tests before advertising reminders as functional.
- **Source:** AUD-034 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `PRODUCT_DIRECTION.md`.

## D-017 — Navigation visibility for child Pages with hidden ancestors (2026-12-08)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** How a child Page configured for primary navigation behaves when its parent Page is hidden from navigation.
- **Proposed direction:** A child with `showInNavigation = true` should remain discoverable by being promoted to the nearest visible ancestor or root level while retaining its actual `parentId`. This matches the Page editor's promise that a visible Page appears alongside the fixed system areas.
- **Alternative:** Require every ancestor to be visible and make the child visibility control inherit/reflect that constraint. This preserves strict tree navigation but must not silently accept an ineffective visible setting.
- **Required consequences:** Implement the chosen rule in Sidebar and Page editor, including search, active state and Dashboard-pinned children; add authenticated browser tests.
- **Source:** AUD-032 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `PRODUCT_DIRECTION.md`.


## D-018 — Legacy specialist route retirement and compatibility policy (2026-12-08)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** What happens to legacy `/habits`, `/pomodoro`, `/exercise`, `/study` and `/timetables` routes after their data is migrated or replaced by Pages/Tools.
- **Proposed direction:** Redirect overlapping routes to their new Tool equivalents only after the corresponding migration is validated; until then, use a read-only compatibility surface or clear migration warning. Preserve legacy source collections in backup/export.
- **Alternatives and trade-offs:** Keep routes writable with explicit bidirectional synchronization (higher complexity); keep them as separate supported products (duplicate data model and UX); retire them with redirects after verified migration (simpler but requires a careful compatibility window).
- **Required consequences:** Define per-route destination, migration completion state, source retention and rollback. Study and Timetables require explicit separate dispositions.
- **Source:** AUD-037/AUD-038 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `PRODUCT_DIRECTION.md`.

## D-019 — Study namespace migration into universal Nodes (2026-12-08)

- **Status:** Proposed — architecture decision required in Phase 1/7
- **Decision under consideration:** Whether legacy Study Nodes should be migrated from `moduleKey: "study"` into the universal `core` Node namespace.
- **Proposed direction:** Treat the Study data as Nodes in the universal hierarchy and expose Study/Work as a capability/surface over those Nodes, not as a parallel Node namespace. Preserve existing Node IDs, parent hierarchy, fields, values, activity and external references during migration.
- **Alternative:** Keep `study` as a permanent namespace with an explicit product reason and a unified Node browser that can manage both namespaces.
- **Required consequences:** Add an idempotent migration with source/target reconciliation and backup verification; do not remove the legacy namespace until every existing Study record is accessible in the approved universal surface.
- **Source:** AUD-038 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `src/modules/registry.js` and `src/data/legacyMigration.js`.


## D-020 — First-run default timezone policy (2026-12-09)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** Whether a new FocusOS account should default to the device-detected timezone, fixed Asia/Kolkata, or require an explicit onboarding choice.
- **Current implementation:** `DEFAULT_PREFERENCES.timeZone` uses the device-resolved timezone and falls back to Asia/Kolkata only when detection is unavailable.
- **Conflicting product record:** The product architecture blueprint and project memory state Asia/Kolkata as the default, while the blueprint also says FocusOS must not assume a particular timezone.
- **Recommended direction for consideration:** Use the device timezone for new accounts, persist any explicit user selection, and never change an existing saved timezone automatically. This is consistent with a multi-region product, but the owner must approve it.
- **Alternatives and trade-offs:** Fixed Asia/Kolkata provides a consistent India-first default but is surprising for users elsewhere; explicit onboarding avoids assumptions but adds setup friction.
- **Required consequences:** Align `prd.md`, `architecture.md`, the product blueprint, `preferences.js`, onboarding copy and timezone tests. Do not migrate or overwrite existing users' saved timezone preferences.
- **Source:** AUD-052; `docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md`, `src/lib/preferences.js`, `memory.md`.

## D-021 — Localization scope and partial-language release policy (2026-12-09)

- **Status:** Proposed — owner decision required before Phase 0 exit
- **Decision under consideration:** Whether the first production release requires full translation and RTL verification for all six listed languages, or whether English is the only fully supported language while other options remain explicitly marked partial.
- **Current implementation:** English, Urdu, Hindi, Arabic, Telugu and Bengali are selectable. The shared translation catalogue currently contains only a small set of common labels per language; most feature copy falls back to English.
- **Recommended direction for consideration:** Keep the six options only if the UI visibly labels partial translations and states the limitation; do not claim full language support until every user-facing string and RTL layout passes coverage.
- **Alternatives and trade-offs:** Narrow the first release to English for stronger consistency, or delay release until all six languages are complete and verified.
- **Required consequences:** Align the PRD, design standard, language selector, translation catalogue, RTL layout and automated string-coverage tests. The selector must never hide partial status.
- **Source:** AUD-051; `src/lib/i18n.js`, `src/components/SystemPreferences.jsx`, `design.md`.


## D-022 — Page capability and Tool View dual-surface semantics (2026-12-13)

- **Status:** Proposed — owner decision required before Phase 0 exit.
- **Decision under consideration:** Whether a Page may enable a built-in capability and also place a Tool View for the same underlying feature key, producing two separate Page surfaces for the same record family.
- **Observed implementation:** The built-in `CAPABILITIES` and `TOOL_DEFINITIONS` registries overlap. `Pages.jsx` stores Page capabilities and Tool View placements separately; `UserPage.jsx` renders capability navigation and Tool View placements separately through the shared runtime. The same key can therefore appear in both forms on one Page.
- **Options:** (1) Allow both intentionally, with clear user-facing explanations and distinct purpose/configuration; (2) prevent duplicate same-key surfaces and make the Tool View the configurable Page presentation; or (3) define capability sections as the default Page surface and allow Tool Views only for additional, explicitly distinct views.
- **Constraints:** Do not duplicate underlying records. Standalone Tools and Page-embedded Tool Views must retain shared record identity; view configuration must remain independent. The Page creation feature checklist must remain understandable and must not create duplicate UI unexpectedly.
- **Required consequences:** Update PRD, architecture, design and Page Builder/runtime behavior; add acceptance tests for same-key capability plus Tool View, duplicate placement, record identity and independent view configuration.
- **Source:** Requirements-to-code-to-test traceability in `docs/CONTINUOUS_PRODUCT_AUDIT.md` (Tool catalog and capability contracts); D-003, D-006, D-009; `src/modules/capabilities.js`, `src/tools/registry.js`, `src/pages/Pages.jsx`, `src/pages/UserPage.jsx`.


## D-023 — Primary Hijri calendar support in the first release (2026-12-13)

- **Status:** Proposed — owner decision required before Phase 0 exit.
- **Decision under consideration:** Should FocusOS support a true Hijri primary month grid in the first release, or should the Calendar remain a Gregorian month grid with optional secondary Hijri dates?
- **Observed implementation:** Onboarding and Settings allow `calendarSystem = "hijri"`, but `Calendar.jsx` still constructs Gregorian month cells and changes only the month label. The selected primary system is therefore not honored (AUD-086).
- **Options:** (1) Implement a complete Hijri month grid for the supported Tabular and Umm al-Qura methods, including month lengths, month navigation, selected-day mapping and timezone-safe date keys; or (2) remove/disable the primary-Hijri selector until that behavior is implemented, retaining secondary Hijri display on Gregorian dates.
- **Constraints:** Do not present a preference as supported when the UI does not honor it. Date keys, event associations, reminders and existing saved preferences must remain stable across any calendar-system change.
- **Required consequences:** Align PRD, design, onboarding, Settings and Calendar; add deterministic tests for both methods, month boundaries, leap years, selected-day mapping, timezone transitions and secondary-date display.
- **Source:** AUD-086 in `docs/CONTINUOUS_PRODUCT_AUDIT.md`; `src/pages/Calendar.jsx`, `src/lib/hijri.js`, `src/components/SystemPreferences.jsx`, `src/pages/ProfileSetup.jsx`.
