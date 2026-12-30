# FocusOS — Architecture and Product Decisions

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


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


## D-015 — Node deletion and retention policy (2026-12-21)

- **Status:** Accepted
- **Decision:** Nodes are archive/restore-only for the first release. FocusOS will not add a Node Trash or permanent-delete operation in the current product scope.
- **Rationale:** Node values, activity history, descendant relationships and operational records can depend on Node identity. Archive/restore provides a recoverable lifecycle without introducing a high-risk recursive deletion protocol before the broader Node contract is stable.
- **Consequences:** Archived Nodes remain persisted and included in backup/restore. UI must make archive/restore clear. Permanent deletion, recursive descendant handling and reference cleanup are deferred; no existing Node data is deleted. Revisit only with a documented retention need and complete recovery contract.
- **Source:** AUD-027; prd.md §5.2; architecture.md Node lifecycle contract.
## D-016 — Task recurrence and reminder delivery semantics (2026-12-21)

- **Status:** Accepted
- **Decision:** Recurrence and reminders are separate concepts. The Task control that creates the next task after completion is named **Repeat**, not Reminder. Task/Habit reminder times are optional preferred-time metadata only until a real delivery mechanism is implemented and verified; the product must not claim that they send notifications.
- **Rationale:** A recurrence rule changes task lifecycle, while a reminder alerts a person. Conflating them creates false expectations and hides the absence of notification delivery.
- **Consequences:** Update labels, help text and PRD terminology. Preserve existing stored values and interpret legacy recurrence fields compatibly. Notification delivery, permission prompts, scheduling, offline behavior and delivery history require a separate architecture/UX contract and tests before being advertised.
- **Source:** AUD-034; PRODUCT_DIRECTION.md; Task and Habit runtime.
## D-017 — Navigation visibility for child Pages with hidden ancestors (2026-12-21)

- **Status:** Accepted
- **Decision:** A child Page with showInNavigation = true remains discoverable even when its parent is hidden. It is promoted to the nearest visible navigation level (or root level) without changing its actual parentId or stored hierarchy.
- **Rationale:** A visibility setting must have an observable effect. Navigation presentation must not silently rewrite the user's Page structure.
- **Consequences:** Sidebar and Page search show the visible child as a first-class navigation item; breadcrumbs and Page hierarchy continue to reflect its real parent. Active state, Dashboard pinning and keyboard/search navigation must use the same rule. Add authenticated browser coverage.
- **Source:** AUD-032; PRODUCT_DIRECTION.md; Page hierarchy contract.
## D-018 — Legacy specialist route retirement and compatibility policy (2026-12-21)

- **Status:** Accepted
- **Decision:** Legacy routes are compatibility surfaces, not primary product navigation. Preserve each route and its data until its replacement workflow and any required migration are verified. Then redirect overlapping routes to the canonical Tool/Page destination without deleting source collections.
- **Per-route disposition:**
  - /habits: retain compatibility until the shared Habits Tool/View and legacy import are accepted; then redirect to the canonical Habits Tool.
  - /pomodoro: retain compatibility until Focus Sessions fully replace the legacy timer, including pause/resume/reset, history and legacy-session preservation; then redirect to Focus.
  - /exercise: retain compatibility until Workouts/Measurements provide equivalent verified workflows and preserve history; then redirect to the Fitness Tool.
  - /study: retain compatibility until Study/Work is available over the approved universal Node model and existing IDs, hierarchy, fields, values and activity are preserved; then redirect to the canonical surface.
  - /timetables: retain the current compatibility route and data, but do not promote it as a primary system area or expand it as a separate product until the UX phase defines its distinct role and Calendar integration. No destructive retirement or redirect is authorized by this decision.
- **Rationale:** Users must not lose access to existing records or working workflows before a replacement is real. Compatibility is safer than premature route removal.
- **Consequences:** Preserve all legacy data in backup/export. Route retirement is conditional on explicit acceptance tests and rollback readiness. No migration or deletion is implied by this decision.
- **Source:** AUD-037/AUD-038; PRODUCT_DIRECTION.md; legacy route and data contracts.
## D-019 — Study namespace migration into universal Nodes (2026-12-21)

- **Status:** Accepted
- **Decision:** Study/Work uses the universal Node hierarchy and the core namespace. The separate study namespace is a legacy compatibility source, not a permanent parallel Node model.
- **Rationale:** FocusOS must not maintain two competing general-purpose Node hierarchies for one user's organizational data. Study/Work is a capability/surface over Nodes, not a separate Node identity system.
- **Consequences:** Phase 7 owns the migration. Preserve stable Node IDs, parent relationships, path invariants, fields, dated values, activity/history, Page associations and external references. The migration must be idempotent, validated and recoverable; retain legacy source data and backup coverage until every record is verified in the universal hierarchy. Do not run a migration during Phase 0.
- **Source:** AUD-038; src/modules/registry.js; src/data/legacyMigration.js; architecture.md.


