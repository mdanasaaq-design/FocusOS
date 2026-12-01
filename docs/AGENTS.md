# FocusOS — Repository Working Rules

These rules apply to every person or agent making changes in this repository. Follow them before planning, editing, testing, committing, or reporting work.

## 1. Product and technical sources of truth

Use each document for one purpose:

- `../README.md`: short GitHub landing page and links into documentation.
- `README.md`: documentation index, reading order and document inventory.
- `prd.md`: intended product behavior, user-facing requirements, and acceptance criteria.
- `architecture.md`: technical model, ownership boundaries, data contracts, invariants, and migration rules.
- `design.md`: visual language, interaction behavior, navigation, responsive design, and accessibility expectations.
- `tasks.md`: ordered implementation backlog and task status.
- `CURRENT_VERIFICATION.md`: observed checks, CI evidence, deployment facts, known failures, and release gaps.
- `CHANGELOG.md`: meaningful user-visible or developer-relevant changes by release or change set.
- `DECISIONS.md`: durable decisions, rationale, consequences, and superseded decisions.
- `AGENTS.md`: repository-wide working rules.
- `rules.md`: FocusOS-specific product, data, capability, UI, and deployment rules; read and follow alongside this file.
- `memory.md`: concise durable project context and approved decisions; reconcile it when product decisions change.
- `PROJECT_STATUS.md`: current work state and next priorities; update it before handing off work.
- `CLAUDE.md`: Claude-specific implementation instructions and chat-only code handoff contract.
- `database.md`, `api.md`, `security.md`, `features.md`, `integrations.md`, `testing.md`, `debugging.md`: detailed engineering references.
- `SETUP.md`, `MVP_AND_INTEGRATION.md`, `IMPLEMENTATION_WORKFLOW.md`: setup, MVP integration and AI-assisted delivery workflow.

Treat stale project names, Firebase references or architecture statements as documentation defects to reconcile, not as permission to violate current source-of-truth documents.

If a file is absent, create it only when it serves one of these purposes or fills a concrete documentation gap. Avoid duplicate documents that compete to define the same thing.

### Conflict resolution

1. Preserve user-approved product decisions unless the user changes them or evidence shows a safety/correctness issue.
2. `architecture.md` governs technical contracts; `prd.md` governs intended product behavior; `design.md` governs interaction and visual rules.
3. If these documents conflict, do not silently choose whichever is easiest to implement. Record the conflict, reconcile the relevant documents in the same change, and add a decision entry when the choice is durable.
4. Code describes current implementation, not necessarily intended behavior. Never infer that a requirement is implemented just because it is documented or named in code.
5. `CURRENT_VERIFICATION.md` records evidence only; it must never be used as a substitute for requirements or architecture.

## 2. Required workflow

1. Inspect the current branch, recent changes, relevant source files, related tests, and relevant documentation before editing.
2. Identify the user-visible goal, affected contracts, data risks, and acceptance criteria.
3. Work directly on the designated working branch and push coherent, reviewed commits to that branch when authorized GitHub access is available. **A pull request is not the default delivery mechanism and must not be created merely to route routine work through review.** Create/use a PR only when repository protection, an explicit owner request, or a concrete risk/review requirement makes it necessary. Do not push directly to `main` unless the owner explicitly authorizes direct-to-main changes and repository policy permits it.
4. Implement related work in coherent batches. Avoid unrelated refactors and repeated micro-commits.
5. Add or update tests for behavior changes and regression fixes.
6. Run the most relevant checks, then the full available verification suite for integrated changes.
7. Update all affected Markdown documents in the same change set.
8. Review the diff for accidental scope expansion, secrets, generated files, data loss, broken links, and inconsistent documentation.
9. Report the exact branch and commit; mention a PR only if one was actually necessary or requested. Distinguish completed work from unverified work.

Never claim a change was committed, pushed, tested, merged, or deployed unless tool output or repository evidence confirms it.

## 3. Documentation update triggers

Update documentation whenever the change affects its subject:

