# FocusOS — Product and Architecture Blueprint

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


**Status:** Reconciled to the accepted product, architecture and first-release decisions  
**Last reconciled:** 2026-12-26  
**Authority:** `prd.md`, `PRODUCT_DIRECTION.md`, `architecture.md`, `design.md`, `docs/DECISIONS.md` and `docs/MASTER_DEVELOPMENT_ROADMAP.md`.

This document is a product/system blueprint, not proof that every described workflow is implemented or verified. Implementation status and evidence belong in `PROJECT_STATUS.md` and `CURRENT_VERIFICATION.md`.

This document replaces an older aspirational blueprint that treated all user-created objects as Nodes and described Settings as a universal system builder. Those assumptions conflict with accepted D-002 and the Phase 2 Page/Settings ownership contracts and are not authoritative. The earlier text remains in Git history and its non-conflicting intent is retained in the canonical PRD, architecture, UX and UI design documents. In particular:

- User-defined hierarchy and general-purpose organizational entities remain in the Node model; Pages are a separate user-facing workspace hierarchy.
- Reusable capabilities, custom fields, shared records and multiple presentation surfaces remain governed by `prd.md`, `architecture.md` and `design.md`.
- Dashboard configuration and greeting behavior remain in the PRD and Settings UX contract; the Dashboard is not a second source of truth.
- Calendar, locale, timezone, Gregorian-primary/secondary-Hijri and accessibility requirements remain in the PRD, decisions and UX/UI documents. Aspirational primary-Hijri selection is not a first-release requirement under D-023.
- Settings owns global preferences, Dashboard configuration and data management; Pages owns Page creation, hierarchy, fields, capabilities, Tool Views and Page lifecycle.

## 1. Product definition and boundaries

FocusOS is a configurable Personal Operating System. It provides reusable structures and capabilities while allowing the user to define their own Pages, Nodes, workflows and preferences.

> **FocusOS provides the tools; the user builds their own FocusOS.**

The initial product is designed for one account owner. The product must not assume a student, profession, lifestyle, culture, language, religion or fixed productivity method. User-defined organization must remain possible without hard-coded life categories.

Awwab, AI chat, voice assistance, autonomous planning, multi-user collaboration and an unrestricted automation/plugin runtime are outside the current FocusOS foundation scope. They may be reconsidered only after stable, permission-checked domain interfaces exist.

## 2. Fixed system areas and navigation

The four fixed system areas are:

1. **Dashboard** — an action-oriented, configurable overview; not the source of truth for the records it displays.
2. **Pages** — the sole Page Builder and user-facing workspace/runtime surface.
3. **Calendar** — a cross-cutting view of supported events and deadlines.
4. **Settings** — account-wide preferences, Dashboard configuration, data management and system configuration.

Standalone Tools are discovered through the Tool Launcher. A Tool may also be presented inside a Page through a Tool View. User-created Pages may be exposed in navigation according to Page visibility configuration. Legacy routes remain compatibility surfaces until replacement and data-preservation criteria are met.

## 3. Core domain model — keep identities distinct

### Page

A Page is a user-facing workspace with its own Page hierarchy. It owns Page identity, Page configuration, Page-level fields, capability/Tool View placements and navigation presentation. Pages organize the user's work; they do not automatically own every record displayed within them.

### Node

A Node is a general-purpose user-defined organizational entity with its own independent Node hierarchy, identity, fields, values, activity/history, relationships and lifecycle. Nodes are not Pages, and Page parentage must never be used as Node parentage. The universal `core` namespace is the intended Study/Work destination; legacy `study` data remains compatibility data until the preservation-first Phase 7 migration is accepted.

### Capability

A Capability describes behavior or functionality that may be supported by a Node or Page workflow. Capability definitions/configuration are not themselves operational records and must not be conflated with navigation modules or Tool identity.

### Tool and Tool View

A Tool is a reusable application surface. It can run standalone or as a Page-embedded Tool View. A Tool View is presentation/configuration context, not a second owner or duplicate copy of the underlying records. Same-key duplicate surfaces on one Page are prohibited under D-022.

