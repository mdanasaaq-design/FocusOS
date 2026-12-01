# FocusOS — AI-Assisted Implementation Workflow

## Roles and authority

- **User / project owner:** product owner and final approver for scope, risky data changes, merges and production deployments.
- **ChatGPT:** architect and integration lead. Inspects the actual repository, defines scope, prepares prompts, reviews code, integrates approved changes through authorized GitHub operations, verifies and maintains docs.
- **Claude:** implementation engineer. Returns unified diffs or complete new-file contents directly in chat. It does not independently edit repository files, commit, push, merge or deploy.
- **Perplexity:** research specialist. Supplies technical research, official documentation, alternatives, trade-offs and risks. It does not make final architecture decisions or modify the repository.

Delegation never transfers ChatGPT's responsibility for the final integrated result.

## Multi-account work allocation

Use the dependency graph and work-package rules in [MASTER_COMPLETION_PLAN.md](MASTER_COMPLETION_PLAN.md).

- ChatGPT creates each self-contained prompt after inspecting the exact branch and source. Every prompt states base SHA, file allowlist/denylist, public contracts, dependencies, non-goals, acceptance criteria, tests and documentation obligations.
- When a Claude account reaches its usage limit, the user may move the same package to another account. The continuation packet carries the exact package ID, last accepted checkpoint, full diff and unresolved items. The next account continues; it does not restart or redesign.
- Parallel Claude accounts are allowed only for independent packages with non-overlapping file ownership. A file set has one primary worker. Shared integration files are reserved to ChatGPT.
- Claude returns code in chat only. ChatGPT alone integrates worker output, resolves conflicts, runs combined checks and updates shared status/verification records.
- Do not start downstream work until upstream interfaces are frozen. Contract changes require impact analysis and a revised prompt.
- Unreviewed worker output is not counted as implemented or completed. Progress is measured from integrated and verified package effort points.

## Required cycle

### 1. Inspect

Confirm repository, branch and commit. Inspect relevant recent changes, source files, callers, tests, configuration and docs. Read `AGENTS.md`, `rules.md`, `CLAUDE.md`, `PROJECT_STATUS.md`, `tasks.md` and applicable product/architecture/design docs. Check open PRs/conflicting work. Never infer implementation from docs alone.

### 2. Define scope

Record outcome, current behavior, acceptance criteria, affected files/contracts, data/security risks, compatibility/migration plan, tests, docs and exclusions. Ask one focused question only when a necessary product/destructive decision cannot be established safely.

### 3. Research when justified

Give Perplexity a self-contained brief: exact problem, current stack/architecture, constraints, alternatives, official primary sources, security/performance/scalability/maintenance trade-offs, recommendation, risks and verification implications. Verify important claims against official docs and source. Research is evidence, not an instruction.

### 4. Delegate to Claude

Prepare a self-contained work-package prompt with task ID, exact base SHA, accepted contracts, relevant source excerpts/paths, file allowlist and denylist, dependencies, non-goals, data/security constraints, failure states, tests and documentation requirements. Include a continuation handoff format for account-limit rotation.

Require chat-only output:
- unified diff for existing files;
- complete contents for new files;
- dependencies, imports, integration points, tests and assumptions;
- no archives, no direct repository edits and no claims of commit/push/deploy.

### 5. Review and integrate

Compare Claude's code with actual branch source. Verify imports, call sites, data contracts, authorization, error handling and compatibility. Reject unsupported assumptions and unsafe migrations. Apply approved changes directly to the designated working branch using authorized GitHub file operations; preserve unrelated work. ChatGPT owns the actual integration and must not hand routine file editing or commits back to the user.

### 6. Verify

Run relevant tests, then the integrated suite: lint, unit/domain/contract tests, Firestore rules/emulator tests, browser E2E and production build as applicable. Review the diff and secrets. Record exact commands/results/warnings/skips. Never claim an unrun test passed.

### 7. Document

Update affected source-of-truth docs in the same change. Keep requirements, implementation state, backlog and verification evidence distinct. Update `CHANGELOG.md` and `PROJECT_STATUS.md` for meaningful work.

### 8. Commit and publish

Use the designated working branch and a meaningful commit. Push the commit directly to that branch when authorized GitHub access permits. **Do not create a PR by default.** A PR is used only when repository protections require it, the owner asks for one, or a specific risk/review need justifies it. Do not push directly to `main` unless the owner explicitly authorizes it and repository policy permits it. Do not merge, deploy or run destructive production migrations without owner approval.

### 9. Handover

Report files changed, checks/results, warnings, branch and commit, whether the branch push succeeded, whether a PR was genuinely required (otherwise state no PR was created), whether the user must pull, whether deployment is required and exact local commands.

## Documentation-only work

Inspect code before describing behavior, preserve historical audit records, label unverified behavior, validate links, and do not claim app tests ran if none were executed.

## Stop and ask owner

Stop before destructive/irreversible migrations, weakening Firestore rules, changing Firebase project identity, force-pushing, merging high-risk/conflicting work, production deployment/deletion, or resolving durable product/architecture conflicts without an approved decision.


## Mandatory documentation synchronization

All maintained documentation lives under ``. Root `README.md`, `AGENTS.md` and `CLAUDE.md` are short discovery/landing-page entry points only. New project documents must be created under `` and indexed in `README.md`.

For every task:
1. Inspect the primary requirement/contract and search all docs for affected concepts and cross-references.
2. List affected documents before implementation; do not assume only the primary file changes.
3. Update the primary source and all dependent documents in the same branch/commit series.
4. For durable decisions, update `DECISIONS.md` and the applicable PRD/architecture/design/rules document together.
5. For meaningful implementation changes, update `CHANGELOG.md`; update `PROJECT_STATUS.md` for handoff changes.
6. Add only observed test/build/deployment results to `CURRENT_VERIFICATION.md`.
7. Update `README.md` (inside docs) when document inventory or reading order changes.
8. Review for contradictory statements, stale paths, broken Markdown links and duplicate sources of truth.

The implementation is not complete while an affected document remains stale. If a conflict cannot safely be resolved, record it as an explicit blocker and request the one owner decision needed.
