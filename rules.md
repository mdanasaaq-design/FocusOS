# FocusOS — Rules

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


## Rule Authority

- Follow `AGENTS.md` for repository workflow, documentation maintenance, verification, and completion reporting.
- This file defines FocusOS-specific product, data, capability, UI, and deployment rules.
- `architecture.md` governs technical contracts; `prd.md` governs intended behavior; `design.md` governs UI/UX rules.
- `PROJECT_STATUS.md` records current priorities, and `CURRENT_VERIFICATION.md` records observed evidence.
- If documents disagree, stop and reconcile them in the same change rather than choosing the easiest interpretation. Preserve user-approved decisions and data safety.


## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.

## 1. Product Rules

1. FocusOS is a universal configurable operating system.
2. Do not add hard-coded student, college, work, health, finance, or religious categories as mandatory product structure.
3. User-created workspaces use the Page model; general-purpose organizational entities use the Node model. Do not assume every user-created object is a Node or conflate Page and Node hierarchies.
4. The fixed system areas are Dashboard, Pages, Calendar, and Settings in the current product UI.
5. Examples are not requirements and must not become hidden defaults.
6. The user defines hierarchy, naming, grouping, visibility, and workflow.
7. Capabilities are distinct concepts from Nodes, but a Node may reference supported capabilities. A capability reference does not change Node identity or merge the Page, Node, capability, tool, and record models.
8. Views must remain separate from data and behavior.

## 2. Data Rules

1. Preserve real user history.
2. Never replace persistent records with temporary UI-only state.
3. Never perform destructive migrations without explicit approval.
4. Prefer additive schema changes.
5. Normalize missing values safely.
6. Validate data before writing to Firestore.
7. Firestore rules must enforce owner-only access.
8. Do not expose secrets or commit `.env` files. Ignore `.env*` by default and allow only the safe `.env.example` template.
9. `VITE_*` values are embedded in the browser bundle and may contain only public Firebase Web configuration, never service-account credentials or server secrets.
10. Persist date-only values as canonical Gregorian `YYYY-MM-DD` keys interpreted in the configured IANA timezone; do not use host-local midnight or UTC timestamps as date-only identity.

## 3. Development Rules

- Supported Node.js runtime: `>=22.12.0 <25`; use Node 24 for primary local/CI verification.
- Initialize one Firebase default app and reuse it during Vite HMR; emulator connections require the explicit emulator flag and must not be enabled in production.
- GitHub Actions workflows must declare least-privilege token permissions. CI and read-only smoke jobs use contents: read; grant job-scoped write/OIDC permissions only for a documented requirement.
- Preserve inward, acyclic dependencies: presentation → application → domain/data contracts → infrastructure; domain modules must not import React, Firebase SDKs or browser globals.

1. Inspect existing code before changing it.
2. Make the smallest safe change that satisfies the requirement.
3. Reuse existing utilities and domain functions when possible.
4. Do not duplicate business logic across components.
5. Keep pure business logic outside React components.
6. Avoid broad rewrites when an incremental migration is safer.
7. Do not delete legacy functionality until replacement behavior is verified.
8. Use meaningful commit messages.
9. Verify changes with a build and relevant tests before deployment.
10. Update project documentation when architecture or decisions change.

## 4. UI Rules

1. UI must be configurable where the product requirement says it is configurable.
2. Do not assume English, Gregorian calendar, a particular time zone, or a particular greeting.
3. Accessibility is a first-class requirement.
4. Avoid visual clutter and unexplained controls.
5. The Dashboard homepage is a viewer by default; editing belongs in Settings or an explicit editor mode.
6. Sidebar entries are navigation choices, not automatic representations of every Node.
7. Preserve user-entered values during editing and validation errors.

## 5. Capability Rules

1. A capability describes behavior, not identity.
2. Capability configuration must be validated.
3. User-created capabilities must not execute arbitrary untrusted code.
4. Built-in capabilities must be registered through a controlled registry.
5. Capability keys should remain stable after release.
6. Capability data must have clear ownership and lifecycle rules.

## 6. Page Rules