### Operational record and Activity

Tasks, events, check-ins, sessions, measurements and other domain records retain their own stable identity and ownership. They may be referenced or presented by multiple surfaces without being duplicated. Activity/history is persistent data where the domain contract requires it; removing a UI surface must not silently erase history.

### Configuration

Configuration controls preferences, capability behavior, Tool defaults, Page placements, Dashboard layout and view presentation. Global preferences have one authoritative owner/editor; Page-specific configuration belongs to Pages; Dashboard configuration belongs to Settings.

## 4. System layers and dependency direction

The accepted architecture is layered and incremental:

1. **Presentation:** React pages, components, routes, forms and accessible interaction states.
2. **Application:** orchestration, workflows, retry/idempotency, subscriptions and use-case coordination.
3. **Domain:** pure Page/Node hierarchy, lifecycle, validation, date, recurrence and progress rules.
4. **Data:** repositories, compatibility adapters, query boundaries, export/restore and migration.
5. **Infrastructure:** Firebase Auth, Firestore, Hosting, emulator integration and environment configuration.

Dependencies point inward. Domain modules must not depend on React, Firebase SDKs or browser globals. Existing modules and contracts are reused; this is not permission for a wholesale folder or architecture rewrite.

## 5. Persistence, identity and safety contracts

- Firebase Authentication UID is the owner identity.
- All private Firestore data remains under `users/{uid}/...`; rules enforce UID equality server-side.
- No user may read or mutate another owner's records.
- Page and Node hierarchies remain independent.
- Moves, archive, restore and deletion preserve associations and lifecycle invariants.
- Mutations that may be retried use stable operation identity/idempotency where required.
- Reads distinguish loading, ready-with-data, ready-empty and failed. A failed read is not an empty state.
- Mutations distinguish submitting, acknowledged success and failure. Do not display success before persistence acknowledgement.
- Backups use an explicit manifest, preserve compatibility families and Node nested values/activity, and restore additively without overwriting or deleting existing records.
- Migrations are versioned, validated, idempotent, preservation-first and recoverable. Legacy sources remain until migration acceptance and explicit retirement approval.
- Firestore rules, production data and deployed infrastructure are not changed as incidental cleanup.

## 6. First-release product scope

The current foundation includes:
- Owner authentication, account recovery and onboarding.
- Pages, independent Nodes, capabilities, Tools and Tool Views.
- Dashboard and cross-feature presentation.
- Calendar, events, task deadlines and supported date/time preferences.
- Tasks, Focus Sessions/Timer, Habits, Goals, Workouts, Measurements and Analytics, with completion and persistence varying by feature.
- Settings, account-wide preferences, Dashboard configuration and backup/restore.
- English as the fully supported first-release language; other available languages must be identified as partial.
- Gregorian primary Calendar grid with optional secondary Hijri display. Primary Hijri selection is not available until a real Hijri grid is implemented and verified.
- Reminder-time metadata must not be described as delivered notifications unless an actual delivery service is implemented and verified.
- Timetables and older specialist routes remain non-primary compatibility surfaces under D-018.

The authoritative requirements and acceptance criteria are in `prd.md`; workflow detail is in `PRODUCT_DIRECTION.md` and `design.md`.

## 7. Critical end-to-end workflows

1. **Account:** sign up/sign in → profile setup → required profile/config/first-Page writes → protected application. Completion is reported only after required persistence succeeds.
2. **Page:** create a blank or configured Page → configure its identity/hierarchy/capabilities/Tool Views → navigate to it → preserve its data and context through refresh and account changes.
3. **Node:** create and organize Nodes independently of Pages → edit typed fields/values → archive/restore according to D-015 → preserve values, history and relationships.
4. **Tool:** launch a standalone Tool or open its Page Tool View → use the same underlying records → preserve scope and identity across surfaces.
5. **Calendar/Tasks:** create and edit supported events/deadlines → apply date-only, timezone and recurrence contracts → show truthful loading, empty, error and save states.
6. **Dashboard:** configure layout in Settings → render cross-feature information without duplicate records → handle stale references, failed reads and empty data distinctly.
7. **Backup/recovery:** export manifest-covered user data → inspect backup → additive restore → report added/skipped/errors → safely retry without overwriting current records.

