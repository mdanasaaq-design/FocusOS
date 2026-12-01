# FocusOS — Master Completion and Parallel Delivery Plan

**Status:** Planning baseline 2026-12-01. This document owns portfolio sequencing, dependency waves, worker allocation and progress measurement. Detailed source-backed package IDs, file ownership and acceptance criteria are maintained in [WORK_PACKAGE_BACKLOG.md](WORK_PACKAGE_BACKLOG.md). Product requirements remain in PRD; architecture and data contracts remain in architecture.md; tasks.md remains the ordered backlog; CURRENT_VERIFICATION.md remains the evidence record.

## 1. Mission and completion standard

Complete the existing FocusOS product without rebuilding it, losing user data or weakening security. Accelerate delivery by reducing repeated edits, unclear ownership and integration conflicts—not by skipping inspection, tests, migration safeguards or release gates.

A package is complete only when its scoped implementation is integrated, applicable tests pass, affected documentation is synchronized and the diff is reviewed. Distinguish **Implemented**, **Integrated**, **Verified** and **Released**. A green build is not production sign-off.

## 2. Repository baseline and current state

- Repository: mdanasaaq-design/FocusOS.
- Working branch inspected: refactor/source-architecture-foundation.
- Last confirmed branch commit for this planning baseline: 05f6776dc5617bfddace5ab6b4c5fe1ac56fb36f.
- Latest main commit observed in the audit: 909080056b4290285e3b5fb9293dcea55618f532. Reconfirm branch HEAD before every implementation batch.

### Completed or accepted foundations

- Product/data-integrity Phase 2 gates are recorded complete on main. PR #49 / CI run #516 included Firestore emulator failure/retry and Playwright regression evidence.
- Source-architecture Phase 1 (application shell/bootstrap) passed CI run #527 on f62274c22ad23b17a603fedbbcc0a5b274c4fcb0.
- Source-architecture Phase 2 (source inventory and boundary decisions) was reviewed and accepted. D-009 resolves capability references versus Node identity.
- Feature-first target structure is accepted: app composition, feature ownership, genuinely shared code and isolated infrastructure. Compatibility wrappers remain until a verified retirement pass.
- Existing Pages, Nodes, Tool Registry/launcher, Task views, specialist tools, Firebase persistence and owner-only rules are working foundations; their presence does not prove full workflow parity.

### Open work and verification gaps

1. ARC-01 (source-architecture Phase 3) is integrated on the working branch: canonical Firebase initialization, shared date helpers and Logo; updated application imports; logic-free compatibility wrappers; and a Vite module-identity test in `npm test`. Independent CI verification is pending. Keep the Firebase wrapper because two emulator scripts still import its old path. TEST-01 is next after ARC-01 verification.
2. Source phases 4–10 remain: router/auth/profile, Pages, Nodes, Tool system, individual tools, Dashboard/Calendar/Timetables/Settings, compatibility retirement/decomposition and final regression.
3. Product release-baseline Phase 1 remains open: deployed Hosting source SHA and deployed Firestore-rules provenance are not verified. Cloud Smoke against the existing URL is not deployment evidence.
4. Product workflow verification remains incomplete across Pages, Nodes, standalone/embedded tool parity, Calendar/Timetables, Habits, Focus/Pomodoro, Exercise/Measurements, Goals/History, onboarding and Settings.
5. Timezone/date/recurrence/localization/Hijri behavior, mobile/responsive/accessibility, offline/error states and measured performance require systematic verification.
6. Tool/record architecture needs a truthful inventory of each registry key, UI/runtime, supported contexts, record store, config contract and test coverage. Task migration and other specialist migrations require separate evidence.
7. Historical repository hygiene remains: selectively review PR #21 and map FOS-001–FOS-038 to current dispositions. Do not merge stale work wholesale.
8. The current npm test command does not include the standalone Node validation and progress tests identified in the roadmap. Fix the stale Node validation assertion and include both tests before the Node migration package.
9. Historical status sections in existing docs can be mistaken for live state. Preserve history, but keep the current snapshot and source of truth unambiguous.

This is an audit baseline, not a claim that every issue has been reproduced in current source. Each package must inspect exact files, callers and tests before implementation.

## 3. Delivery model and Claude account rotation