## D-020 — First-run default timezone policy (2026-12-21)

- **Status:** Accepted
- **Decision:** New accounts use the device-detected IANA timezone as the initial default, falling back to Asia/Kolkata only when detection is unavailable. An explicit user selection is persisted. Existing saved timezones are never automatically changed.
- **Rationale:** FocusOS is multi-region and should respect the user's actual local date/time without assuming a country. Device detection avoids unnecessary onboarding friction while retaining a deterministic fallback.
- **Consequences:** Align PRD, architecture, blueprint, onboarding and tests. Date-only calculations use the persisted configured timezone. Do not migrate existing accounts or overwrite saved preferences.
- **Source:** AUD-052; src/lib/preferences.js; architecture.md.
## D-021 — Localization scope and partial-language release policy (2026-12-21)

- **Status:** Accepted
- **Decision:** English is the only language claimed as fully supported for the first release. Keep Urdu, Hindi, Arabic, Telugu and Bengali selectable only while each is visibly marked **Partial translation** and the UI explains that untranslated feature copy falls back to English. Full language support is not a release prerequisite for the first release, but partial status must never be hidden. RTL support is not claimed complete until independently verified across all active surfaces.
- **Rationale:** Honest capability disclosure is preferable to either implying complete translation or blocking the product indefinitely on five unfinished catalogues.
- **Consequences:** Language selector, onboarding and Settings must show per-language status. Add string-coverage and RTL acceptance tests; do not claim full support until all user-facing strings and layout behavior pass.
- **Source:** AUD-051; src/lib/i18n.js; design.md.
## D-022 — Page capability and Tool View dual-surface semantics (2026-12-21)

- **Status:** Accepted
- **Decision:** A Page must not render the same built-in feature twice through both a same-key Page capability section and a Tool View placement. For record-oriented features with a Tool definition, the Tool View is the configurable Page presentation. A capability may remain attached to a Node as a reusable behavior reference, but it is not a second duplicate Page surface for the same feature key.
- **Rationale:** Duplicate same-key surfaces confuse users and create competing configuration while adding no data value. The shared-record contract remains unchanged.
- **Consequences:** Page Builder validation prevents same-key capability/Tool View duplication and duplicate placements. Standalone and embedded views continue to use the same stable records; each distinct Tool View keeps isolated presentation configuration. Update PRD, architecture and design and test duplicate prevention and shared identity.
- **Source:** D-003, D-006, D-009; Tool/capability traceability; Page Builder/runtime.
## D-023 — Primary Hijri calendar support in the first release (2026-12-21)

- **Status:** Accepted
- **Decision:** The first release uses the Gregorian month grid as the primary Calendar. Secondary Hijri dates may be displayed. The primary-Hijri selector is unavailable until a true Hijri month grid is implemented and verified for supported calculation methods.
- **Rationale:** A preference must not claim behavior the Calendar does not implement. A Gregorian grid with a Hijri month label is misleading.
- **Consequences:** Disable new selection of Hijri as the primary grid and explain the limitation. Existing saved preferences must not be silently overwritten; until the full grid exists, the effective displayed grid remains Gregorian with optional secondary Hijri dates. Preserve date keys and event associations. Add deterministic month-boundary, leap-year, timezone and selected-day tests before enabling primary Hijri.
- **Source:** AUD-086; src/pages/Calendar.jsx; src/lib/hijri.js.

## D-024 — Password recovery and email verification for first release (2026-12-21)

- **Status:** Accepted
- **Decision:** Password recovery is required for the first production release. Email verification is not a release prerequisite for the initial single-owner product.
- **Rationale:** Users must be able to regain access to their own persistent data without administrator intervention. Mandatory email verification adds onboarding friction without a current collaboration or public-content use case that justifies it.
- **Consequences:** Phase 5 implements Firebase password-reset email with generic, non-enumerating UI feedback, rate/error handling and browser coverage. Do not reveal whether an email address has an account. Email verification may be reconsidered before multi-user sharing or collaboration is introduced.
- **Source:** AUD-040; prd.md identity requirements; roadmap Phase 5.

## D-025 — Supported Node.js runtime range (2026-12-21)

- **Status:** Accepted
- **Decision:** FocusOS supports Node.js >=22.12.0 <25. Node 24 is the primary CI/runtime baseline; Node 22.12 or later remains supported for compatibility with the existing production-smoke workflow.
- **Rationale:** Vite 8 and the current toolchain require a modern Node release. A declared range prevents silent execution on unsupported runtimes while preserving the already configured Node 22 smoke environment.
- **Consequences:** Keep package.json and package-lock.json engine metadata aligned. CI must use a version inside this range. A future major Node runtime change requires a deliberate contract update and verification.
- **Source:** Phase 1 runtime audit; .github/workflows/ci.yml; .github/workflows/production-smoke.yml.