1. Pages are user-facing workspaces; Nodes are general-purpose organizational entities. They have separate hierarchies and must not be treated as interchangeable.
2. Page hierarchy and Page navigation visibility are separate concerns.
3. Creating a Page must not automatically require a sidebar entry.
4. Page behavior is configured through fields, capabilities, capability configuration and presentation settings.
5. The Pages area (`/pages`) is the sole Page Builder (formerly called Workspace; `/workspace` only redirects) and owns Page creation, hierarchy, identity, fields, capabilities, Tool Views and Page presentation/navigation settings. Settings owns account-wide preferences, Dashboard layouts/widgets, backup/restore and system-wide configuration; it must not duplicate Page editing. Page Detail is the runtime surface.
6. Do not create product categories by treating parent Pages as predefined life areas.

## 7. Collaboration Rules

1. ChatGPT is the primary FocusOS product, architecture, engineering, and GitHub owner. It inspects, implements, tests, reviews, documents, and publishes changes through authorized repository tools.
2. Claude provides documentation, suggestions, and independent reviews; Claude is not the implementation owner in the current workflow.
3. Perplexity provides technical research when external evidence materially improves a decision.
4. The user is the product owner and final approver for product-direction changes, production deployment, production-data operations, and irreversible/security-sensitive decisions.
5. Do not use Antigravity in the FocusOS workflow.
6. Record approved scope and durable decisions in the task and decision documents.
7. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` as the sole active sequential phase order; use `docs/FILE_OWNERSHIP_MATRIX.md` for file ownership and freeze rules. The old [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md) are historical only.
8. Do not have agents edit the same files concurrently; ChatGPT owns integration and the final GitHub diff.

## 8. Deployment Rules

1. Run the production build before deployment.
2. Deploy only after reviewing changed files.
3. Deploy Firestore rules separately when they change.
4. Verify authentication, protected routes, dashboard rendering, and data persistence after deployment.
5. Record deployment-related failures and resolutions in project memory or tracking documents.


## 9. Sequential development and file ownership

- Follow docs/MASTER_DEVELOPMENT_ROADMAP.md as the only active phase order.
- Phase 0 audit and product-scope reconciliation must pass before new implementation phases begin.
- Never implement dependent phases in parallel.
- Every tracked file has one primary owner phase in docs/FILE_OWNERSHIP_MATRIX.md. Assign new files before creating them.
- Freeze a file after its owner phase passes acceptance. Reopen only for a reproduced defect, security/data-integrity issue or approved contract change, with a documented reason and regression test.
- Do not edit shared files merely because a feature needs a quick change. First use the stable contract or add a feature-specific module owned by the active phase.
- Each feature must pass Engineering, Product and Experience acceptance. Code presence, a passing build or a green partial test suite is not sufficient.
- Keep old phase documents as historical records; do not revive their percentages or execution order.

## 10. Guided content, assistant and costs

- Guided experiences are opt-in; never force life domains, prescriptions, social mechanics or gamification. Use reviewed original/licensed instructional media and accessible text/reduced-motion fallbacks.
- Awwab is optional; read minimal explicitly approved data, treat outputs as untrusted, validate commands, preview/write only confirmed actions; history, undo and quota-safe fallback are required. No direct privileged database access; no AI provider secrets in browser.
- Keep the base app functional without any external AI. No billing/account upgrade, new paid infrastructure or production operation without separate owner authorization.
- V1 is a private, scoped beta target conditional on tests. Do not represent planned features, animation, alerts, AI, native support or full release as implemented.

## Visual and documentation quality

Every user-facing feature inherits the shared component contract, semantic palette, type scale, restrained motion and accessible states in `docs/UI_DESIGN_SYSTEM.md`. Distinctive editorial design is intentional, not decoration. Do not invent local buttons, AI-dashboard gradients, duplicate pages, or silent loading/success states. Instructional animation must teach a real action and offer static/text alternatives. Archived documentation is pinned in [Git history at bc3f50b](https://github.com/mdanasaaq-design/FocusOS/tree/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0); it is not active implementation guidance.