ChatGPT is the single architecture and integration owner. Claude accounts are bounded implementation workers. Perplexity is used for targeted technical research when it can materially change a decision. GitHub is the source of truth.

Claude returns code in chat only: unified diffs for existing files and complete contents for new files. Claude does not edit repository files, commit, push, merge or deploy. ChatGPT independently reviews and integrates accepted code directly into the designated branch.

- When an account reaches its usage limit, transfer the same package to the next available account using a complete continuation packet. The new account continues from the last accepted checkpoint; it does not restart or redesign the task.
- Different accounts may work in parallel only when packages are independent and file ownership does not overlap.
- Never have two accounts modify the same file set concurrently.
- Do not start dependent work until upstream interfaces/contracts are accepted.
- Every prompt includes package ID, exact branch/base SHA, source excerpts, accepted decisions, permitted and forbidden files, contracts, dependencies, acceptance criteria, tests, documentation and output format.
- Incomplete output is not integrated. Request missing complete files; do not reconstruct critical implementation from summaries.

## 4. File ownership and conflict prevention

Each package receives an explicit file allowlist and denylist. One primary worker owns a file set for that package. Shared integration surfaces are reserved to ChatGPT unless explicitly assigned.

Reserved surfaces include package.json and lockfiles, app bootstrap/router composition, global providers/styles/tokens, Vite/Firebase configuration, Firestore rules/indexes, root navigation, central registries/contracts and shared status/verification docs.

Do not create empty feature layers for symmetry. A feature owns only the UI, application, domain, data and tests it genuinely needs. Preserve Page, Node, capability, Tool, placement and specialist-record ownership as separate contracts.

## 5. Workstreams and dependency graph

| ID | Workstream | Outcome | Dependencies |
|---|---|---|---|
| GOV | Governance and baseline | Synchronized source-of-truth docs, stale-work triage, measurable backlog | Initial audit |
| ARC | Shared/infrastructure | Phase 3 primitives, singleton-safe wrappers and shared contracts | GOV |
| AUTH | Router/auth/profile | Stable routing, session and onboarding boundaries | ARC and app shell |
| PAGE | Pages | Page domain/application/data/UI ownership; lifecycle retained | ARC; parallel with NODE after contract freeze |
| NODE | Nodes | Node domain/application/data/UI ownership; path invariants; Study placement | ARC; test prerequisites |
| TOOL | Tool platform | Registry/catalog, runtime, launcher, placements and settings separated | ARC, PAGE/NODE contracts |
| TOOL-* | Individual tools | Verified storage, runtime, standalone and embedded behavior per tool | TOOL contracts |
| DASH | Dashboard | Widget/layout ownership and feature read interfaces | AUTH and feature interfaces |
| CAL | Calendar/planning | Calendar, dates, recurrence, timetables and Hijri ownership | ARC/date contract |
| SET | Settings/preferences | Definitions, normalization, persistence and settings UI | AUTH, CAL and app provider contract |
| QUA | Product quality | Workflow matrix, accessibility, responsive behavior, errors and performance | Relevant feature packages |
| MIG | Migration/retirement | Reversible data migrations and compatibility retirement | Replacement parity and evidence |
| REL | Release | Security, full regression, deployment provenance and production sign-off | All P0/P1 gates |

### Parallel execution waves

**Wave 0 — Planning and contract freeze:** GOV, source inventory, package specs, file ownership, dependencies and baseline acceptance metrics.

**Wave 1 — Foundations:** ARC first. AUTH, PAGE and NODE can then be assigned independently where interfaces are stable and shared app/router files are reserved for integration.

**Wave 2 — Tool platform and system surfaces:** TOOL. DASH, CAL and SET may proceed in parallel only after their interfaces are stable and file ownership does not overlap. Freeze shared date/calendar contracts first.

**Wave 3 — Individual tools:** assign one specialist domain per package (Tasks, Habits, Focus/Pomodoro, Exercise/Measurements, Timetables, Goals/History, Study/Work according to actual source ownership). Do not rewrite every tool together. Each package records actual storage and migration status.

**Wave 4 — Integration and quality:** cross-feature workflows, compatibility audit, responsive/accessibility, performance measurement and regression.

**Wave 5 — Release:** close P0/P1 blockers, verify deployed Hosting/rules provenance, obtain deployment approval, deploy the exact reviewed SHA, smoke and record evidence. No deployment is implied by source refactoring.

