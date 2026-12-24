# FocusOS Documentation

This directory contains the active engineering roadmap, decisions, design-system references, site map, audit ledger and historical material.

## Current project entry points

The canonical current-state documents remain at the repository root because they are the standard entry points for developers and automated agents:

- `README.md` — project overview and setup.
- `AGENTS.md` — repository workflow and contribution rules.
- `CLAUDE.md` — Claude collaboration instructions.
- `rules.md` — FocusOS product, data, security and deployment rules.
- `PRODUCT_DIRECTION.md` — concise product direction.
- `prd.md` — product requirements and acceptance criteria.
- `architecture.md` — technical architecture and data contracts.
- `design.md` — UX and interaction specification.
- `tasks.md` — active implementation backlog.
- `PROJECT_STATUS.md` — current state and next action.
- `CURRENT_VERIFICATION.md` — current verification evidence only.
- `memory.md` — concise durable project context.
- `CHANGELOG.md` — chronological change history.

## Active documentation in this directory

- `MASTER_DEVELOPMENT_ROADMAP.md` — the only active phase sequence and exit gates.
- `FILE_OWNERSHIP_MATRIX.md` — primary owner phase and controlled file reopen policy.
- `CONTINUOUS_PRODUCT_AUDIT.md` — current audit ledger and requirement traceability.
- `DECISIONS.md` — accepted durable decisions.
- `FOCUSOS_SITE_MAP.md` — route, surface and user-flow inventory.
- `UI_DESIGN_SYSTEM.md` — shared visual tokens and UI component standards.
- `testing.md` — test strategy and local verification guidance.

## Supporting folders

- `archive/` — superseded plans, historical audit snapshots and previous status/verification records. These files are retained for traceability only and must not be used as current execution instructions.
- `research/` — reference research and product benchmarks.

## Documentation maintenance

1. Update the current-state document that owns the subject in the same implementation batch.
2. Keep `PROJECT_STATUS.md` concise: current phase, branch/PR, blocker and next action only.
3. Keep `CURRENT_VERIFICATION.md` evidence-based: exact commit, run, job and result.
4. Put chronological changes in `CHANGELOG.md`; do not append old handoffs to current-state files.
5. Preserve historical evidence in `archive/` rather than deleting it or presenting it as current.
6. Follow `MASTER_DEVELOPMENT_ROADMAP.md` for phase order. Archived plans never override it.