- Product behavior, user flows, or acceptance criteria → `prd.md`.
- Domain concepts, collection/schema contracts, ownership, lifecycle, permissions, migrations, or invariants → `architecture.md`.
- Navigation, layout, typography, visual tokens, interaction states, responsive behavior, or accessibility → `design.md`.
- Scope, priorities, dependencies, or task completion → `tasks.md`.
- Actual test results, CI status, observed bugs, release/deployment state, or remaining verification gaps → `CURRENT_VERIFICATION.md`.
- Meaningful feature, fix, migration, or developer workflow change → `CHANGELOG.md`.
- A lasting choice with trade-offs or rejected alternatives → `DECISIONS.md`.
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
- Work in large, coherent phases, but keep changes reviewable and preserve a reliable rollback path.
- Provide concise, evidence-based progress updates. Do not claim background work continues after a response unless an actual supported process has been started.

## 8. AI-assisted implementation protocol

Follow [IMPLEMENTATION_WORKFLOW.md](IMPLEMENTATION_WORKFLOW.md).

- ChatGPT owns repository inspection, architecture, scope definition, specialist prompts, independent code review, authorized GitHub integration, verification and documentation.
- Claude is the implementation engineer and returns unified diffs or complete new-file contents in chat. Claude must not independently edit repository files or claim to commit, push or deploy.
- Perplexity supplies technical research when external evidence materially affects a decision; it does not own implementation or final architecture decisions.
- The user remains product owner and final approver for risky data changes, merges and production deployments.
- Delegation does not transfer ChatGPT's responsibility for the final integrated result.
- Multiple Claude accounts may work as independent workers only under the file-ownership and dependency rules in MASTER_COMPLETION_PLAN.md. Account rotation continues the same package from a complete handoff; overlapping file ownership is prohibited.
- Claude returns code in chat only. ChatGPT alone reviews and integrates worker output, changes shared files, commits/pushes, verifies combined behavior and maintains shared status/verification records.
- Every coding task starts with actual repository inspection and ends with evidence-backed verification and handover.
- Every delegated package states its exact base SHA, file allowlist/denylist, interfaces, dependencies, acceptance criteria and tests. Unreviewed Claude output is not implemented work.
- ChatGPT is expected to perform authorized GitHub file operations itself: create/update files, review the resulting diff, commit, and push to the designated branch. Do not default to asking the user to copy files, create commits, open PRs, or run CI as a substitute for direct integration. Ask the user to run local commands only when local execution or device access is genuinely required.
- A PR is optional, not mandatory. Direct branch commits/pushes are the normal workflow for routine, authorized changes; do not introduce PR/CI waiting as an unnecessary bottleneck.


## 9. Centralized documentation and mandatory synchronization

The `` directory is the canonical home for all maintained project documentation.

The only intentional root-level Markdown entry points are:
- `README.md`: short GitHub landing page linking to `README.md`.
- `AGENTS.md`: minimal repository-agent discovery bootstrap pointing to `AGENTS.md`.
- `CLAUDE.md`: minimal Claude discovery bootstrap pointing to `CLAUDE.md`.

Do not place product, architecture, planning, status, verification, testing, debugging, decision, audit, memory, or workflow documents in the repository root. New documentation belongs in `` and must be added to `README.md`. Historical audit material belongs in `AUDIT/`.

### Required documentation synchronization procedure

For every change, before editing:
1. Identify the primary source-of-truth document for the changed subject.
2. Search the repository documentation for references to the affected rule, term, contract, workflow, file path, or behavior.
3. Build an impact list of every document that must remain consistent.
4. Distinguish intended behavior, current implementation, and verified evidence.

In the same change set as the implementation or rule change:
1. Update the primary source-of-truth document.
2. Update every dependent document whose instructions, examples, links, status, or acceptance criteria are affected.
3. Update `DECISIONS.md` for durable decisions with meaningful alternatives or trade-offs.
4. Update `CHANGELOG.md` for meaningful changes.
5. Update `PROJECT_STATUS.md` when current state, ownership, blockers, or next work changes.
6. Update `CURRENT_VERIFICATION.md` only with checks and deployment evidence actually observed.
7. Update `README.md` when documents are added, removed, renamed, or their purpose/reading order changes.
8. Update root bootstrap files only when their discovery pointers change; keep detailed rules in ``.

Before completion:
- Review all changed documents together for contradictions and duplicated authority.
- Check every changed Markdown link and every moved/renamed file reference.
- Confirm no maintained project Markdown was added outside ``, except the three documented root entry points.
- Report the documents updated and any known unresolved conflict; do not silently choose between conflicting rules.

A rule change is not complete until all affected documents are synchronized. Documentation updates are part of implementation, not optional follow-up work.
