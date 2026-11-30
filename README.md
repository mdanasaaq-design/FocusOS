# FocusOS

FocusOS is a customizable personal operating system for organizing life, tracking progress, and building a personal workflow that adapts to the user.

> **FocusOS provides the tools; the user builds their own FocusOS.**


## Project documentation and execution plan

- [Comprehensive audit and phased plan](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) — current findings, priorities, dependencies, and phase sequencing.
- [Phase execution checklist](docs/PHASE_EXECUTION_CHECKLIST.md) — concrete completion gates for each phase.
- [Current verification](CURRENT_VERIFICATION.md) — observed CI evidence, deployment facts, and release gaps.
- [Project status](PROJECT_STATUS.md) — current state and next priority.
- [Tasks and roadmap](tasks.md) — implementation backlog.
- [Product direction](PRODUCT_DIRECTION.md) — durable user-facing behavior and UX contract.

## Documentation map

Use each document as the source of truth for its subject. Do not duplicate requirements or treat implementation notes as proof of completion.

### Product and experience
- [PRD](prd.md) — product vision, user journeys and acceptance criteria.
- [Feature catalogue](features.md) — source-backed inventory and maturity caveats.
- [Design](design.md) — navigation, interaction, accessibility and responsive behavior.
- [MVP scope and integration contract](docs/MVP_AND_INTEGRATION.md) — foundation scope, connections and release gates.

### Engineering contracts
- [Architecture](architecture.md) — domain boundaries, invariants and system layers.
- [Database](database.md) — Firestore paths, ownership, schema families and migration safety.
- [Application API](api.md) — internal module contracts; no public HTTP API is currently established.
- [Authentication and security](security.md) — Firebase Auth and Firestore authorization.
- [Integrations](integrations.md) — current platform connections and future provider rules.

### Development and operations
- [Local setup](docs/SETUP.md) — prerequisites, environment and commands.
- [Implementation workflow](docs/IMPLEMENTATION_WORKFLOW.md) — owner, ChatGPT, Claude and Perplexity responsibilities.
- [Testing](testing.md) — unit, emulator, E2E and smoke verification.
- [Debugging](debugging.md) — reproduction and troubleshooting.
- [Tasks and roadmap](tasks.md) — ordered backlog.
- [Comprehensive audit and phase plan](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) — audit findings and phased remediation.
- [Phase execution checklist](docs/PHASE_EXECUTION_CHECKLIST.md) — evidence-based gates.
- [Project status](PROJECT_STATUS.md) and [verification evidence](CURRENT_VERIFICATION.md).
- [Durable decisions](docs/DECISIONS.md), [repository rules](AGENTS.md), [product rules](rules.md) and [Claude instructions](CLAUDE.md).

## Project identity

- **Name:** FocusOS
- **Repository:** `mdanasaaq-design/FocusOS`
- **Stack:** React + Vite + Tailwind CSS + Firebase
- **Firebase:** Authentication, Cloud Firestore, Hosting
- **Production:** `https://focusos-7cd08.web.app`
- **Default branch:** `main`

The long-term direction includes **Awwab**, an intelligent assistant layer for planning, memory, voice and automation. Awwab is intentionally separate from the current FocusOS implementation.

## Product philosophy

FocusOS is not a fixed student-only productivity app. It is a personal OS where users decide what their Pages contain and which capabilities they need.

The core rule is:

> **Do not force the user's life into a fixed product category.**

## Current capabilities

- Profile and dynamic greeting
- Configurable language, locale, timezone, date and calendar preferences
- 12-hour / 24-hour live clock with optional seconds
- Gregorian and Hijri calendar support
- Reminders and recurrence
- Custom timetables with duration calculation and conflict validation
- Habit tracking and streaks
- Namaz/prayer tracking
- Pomodoro focus sessions
- Exercise and weight history
- Pages for user-created areas
- Universal Nodes with arbitrary nesting
- Capability configuration and runtime
- Page activity/history
- Dashboard widgets, analytics and configurable layouts
- Settings-based dashboard configuration
- Legacy specialist capabilities retained during architecture consolidation

## Dashboard rules

- Dashboard is a fixed system area.
- The greeting is a top-level heading, not a grid card.
- The configured greeting prefix and time-based greeting are displayed on separate lines.
- The live clock is displayed in the Dashboard header, outside the configurable widget grid.
- The Dashboard itself is not the place for dashboard customization controls.
- Dashboard layout/widget customization is managed through Settings.
- The clock respects the user's configured format and uses two-digit seconds when seconds are enabled.

## Architecture

FocusOS follows a **Pages + Nodes + Tools + Records** model:

