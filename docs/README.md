# FocusOS Documentation

All maintained project documentation is centralized in this directory. The three root files `README.md`, `AGENTS.md` and `CLAUDE.md` are deliberately short discovery/landing-page entry points required by GitHub and agent tooling; their detailed content lives here.

## Reading order

1. [Project rules](AGENTS.md) — documentation authority, required workflow, synchronization and quality gates.
2. [Product requirements](prd.md), [product direction](PRODUCT_DIRECTION.md) and [design](design.md).
3. [Architecture](architecture.md), [database](database.md), [internal API](api.md), [security](security.md) and [integrations](integrations.md).
4. [Features](features.md), [MVP and integration contract](MVP_AND_INTEGRATION.md), and [implementation tasks](tasks.md).
5. [Implementation workflow](IMPLEMENTATION_WORKFLOW.md), [Claude instructions](CLAUDE.md), [local setup](SETUP.md), [testing](testing.md) and [debugging](debugging.md).
6. [Master completion and parallel delivery plan](MASTER_COMPLETION_PLAN.md), [current status](PROJECT_STATUS.md), [verification evidence](CURRENT_VERIFICATION.md), [phase checklist](PHASE_EXECUTION_CHECKLIST.md), [audit plan](PROJECT_AUDIT_AND_PHASE_PLAN.md) and [changelog](CHANGELOG.md).

## Product

- [PRD](prd.md)
- [Product direction](PRODUCT_DIRECTION.md)
- [Design system and interaction contract](design.md)
- [Feature catalogue](features.md)
- [Specialist-app benchmark](APP_BENCHMARK.md)
- [Exhaustive product/site map](FOCUSOS_SITE_MAP.md)

## Architecture and security

- [Architecture](architecture.md)
- [Database and persistence](database.md)
- [Application API contracts](api.md)
- [Authentication and security](security.md)
- [Integrations](integrations.md)
- [Architecture/product blueprint](FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md)
- [Decision log](DECISIONS.md)

## Development and governance

- [Repository rules](AGENTS.md)
- [Claude instructions](CLAUDE.md)
- [FocusOS product rules](rules.md)
- [AI implementation workflow](IMPLEMENTATION_WORKFLOW.md)
- [Local setup](SETUP.md)
- [Project memory](memory.md)

## Planning and quality

- [Master completion and parallel delivery plan](MASTER_COMPLETION_PLAN.md)
- [Source-backed work-package backlog](WORK_PACKAGE_BACKLOG.md)
- [Tasks and roadmap](tasks.md)
- [MVP and integration](MVP_AND_INTEGRATION.md)
- [Comprehensive audit and phase plan](PROJECT_AUDIT_AND_PHASE_PLAN.md)
- [Testing strategy](testing.md)
- [Debugging guide](debugging.md)
- [Phase execution checklist](PHASE_EXECUTION_CHECKLIST.md)

## Project records

- [Project status](PROJECT_STATUS.md)
- [Current verification](CURRENT_VERIFICATION.md)
- [Changelog](CHANGELOG.md)
- [Historical audits](AUDIT/)

## Documentation governance

- Keep one authoritative document per subject.
- When a rule, product decision, architecture contract, workflow, or implementation changes, update every affected document in the same change set.
- Record durable decisions in [DECISIONS.md](DECISIONS.md); update the source-of-truth documents as well.
- Record observed test/deployment evidence only in [CURRENT_VERIFICATION.md](CURRENT_VERIFICATION.md).
- Keep [PROJECT_STATUS.md](PROJECT_STATUS.md) current at every handoff.
- Do not create another document when an existing source can be extended.
