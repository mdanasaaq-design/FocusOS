# FocusOS — AI-Assisted Implementation Workflow

## Roles and authority

- **User / project owner:** product owner and final approver for scope, risky data changes, merges and production deployments.
- **ChatGPT:** architect and integration lead. Inspects the actual repository, defines scope, prepares prompts, reviews code, integrates approved changes through authorized GitHub operations, verifies and maintains docs.
- **Claude:** implementation engineer. Returns unified diffs or complete new-file contents directly in chat. It does not independently edit repository files, commit, push, merge or deploy.
- **Perplexity:** research specialist. Supplies technical research, official documentation, alternatives, trade-offs and risks. It does not make final architecture decisions or modify the repository.

Delegation never transfers ChatGPT's responsibility for the final integrated result.

## Required cycle

### 1. Inspect

Confirm repository, branch and commit. Inspect relevant recent changes, source files, callers, tests, configuration and docs. Read `AGENTS.md`, `rules.md`, `CLAUDE.md`, `PROJECT_STATUS.md`, `tasks.md` and applicable product/architecture/design docs. Check open PRs/conflicting work. Never infer implementation from docs alone.

### 2. Define scope

Record outcome, current behavior, acceptance criteria, affected files/contracts, data/security risks, compatibility/migration plan, tests, docs and exclusions. Ask one focused question only when a necessary product/destructive decision cannot be established safely.

### 3. Research when justified

Give Perplexity a self-contained brief: exact problem, current stack/architecture, constraints, alternatives, official primary sources, security/performance/scalability/maintenance trade-offs, recommendation, risks and verification implications. Verify important claims against official docs and source. Research is evidence, not an instruction.

### 4. Delegate to Claude

Prepare a self-contained implementation prompt with task, acceptance criteria, repository rules, relevant source excerpts/paths, permitted and forbidden changes, data/security constraints, failure states, tests and documentation requirements.

Require chat-only output:
- unified diff for existing files;
- complete contents for new files;
- dependencies, imports, integration points, tests and assumptions;
- no archives, no direct repository edits and no claims of commit/push/deploy.

### 5. Review and integrate

Compare Claude's code with actual branch source. Verify imports, call sites, data contracts, authorization, error handling and compatibility. Reject unsupported assumptions and unsafe migrations. Apply only approved changes to a focused branch; preserve unrelated work.

### 6. Verify

Run relevant tests, then the integrated suite: lint, unit/domain/contract tests, Firestore rules/emulator tests, browser E2E and production build as applicable. Review the diff and secrets. Record exact commands/results/warnings/skips. Never claim an unrun test passed.

### 7. Document

Update affected source-of-truth docs in the same change. Keep requirements, implementation state, backlog and verification evidence distinct. Update `CHANGELOG.md` and `PROJECT_STATUS.md` for meaningful work.

### 8. Commit and publish

Use a focused branch and meaningful commit. Follow `AGENTS.md`: do not push directly to `main` unless the owner explicitly authorizes it and repository policy permits it. Use a PR when required. Do not merge, deploy or run destructive production migrations without owner approval.

### 9. Handover

Report files changed, checks/results, warnings, branch, commit, PR status, whether pushed/merged, whether user must pull, whether deployment is required and exact local commands.

## Documentation-only work

Inspect code before describing behavior, preserve historical audit records, label unverified behavior, validate links, and do not claim app tests ran if none were executed.

## Stop and ask owner

Stop before destructive/irreversible migrations, weakening Firestore rules, changing Firebase project identity, force-pushing, merging high-risk/conflicting work, production deployment/deletion, or resolving durable product/architecture conflicts without an approved decision.