Each workflow needs normal-path, boundary, permission, failure, retry and recovery tests appropriate to its risk.

## 8. UX, UI and accessibility

- The UX authority is `design.md`; route and user-flow inventory is `docs/FOCUSOS_SITE_MAP.md`.
- The visual authority is `docs/UI_DESIGN_SYSTEM.md`.
- Pages is the only Page Builder. Settings must not duplicate Page editing or Trash management.
- Use consistent terminology and progressive disclosure; avoid exposing internal schema concepts.
- Every async surface must distinguish loading, empty, failure and retry.
- Destructive actions must explain scope, consequences and reversibility.
- Support keyboard operation, visible focus, semantic labels, screen readers, touch targets, responsive layouts and reduced motion.
- WCAG 2.2 AA is the target; full conformance is not claimed without testing.
- Do not claim visual verification unless the application was actually run and inspected.

## 9. Delivery dependencies and acceptance

The active phase order is defined only by `docs/MASTER_DEVELOPMENT_ROADMAP.md`:

- Phases 0–3: accepted and complete.
- Phase 4: parked by product-owner direction; not complete and not a prerequisite.
- Phase 5: accepted and verified.
- Phase 6: next — database/backend foundation.
- Phase 7: core platform and data integrity.
- Phase 8: product feature completion.
- Phase 9: Dashboard and cross-feature integration.
- Phase 10: remaining frontend, accessibility and quality hardening, including deferred Phase 4 presentation work.
- Phase 11: release and production readiness.

A phase passes only when its exact acceptance criteria are verified on the intended commit and its documentation is reconciled. A passing build, code presence, unmerged PR or partial CI suite is not sufficient.

## 10. Source-of-truth map

| Topic | Canonical document |
|---|---|
| Product vision, scope, requirements, acceptance | `prd.md` |
| User-facing behavior and feature direction | `PRODUCT_DIRECTION.md` |
| Domain, data, system layers and invariants | `architecture.md` |
| UX, navigation, interactions and accessibility | `design.md` |
| Routes and end-to-end surface inventory | `docs/FOCUSOS_SITE_MAP.md` |
| UI tokens and components | `docs/UI_DESIGN_SYSTEM.md` |
| Durable decisions | `docs/DECISIONS.md` |
| Stack and runtime constraints | `TECH_STACK.md` |
| Firestore collection inventory, indexes and persistence contracts | `docs/DATABASE_SCHEMA.md` |
| Environment, release and rollback boundaries | `DEPLOYMENT.md` |
| Phase order and exit gates | `docs/MASTER_DEVELOPMENT_ROADMAP.md` |
| File ownership and freeze policy | `docs/FILE_OWNERSHIP_MATRIX.md` |
| Audit findings and traceability | `docs/CONTINUOUS_PRODUCT_AUDIT.md` |
| Current state and next task | `PROJECT_STATUS.md`, `tasks.md` |
| Actual verification evidence | `CURRENT_VERIFICATION.md` |

If these documents conflict, resolve the conflict against accepted owner decisions and current verified behavior before implementation.

## 11. Approved expanded north star and versions

The December 30 product direction extends the long-term vision beyond the original first-release boundary: optional career, study, time, fitness, yoga, care/wellbeing/health routines and any user-chosen Page, professionally designed instructional media and encouraging progress feedback, a unified Today loop, permission-controlled Awwab and later local/mobile ownership improvements. The earlier exclusions of AI, voice, guided media and sophisticated automation still apply to the foundation and V1; they are now explicitly planned after stable gates, not canceled. Keep Page/Node/Tool/record separation, four fixed system areas and configurable views. No scope change authorizes a rewrite or premature public deployment. See master roadmap V1–V4 and specialized specs.