Dependencies—not account availability—determine safe parallelism.

## 6. Work-package specification

Every package must state:

1. ID, title, objective and measurable user outcome.
2. Exact base branch and commit SHA.
3. Current implementation summary backed by source inspection.
4. Accepted decisions and public interfaces.
5. Files allowed to change, files forbidden/reserved and expected new files.
6. Explicit non-goals and data/migration constraints.
7. Observable acceptance criteria.
8. Required unit, contract, emulator, browser, security and accessibility tests as applicable.
9. Required documentation updates.
10. Chat-only output requirements and integration notes.
11. Dependencies, rollback/recovery strategy and status.

A package should be large enough to finish a coherent responsibility but bounded enough to review in one integration. Shared contracts should be agreed once; changes require an explicit compatibility-impact review.

## 7. Definition of done and progress measurement

Statuses: **Planned**, **Specified**, **In implementation**, **Integrated**, **Verified**, **Blocked**, **Released**, **Deferred**.

After every batch report:
- Package IDs and what was completed.
- Files created/updated and commit SHA.
- Tests/build/emulator/E2E results, warnings and skipped checks.
- Remaining acceptance criteria and blockers.
- Cumulative progress.

Do not estimate overall completion by intuition. The initial relative effort-point baseline and package statuses are in [WORK_PACKAGE_BACKLOG.md](WORK_PACKAGE_BACKLOG.md). Report progress as verified points divided by total in-scope points, with separate counts for planned, specified, integrated, verified and released packages. Rebaseline only when scope changes and explain why. Keep deferred Awwab work outside the denominator. Unreviewed Claude output earns no completion credit.

## 8. Data, security and migration guardrails

- Preserve Firebase project identity, user-scoped paths, owner-only access, stable IDs, history and existing Firestore schemas unless a separately approved migration changes them.
- Page hierarchy and Node hierarchy remain independent. Node parentId is authoritative; path is derived.
- A Page association or view placement does not imply record ownership. Multiple views must operate on the same records.
- A Node capability reference does not transfer ownership of tool records.
- Each migration defines source/destination, identity mapping, duplicate handling, preview/consent, idempotency, partial-failure recovery, rollback boundaries, counts and post-migration validation.
- Never run migrations automatically at login/startup or against production during development.
- Multi-batch operations are not globally atomic. Earlier batches can persist if a later batch fails; recovery must be explicit and retry-safe. See [Firestore transaction and batched-write guidance](https://firebase.google.com/docs/firestore/manage-data/transactions) and [Firestore best practices](https://firebase.google.com/docs/firestore/best-practices).
- Do not weaken Firestore rules or expose secrets. Use emulators and disposable data for destructive tests.

## 9. Research policy

Use Perplexity or primary-source research when it can materially change a technical decision: Firebase migration semantics, security rules, query/index behavior, React/Vite module loading, accessibility, performance or browser compatibility. Research prompts include actual FocusOS constraints, alternatives, trade-offs, official sources, risks and test implications. ChatGPT independently verifies important findings and records only decisions that affect the project.

Do not research settled decisions merely to delay implementation.

## 10. Immediate execution order

1. Complete this planning/documentation batch and establish a verified GitHub checkpoint.
2. Obtain Claude's complete Phase 3 implementation output and integrate it as the first source package; do not widen its approved scope.
3. Correct and register Node validation/progress tests before the Node package.
4. Freeze AUTH/PAGE/NODE interfaces and file ownership; issue bounded prompts.
5. Freeze Tool platform contracts before assigning individual tools.
6. Complete system surfaces and specialist tools in dependency waves.
7. Execute cross-feature workflow, UX and release gates.
8. Recalculate progress after every integrated and verified batch.

## 11. Explicit exclusions

Awwab/autonomous assistant functionality remains deferred. Optional expansion, speculative integrations and redesigns that do not close an identified product requirement or quality gap are deferred until core FocusOS completion.

## 12. Research references

- [Firestore transactions and batched writes](https://firebase.google.com/docs/firestore/manage-data/transactions)
- [Firestore best practices](https://firebase.google.com/docs/firestore/best-practices)
- [React code-splitting guidance](https://react.dev/learn/build-a-react-app-from-scratch)
- [Vite guide](https://vite.dev/guide/)
