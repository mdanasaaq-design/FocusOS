# FocusOS — Durable Project Memory

**Last reconciled:** 2026-12-24

## Project identity

- Repository: `mdanasaaq-design/FocusOS`; GitHub is the source of truth.
- Stack: React, Vite, JavaScript, Firebase Authentication, Cloud Firestore and Firebase Hosting.
- Firebase project: `focusos-7cd08`.
- Production Hosting URL: `https://focusos-7cd08.web.app`.
- Product: a configurable personal operating system. The user defines their own Pages, hierarchy and workflows.

## Current phase and execution

- Phases 0–3 are complete and merged.
- Phase 4 is parked by explicit product-owner direction; PR #97 remains open/unmerged and is not a prerequisite.
- Phase 5 — Authentication and user identity is active.
- Follow docs/MASTER_DEVELOPMENT_ROADMAP.md and tasks.md; reassign former Phase 4 work to later owner phases. Do not restart completed work or repeat planning.

## Roles and workflow

- The user is product owner and final decision-maker.
- ChatGPT owns architecture, implementation, integration, verification, documentation and authorized GitHub changes.
- Claude may provide independent reviews or suggestions; Perplexity may research when external evidence is useful.
- Inspect the live repository, branch, relevant code, callers, tests and current documentation before editing.
- Preserve existing architecture and user data. Prefer focused, backward-compatible repairs over rewrites.
- Work through the single sequential roadmap. Do not reopen completed phases without a reproduced defect, security/data-integrity issue or approved contract change.
- Update affected documentation in the same coherent implementation batch.
- Do not claim tests, commits, pushes or deployments without direct evidence. Production deployment and destructive production operations require explicit owner approval.

## Current repository checkpoint

- Default branch: `main`, commit `c1dc9be53ef98b76617a773668d806d283899ca8`.
- Phases 0–3 are complete and merged.
- Phase 4 is active on `phase/4-frontend-application-foundation`, PR #97.
- Latest application-code commit: `81da9c36424aa3ed085a0af175e2638f371ac5f4`.
- Phase 4 consolidates authenticated preferences/configuration, route lifecycle, Settings ownership and navigation behavior.
- A signed-out Gate null-profile dereference was reproduced from the Playwright trace and fixed in `src/App.jsx` by requiring a truthy UID before matching the profile snapshot.
- CI run #51566042114: verify and all Firestore emulator checks passed; authenticated Playwright failed (13 passed, 20 failed) because the shared login helper could not find the Pages link after sign-in. Root cause remains under investigation. Do not mark Phase 4 complete until the browser failure is corrected, exact-head CI passes and the full diff is accepted.
- Do not start Phase 5 until Phase 4 exact-head verification and acceptance pass.

## Locked product and architecture contracts

- Pages and Nodes are separate concepts with separate hierarchies and lifecycle contracts.
- Pages are the sole Page Builder; Settings owns global preferences and configuration.
- Dashboard is a viewer by default; editing belongs in explicit configuration flows.
- Tools are registered reusable behavior; Tool Views present shared records in Page context.
- A record shown in multiple places remains one record. View configuration must not duplicate underlying data.
- Preserve owner-scoped Firestore access, authenticated UID boundaries, canonical date keys, configured timezone semantics, backup/restore compatibility and linked-record lifecycle behavior.
- Gregorian is the primary calendar in the first release; secondary Hijri display remains supported.
- Keep the app usable when preference reads, storage, network or sync operations fail; expose recoverable states.

## Current authorities

- `AGENTS.md`: repository-wide workflow.
- `rules.md`: product/data/security/deployment rules.
- `docs/MASTER_DEVELOPMENT_ROADMAP.md`: only active phase order and exit criteria.
- `docs/FILE_OWNERSHIP_MATRIX.md`: primary file ownership and freeze/reopen rules.
- `architecture.md`, `prd.md`, `design.md`: technical, product and UX contracts.
- `tasks.md`: active backlog.
- `PROJECT_STATUS.md`: current work state and next action.
- `CURRENT_VERIFICATION.md`: current verification evidence.
- `docs/CONTINUOUS_PRODUCT_AUDIT.md`: audit findings and traceability.
- `docs/DECISIONS.md`: accepted decisions.

Historical snapshots and superseded plans are stored under `docs/archive/`; they are not execution authorities.