## D-026 — Canonical date-only key semantics (2026-12-21)

- **Status:** Accepted
- **Decision:** Persist date-only values as canonical Gregorian YYYY-MM-DD keys interpreted in the user's configured IANA timezone. They are not timestamps. Date-key arithmetic uses calendar-day ordinals independent of the host timezone and DST.
- **Rationale:** Date-only values represent user calendar days. Treating them as UTC instants or browser-local midnight causes off-by-one errors when the configured timezone differs from the device/CI timezone.
- **Consequences:** src/lib/dates.js is the shared contract for validation, shifting, comparison, day differences, date formatting, month-grid keys and timezone-aware greetings. Consumers pass the resolved timezone and use getMonthGrid().key; feature-owner phases migrate reminder recurrence, Calendar state, Hijri display and date-sensitive screens. Do not change existing stored date keys as part of this contract.
- **Source:** AUD-030; D-020; src/lib/dates.js.

## D-027 — Translation catalogue owns supported language keys (2026-12-21)

- **Status:** Accepted
- **Decision:** The translation catalogue in src/lib/i18n.js is the single source of truth for language keys accepted by preference normalization. English remains the only language claimed as fully supported in the first release; other selectable languages retain the partial-translation disclosure required by D-021.
- **Rationale:** A separately maintained language allow-list can reject languages that the UI actually exposes or silently accept keys without any translation catalogue.
- **Consequences:** Preference normalization derives supported keys from the catalogue. Translation completeness/status remains a user-facing Settings/onboarding responsibility and is not inferred from the existence of a catalogue entry.
- **Source:** D-021; src/lib/i18n.js; src/lib/preferences.js.

## D-028 — Idempotent Firebase default-app initialization (2026-12-21)

- **Status:** Accepted
- **Decision:** Reuse the existing Firebase default app when the module is evaluated again; connect Auth and Firestore emulators only when this module creates the default app and the explicit emulator flag is enabled.
- **Rationale:** Vite hot-module replacement can re-evaluate modules. Reinitializing the default Firebase app or reconnecting emulators can throw and interrupt the development session.
- **Consequences:** src/lib/firebase.js is the single app/client initialization boundary. Keep public Firebase Web configuration in VITE_FIREBASE_* variables only; server secrets never enter the client. Production deployment preflight must continue to reject emulator mode.
- **Source:** Phase 1 Firebase initialization review; src/lib/firebase.js; scripts/check-production-firebase-config.mjs.

## D-029 — Least-privilege GitHub Actions permissions (2026-12-21)

- **Status:** Accepted
- **Decision:** CI verification and the current read-only production smoke workflow declare explicit workflow-level permissions of contents: read. Do not grant write permissions unless a specific job demonstrates a requirement.
- **Rationale:** GitHub Actions' implicit token permissions are too broad to serve as a stable security contract. The current workflows do not need repository writes, deployments, package publishing or OIDC.
- **Consequences:** Phase 10 applies contents: read to ci.yml; Phase 11 applies contents: read to production-smoke.yml. A future OIDC deployment job may receive id-token: write at job scope only. Do not expose deployment credentials to fork-originated pull requests.
- **Source:** AUD-110; .github/workflows/ci.yml; .github/workflows/production-smoke.yml.

## D-030 — Inward, acyclic application dependency direction (2026-12-21)

- **Status:** Accepted
- **Decision:** Presentation depends on application use cases; application coordinates domain contracts and data interfaces; data implements persistence boundaries; infrastructure owns Firebase and runtime configuration. Domain modules remain framework-independent and do not import React, Firebase SDKs, browser globals or UI modules.
- **Rationale:** Explicit dependency direction prevents domain rules from becoming coupled to UI and Firestore implementation details, making core behavior deterministic, testable and replaceable.
- **Consequences:** Keep the dependency graph acyclic. Cross-cutting date/preference utilities remain pure. Existing violations are migrated only within their owning phases; no repository-wide rewrite is authorized by this decision.
- **Source:** architecture.md §6; Phase 1 architecture review.

## D-031 — Shared asynchronous, validation and recovery states (2026-12-21)

- **Status:** Accepted
- **Decision:** Reads distinguish loading, ready-with-data, ready-empty and failed. Mutations distinguish idle, submitting, acknowledged-success and failure. Read failures are not empty states; mutation success is not shown before persistence acknowledgement.
- **Rationale:** Conflating empty and failed reads hides data loss, while optimistic success after ambiguous writes can lead users to repeat actions and create duplicates.
- **Consequences:** Preserve valid drafts and cached data during recoverable read failures. Retry writes with the original stable operation ID. Keep validation actionable and accessible, and never expose secrets or private record contents in error messages/logs. UX/UI/frontend phases implement visual states against this contract.
- **Source:** architecture.md §7.17–7.19; D-010; D-011.


## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.


Phases 0–3 and Phase 5 are accepted and complete. Phase 4 remains parked by explicit product-owner direction; Phase 6 — Database and backend is next. This decision log retains durable decisions and does not replace PROJECT_STATUS.md, tasks.md or CURRENT_VERIFICATION.md.

## D-032 — Cross-life guided experiences without mandatory product categories (2026-12-30)
- **Status:** Accepted long-term product direction; implementation planned after stable foundation.
- **Decision:** Support career, education/learning, time management, fitness/yoga/exercise, sleep/wellness/personal care, routines and other owner-chosen use cases via configurable Pages, Tools and optional templates. Keep a blank Page option. Meaningful progress, supportive recovery, guided instruction and real daily value take precedence over forced gamification.
- **Consequences:** D-001/D-002/D-003/D-006 remain binding. Do not create duplicate specialist data models, mandatory domain routes or health diagnosis. Phase 12 owns guided implementation; see its spec.

## D-033 — Instructional media and purposeful UI motion (2026-12-30)
- **Status:** Accepted product direction; implementation planned.
- **Decision:** Use functional motion for UI; exercise, yoga and optional activity guides may use reviewed original/licensed instructional SVG/vector or optimized video assets. Support text/static fallback, playback controls, no autoplay audio, reduced-motion and accessible controls.
- **Consequences:** No unreviewed/generated exercise claims, unsafe/diagnostic personal recommendations, copyrighted content misuse, mandatory motion, manipulative engagement or new asset service/billing without review. Phase 12.

## D-034 — Retain core stack, add supporting pieces incrementally (2026-12-30)
- **Status:** Accepted direction.
- **Decision:** Preserve React/Vite/Tailwind/Firebase/Playwright and existing data/contracts. Evaluate gradual TypeScript for new typed boundaries, purposeful lightweight visuals and later PWA; no mass rewrite or paid infrastructure. Verify any new dependency/version/security/license and support with owner-phase tests.
- **Consequences:** TECH_STACK.md differentiates observed installed packages from proposed tools. Cloudflare Workers AI is the preferred free-tier candidate, not an activated service or guaranteed unlimited resource.

## D-035 — Awwab as optional permission-controlled assistant (2026-12-30)
- **Status:** Accepted long-term direction; planned Phase 13.
- **Decision:** Opt-in assistant above the validated domain/application layer, starting deterministic/read-only; later typed, previewed, user-approved proposals and reversible history. Bounded selected context, privacy, validated outputs, auth and quota fallback. No unrestricted database access or autonomous destructive action.
- **Consequences:** Isolated synthetic prototype requires explicit scope; no live inference, billing, account, or deployment change authorized. Follow Awwab spec. Core app remains fully useful without AI.

## D-036 — December 31 scoped personal beta and release chronology (2026-12-30)
- **Status:** Accepted target and planning direction; release itself not authorized or complete.
- **Decision:** Target useful private daily workflow by Dec 31; define must-haves, conditional acceptance and fallback in V1 spec. Continue core phases to a fully hardened production candidate, then guided experiences, assistant and future mobility/ownership. Date does not override acceptance, dependency order or deployment safety.
- **Consequences:** No restart of accepted phases 0–3/5; Phase 4 remains parked; Phase 6 is next. Main and old branches are not auto-merged. Owner must explicitly approve production operations. No unsupported percentage/feature-count claims.

## AUD-061 — Personal beta backup consistency (2026-12-31)

Under the owner's delegated decision authority, use free, best-effort client JSON export. Record start and finish, reject observed pending or cached reads, and ask users to pause editing across devices and repeat an export if records change. Independent reads cannot guarantee a common snapshot. Restore missing records only and allow safe retries. No billing, managed snapshot, PITR or production migration is authorized.

## Documentation retention and human-crafted product design — 2026-12-30

- **Owner decision:** maintain only essential and useful active documents; consolidate detail into canonical references. Retire eight superseded historical snapshots, with immutable links in README. No Git history is rewritten. Archived documentation is pinned in [Git history at bc3f50b](https://github.com/mdanasaaq-design/FocusOS/tree/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0); it is not active implementation guidance.
- **Owner decision:** FocusOS must feel like a professionally crafted, coherent human-designed product, with a complete component system, purposeful motion, and instructional guidance rather than templated AI aesthetics. The existing warm-neutral identity stays the starting point. `docs/UI_DESIGN_SYSTEM.md` defines exact target tokens and interaction states; `design.md` defines the screen composition; the guided specification defines instructional assets. Material rebranding, new dependencies or major architecture changes require an explicit proposal and approval.
- **Consequence:** phase boundaries remain intact; V1 checks the existing UI consistency, critical journeys and accessibility, and does not require building every future component.
