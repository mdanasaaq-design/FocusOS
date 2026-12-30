# FocusOS — Repository Working Rules

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


These rules apply to every person or agent making changes in this repository. Follow them before planning, editing, testing, committing, or reporting work.

## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.

## 1. Product and technical sources of truth

Use each document for one purpose:

- `README.md`: project overview, setup, current high-level capabilities, and entry points.
- `prd.md`: intended product behavior, user-facing requirements, and acceptance criteria.
- `architecture.md`: technical model, ownership boundaries, data contracts, invariants, and migration rules.
- `TECH_STACK.md`: accepted runtime/dependency stack, version constraints, CI environment and cost/operational boundaries.
- `docs/DATABASE_SCHEMA.md`: observed Firestore inventory, owner scope, relationships, indexes, backup and migration contracts.
- `DEPLOYMENT.md`: environment, release blockers, explicit deployment authorization and rollback boundaries.
- `design.md`: visual language, interaction behavior, navigation, responsive design, and accessibility expectations.
- `tasks.md`: ordered implementation backlog and task status.
- `CURRENT_VERIFICATION.md`: observed checks, CI evidence, deployment facts, known failures, and release gaps.
- `CHANGELOG.md`: meaningful user-visible or developer-relevant changes by release or change set.
- `docs/DECISIONS.md`: durable decisions, rationale, consequences, and superseded decisions.
- `AGENTS.md`: repository-wide working rules.
- `rules.md`: FocusOS-specific product, data, capability, UI, and deployment rules; read and follow alongside this file.
- `memory.md`: concise durable project context and approved decisions; reconcile it when product decisions change.
- `PROJECT_STATUS.md`: current work state and next priorities; update it before handing off work.
- `docs/MASTER_DEVELOPMENT_ROADMAP.md`: sole active sequential phase order, dependencies and exit gates.
- `docs/RELEASE_V1_2026-12-31.md`: scoped personal-beta milestone, deadline, go/no-go criteria and fallback.
- `docs/GUIDED_EXPERIENCES_SPEC.md` / `docs/AWWAB_ASSISTANT_SPEC.md`: future feature contracts, only implemented in their owner phases.
- `APP_BENCHMARK.md`: research evidence, not implementation authority.
- `docs/FILE_OWNERSHIP_MATRIX.md`: one primary owner phase per file and the freeze/reopen policy.
- `docs/CONTINUOUS_PRODUCT_AUDIT.md`: repository audit evidence, findings and review coverage.
- [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md): historical plans only; not active execution authorities.
- `CLAUDE.md`: Claude-specific instructions that supplement this contract. Treat stale project names, Firebase references, or architecture statements as documentation defects to reconcile, not as permission to violate current source-of-truth documents.

If a file is absent, create it only when it serves one of these purposes or fills a concrete documentation gap. Avoid duplicate documents that compete to define the same thing.

### Conflict resolution

1. Preserve user-approved product decisions unless the user changes them or evidence shows a safety/correctness issue.
2. `architecture.md` governs technical contracts; `prd.md` governs intended product behavior; `design.md` governs interaction and visual rules.
3. If these documents conflict, do not silently choose whichever is easiest to implement. Record the conflict, reconcile the relevant documents in the same change, and add a decision entry when the choice is durable.
4. Code describes current implementation, not necessarily intended behavior. Never infer that a requirement is implemented just because it is documented or named in code.
5. `CURRENT_VERIFICATION.md` records evidence only; it must never be used as a substitute for requirements or architecture.

## 2. Required workflow

1. Read docs/MASTER_DEVELOPMENT_ROADMAP.md and docs/FILE_OWNERSHIP_MATRIX.md, verify the active phase and file ownership, then inspect the current branch, recent changes, relevant source files, related tests and documentation before editing. Phase 0 audit must pass before new implementation phases begin.
2. Identify the user-visible goal, affected contracts, data risks, and acceptance criteria.
3. Make changes in a focused branch or pull request. Do not push directly to `main` unless the user explicitly authorizes direct-to-main changes and repository policy permits it.
4. Implement related work in coherent batches. Avoid unrelated refactors and repeated micro-commits.
5. Add or update tests for behavior changes and regression fixes.
6. Run the most relevant checks, then the full available verification suite for integrated changes.
7. Update all affected Markdown documents in the same change set.
8. Review the diff for accidental scope expansion, secrets, generated files, data loss, broken links, and inconsistent documentation.
9. Report the exact branch/PR/commit and distinguish completed work from unverified work.

Never claim a change was committed, pushed, tested, merged, or deployed unless tool output or repository evidence confirms it.

## 3. Documentation update triggers

Update documentation whenever the change affects its subject:

- Product behavior, user flows, or acceptance criteria → `prd.md`.
- Domain concepts, collection/schema contracts, ownership, lifecycle, permissions, migrations, or invariants → `architecture.md`.
- Navigation, layout, typography, visual tokens, interaction states, responsive behavior, or accessibility → `design.md`.
- Scope, priorities, dependencies, or task completion → `tasks.md`.
- Actual test results, CI status, observed bugs, release/deployment state, or remaining verification gaps → `CURRENT_VERIFICATION.md`.
- Meaningful feature, fix, migration, or developer workflow change → `CHANGELOG.md`.
- A lasting choice with trade-offs or rejected alternatives → `docs/DECISIONS.md`.
- Setup, supported capabilities, or high-level project status changes → `README.md`.
- Current handoff, next task, or working-state changes → `PROJECT_STATUS.md`.
- Durable context or an approved product decision changes → `memory.md`.
- A session handoff or implementation-agent protocol changes → reconcile `CLAUDE.md` with these rules.
- FocusOS-specific safety or product rules change → `rules.md`.