1. **Pages** are configurable user-created workspaces and may contain multiple tool views.
2. **Nodes** are universal user-defined objects with an independent hierarchy and preserved value/history data.
3. **Tools** provide standalone and Page-embedded views over the same underlying records.
4. **Records** remain independent of the Page that displays them; Page associations affect organization, not ownership.
5. **Dashboard, Pages, Calendar, and Settings** are the fixed system areas. Tools have a separate launcher.
6. **Configuration** controls preferences, regional settings, dashboard layout, tool defaults, and per-view overrides.
7. **Legacy specialist modules** remain only for compatibility while data is migrated through explicit, reversible workflows.
8. **Awwab** is deferred until the FocusOS foundation is stable.

## Data and safety principles

- Preserve real user history.
- Never silently delete or rewrite user data.
- Avoid automatic migrations without explicit consent.
- Keep hierarchy/progress rules in pure, testable domain modules.
- Do not extend the superseded fixed Study/Work schema.
- Prefer incremental changes with verification before deployment.

## Local development

```bash
npm install
npm run dev
```

Create `.env` from `.env.example`. Never commit secrets.

## Verification

Run the local checks before opening a pull request or deploying:

```bash
npm run lint
npm test
npm run build
```

### Cloud browser smoke test

GitHub Actions runs the workflow in `.github/workflows/production-smoke.yml` on pushes to `main`, by manual dispatch, and weekly. It runs the existing test suite and production build, then launches Chromium with Playwright to smoke-test the deployed homepage.

- View runs: https://github.com/mdanasaaq-design/FocusOS/actions
- Current smoke-test coverage: HTTP response, visible page content, and uncaught page-level JavaScript errors.
- This smoke test does not cover authenticated workflows, Firestore security rules, or data persistence. Those require dedicated end-to-end and emulator tests.
- Keep test credentials in GitHub Actions secrets. Never commit credentials or use real user data for destructive tests.

Check `CURRENT_VERIFICATION.md` for the observed release-verification state and `tasks.md` for outstanding quality work.

Pure domain checks can also be run directly:

```bash
node scripts/test-progress.mjs
node scripts/test-nodeTree.mjs
node scripts/test-nodeValidation.mjs
```

## Firebase deployment

```bash
npm run build
firebase deploy
```

Rules only:

```bash
firebase deploy --only firestore:rules
```

## Repository documentation

Read `AGENTS.md` and `rules.md` before making repository changes. Agent-specific instructions in `CLAUDE.md` supplement these rules and must be reconciled with the current source-of-truth documents.

- `README.md` — project overview, setup, and repository entry points
- `AGENTS.md` — repository-wide workflow, documentation, safety, and completion rules
- `rules.md` — FocusOS product, data, capability, UI, and deployment rules
- `prd.md` — intended product behavior and acceptance criteria
- `architecture.md` — technical contracts, domain boundaries, and data-integrity rules
- `design.md` — visual language, navigation, interaction, responsive, and accessibility rules
- `docs/DECISIONS.md` — durable product and architecture decisions
- `tasks.md` — implementation roadmap and task status
- `CURRENT_VERIFICATION.md` — observed checks, CI evidence, deployment facts, and release gaps
- `PROJECT_STATUS.md` — current working state and next priorities
- `memory.md` — concise durable project context; reconcile it with current product decisions
- `CLAUDE.md` — instructions for Claude implementation sessions
- `CHANGELOG.md` — chronological change history
- `APP_BENCHMARK.md` — product and quality benchmark
- `AUDIT/` — historical audit evidence

## Project structure

```text
src/
├── components/       Shared UI components
├── data/             Firestore data access
├── domain/           Pure business rules
├── lib/              Firebase, auth, dates, preferences and helpers
├── modules/          Capability/dashboard registries
├── pages/            Application screens
└── App.jsx           Routing and application composition

tests/                Automated tests
scripts/              Plain Node verification scripts
e2e/                  End-to-end test area
firestore.rules       Firestore security rules
firebase.json         Firebase configuration
```


## Firebase Web configuration and production deployment

The Firebase Web configuration is embedded into the Vite bundle at build time. Before building for production, populate the local `.env` file with the six `VITE_FIREBASE_*` values from **Firebase Console → Project settings → General → Your apps → Web app configuration**. In particular, `VITE_FIREBASE_API_KEY` must be the valid Web API key for project `focusos-7cd08`; do not use emulator/demo values in a production build.

After correcting the configuration, run the guarded Hosting deployment command. It checks the production Firebase settings, builds the bundle, and then deploys Hosting:

```bash
npm run deploy:hosting
```

Then verify the deployed app with the production smoke workflow. A successful HTTP response is not sufficient: the smoke test must confirm that the sign-in screen or authenticated navigation actually renders.