Keep updates narrow and factual. Do not update verification with intended or assumed results. Do not mark a task complete until its stated scope and verification requirement are satisfied. If no document needs changing, that should be an intentional judgment, not an omission.

## 4. Architecture and data safety

- Preserve existing user data, stable IDs, record history, and ownership boundaries.
- Prefer additive, reversible migrations with explicit validation and a recovery plan.
- Never silently delete, duplicate, reassign, or reinterpret records to simplify a UI or schema.
- A record shown in multiple places must remain the same underlying record unless the product explicitly defines a copy operation.
- Keep Page hierarchy and Node hierarchy distinct as specified by `architecture.md`.
- Keep view configuration separate from record data. A view's filters, grouping, layout, and visible fields must not mutate other views or the underlying record.
- Enforce authorization in trusted data-access and Firestore rules; hiding UI controls is not authorization.
- Do not introduce a new collection or abstraction without a concrete domain, query, security, or lifecycle reason.
- Preserve compatibility until replacement behavior and migration paths are verified.
- Never put credentials, private user data, tokens, or secrets in source, Markdown, tests, screenshots, or logs.

## 5. Product and design quality

- Build a coherent product, not a collection of disconnected screens.
- Follow `design.md` tokens and shared components; do not introduce one-off visual styles without a reason.
- Avoid generic "AI dashboard" decoration, gratuitous gradients, excessive cards, meaningless metrics, and motion without functional purpose.
- Prefer clear hierarchy, intentional whitespace, useful information density, responsive behavior, accessible labels, visible focus, keyboard support, and reduced-motion support.
- Include loading, empty, success, error, validation, and destructive-action states where applicable.
- Do not add features merely to increase feature count. Each feature must serve a defined user need and fit the architecture.
- Keep ordinary workflows simple; expose advanced configuration progressively.

## 6. Code and verification

- Follow the existing framework, code conventions, and established abstractions unless the change intentionally improves them.
- Fix root causes rather than weakening tests or suppressing warnings to obtain a green check.
- Add regression coverage for bugs and for data-integrity behavior.
- For Firestore changes, consider owner isolation, unauthenticated access, query constraints, and emulator/rules coverage.
- For lifecycle changes, test nested structures, shared associations, preservation, and ordering of operations.
- For UI changes, check loading/empty/error states, keyboard access, responsive layouts, and browser console errors.
- Use the project's scripts and CI workflow as the authoritative available checks. Record skipped checks explicitly.
- A passing lint, unit suite, build, or homepage smoke test alone is not production sign-off.
- Do not run destructive browser tests against real user data; use dedicated test accounts and disposable test data.

## 7. Completion and reporting

Work is complete only when:

- The requested change is implemented.
- Relevant tests and checks have been run, with failures fixed or clearly reported.
- Affected documentation is reconciled.
- The diff is reviewed for unintended changes and data/security risks.
- The final report identifies the branch/PR/commit and lists verification evidence and remaining limitations.

Use status labels consistently: **Implemented**, **Partial**, **Planned**, **Verified**, and **Blocked**. "Implemented" does not mean "Verified"; "deployed" requires deployment evidence; "production-ready" requires the applicable release sign-off criteria in `CURRENT_VERIFICATION.md`.

## 8. Working style for this project

- Make reasonable engineering decisions without asking the user to approve routine implementation details.
- Ask a question only when a missing decision materially affects product direction, user data, security, cost, or an irreversible action.
- Work in the exact sequential phase order in docs/MASTER_DEVELOPMENT_ROADMAP.md; never run implementation phases in parallel.
- Give each file one primary owner phase. Freeze it after that phase passes its exit gate; reopen only for a reproduced defect, security/data-integrity issue or approved contract change, with regression coverage and a recorded reason.
- Work in large, coherent phases, but keep changes reviewable and preserve a reliable rollback path.
- Provide concise, evidence-based progress updates. Do not claim background work continues after a response unless an actual supported process has been started.

## 9. December 31 delivery guard

The master roadmap and personal-beta definition govern every agent regardless of model. Scope the next task to Phase 6 preflight and the accepted batch. A separate agent may research, inspect or design tests without touching overlapping files; no dependent implementation phases or competing edits. Report exact source/evidence; do not claim Friday's deadline waives any release safety gate. Historical AUDIT and package/checklist files are reference only. Before moving forward, accept the documentation PR and resolve the explicit owner decision on AUD-061. Do not expose private user data to AI or commit provider credentials.

## Documentation and quality control (owner direction, 2026-12-30)

Archived documentation is pinned in [Git history at bc3f50b](https://github.com/mdanasaaq-design/FocusOS/tree/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0); it is not active implementation guidance. Do not recreate retired manuals, follow archived phase ordering or treat historical audit evidence as current acceptance. The README indexes the eight retired paths. Keep documentation lean, updating the relevant canonical contract rather than adding duplicate plans. For all UI changes read `docs/UI_DESIGN_SYSTEM.md` and `design.md`: component states, responsive touch behavior, typography, palette, accessibility and motion are explicit product requirements. No cosmetic rewrite ahead of accepted dependent engineering phases; narrow beta fixes follow the active phase and release gates.
