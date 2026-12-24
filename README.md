# FocusOS

## Current repository status — 2026-12-24

FocusOS is an existing React + Vite + Firebase personal operating system. The goal is to complete and harden the existing product, preserving working features and user data.

**Current phase:** Phase 4 — Frontend application foundation is in progress on [PR #97](https://github.com/mdanasaaq-design/FocusOS/pull/97). Phases 0–3 are complete and merged. The signed-out Gate null-profile dereference has a code correction in src/App.jsx (81da9c3). Latest exact-head CI #51566042114 passed verify and all Firestore emulator checks, but authenticated Playwright failed (13 passed, 20 failed): the shared login helper cannot find the expected Pages navigation link after sign-in. Root cause remains under investigation. Phase 4 is not verified; see PROJECT_STATUS.md and CURRENT_VERIFICATION.md. See [PROJECT_STATUS.md](PROJECT_STATUS.md) and [CURRENT_VERIFICATION.md](CURRENT_VERIFICATION.md).

The approved sequence is defined only in [docs/MASTER_DEVELOPMENT_ROADMAP.md](docs/MASTER_DEVELOPMENT_ROADMAP.md). Do not restart completed phases or begin dependent phases before their exit gates pass.

## Project documentation and execution plan

- [Repository documentation index](docs/README.md) — current documents, ownership and archive structure.
- [Repository rules](AGENTS.md) and [FocusOS rules](rules.md).
- [Product requirements](prd.md), [product direction](PRODUCT_DIRECTION.md), [architecture](architecture.md), and [UX specification](design.md).
- [Master development roadmap](docs/MASTER_DEVELOPMENT_ROADMAP.md) — sole active phase order and exit gates.
- [File ownership matrix](docs/FILE_OWNERSHIP_MATRIX.md) — file ownership and controlled reopen policy.
- [Active backlog](tasks.md) — implementation tasks by phase.
- [Project status](PROJECT_STATUS.md) — current state and next execution.
- [Current verification](CURRENT_VERIFICATION.md) — evidence for the current baseline and active branch.
- [Continuous product audit](docs/CONTINUOUS_PRODUCT_AUDIT.md) — findings and traceability.
- [Decisions](docs/DECISIONS.md) — accepted durable decisions.
- [UI design system](docs/UI_DESIGN_SYSTEM.md) and [site map](docs/FOCUSOS_SITE_MAP.md).
- Historical plans, audit snapshots and superseded status records are under [docs/archive/](docs/archive/README.md).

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

## Current implementation inventory

These areas exist in the repository, but implementation and verification status varies; this list is not a claim that every workflow has passed release acceptance.

- Profile and dynamic greeting
- Configurable language, locale, timezone, date and calendar preferences (D-020: device timezone for new accounts with Asia/Kolkata fallback; saved settings preserved)
- 12-hour / 24-hour live clock with optional seconds
- Gregorian month Calendar with secondary Hijri date display; a primary Hijri month grid is not implemented
- Calendar reminders and recurrence; D-016 distinguishes Repeat from reminder-time metadata, with no notification delivery claim
- Legacy Timetables with duration calculation and conflict validation; retained as a non-primary compatibility surface under D-018, with no separate-product expansion pending UX definition
- Habit tracking and streaks (long-history calculation and migration-read costs remain under audit)
- Focus Sessions and saved history; the legacy Pomodoro route remains pending compatibility review
- Workouts and Measurements; legacy Exercise and weight-history routes remain pending consolidation
- Pages for user-created areas, including an optional feature checklist at creation
- Universal Nodes with arbitrary nesting
- Built-in and user-created capability configuration; typed custom-field behavior is not yet consistent across all views
- Page activity/history
- Dashboard widgets, analytics and configurable layouts; live Page/Node capability bindings remain incomplete
- Settings contains one global preference editor and separate Dashboard configuration; Pages is the sole Page Builder
- Legacy prayerLogs data is preserved for backup/migration compatibility; there is no current prayer-tracking UI route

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

The standard `npm test` command already runs the Node-tree and Node-validation scripts. The progress-domain script is currently manual-only and is not part of CI (AUD-100):

```bash
node scripts/test-progress.mjs
```

## Firebase deployment

> **Reference commands only — deployment is currently blocked.** Do not execute these commands until AUD-060 and AUD-079 are corrected and the owner explicitly approves the operation.

```bash
npm run build
firebase deploy --only hosting --project focusos-7cd08
```

Rules only:

```bash
firebase deploy --only firestore:rules --project focusos-7cd08
```

## Repository documentation

- `AGENTS.md` — repository-wide workflow, safety, and completion rules
- `CLAUDE.md` — Claude's documentation and independent-review brief
- `rules.md` — FocusOS-specific product, data, capability, UI, and deployment rules
- `prd.md` — intended product behavior and acceptance criteria
- `architecture.md` — technical contracts, domain boundaries, and data-integrity rules
- `design.md` — visual, interaction, responsive, and accessibility rules
- `docs/DECISIONS.md` — durable product and architecture decisions
- `docs/MASTER_DEVELOPMENT_ROADMAP.md` — sole active sequential phase plan and exit gates
- `docs/FILE_OWNERSHIP_MATRIX.md` — primary file ownership and freeze/reopen policy
- `docs/CONTINUOUS_PRODUCT_AUDIT.md` — current audit findings and requirements traceability
- `docs/archive/planning/PROJECT_AUDIT_AND_PHASE_PLAN.md` and `docs/archive/planning/PHASE_EXECUTION_CHECKLIST.md` — historical plans only
- `tasks.md` — detailed task inventory
- `PROJECT_STATUS.md` — current project state and next priority
- `CURRENT_VERIFICATION.md` — observed verification and release evidence
- `memory.md` — concise durable project context
- `CHANGELOG.md` — chronological change history
- `docs/research/APP_BENCHMARK.md` — historical specialist-app pattern research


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

**Deployment is currently blocked by open release-gate findings.** The preflight does not mirror Vite's production environment-file precedence (AUD-060), and the Hosting script does not explicitly pin the Firebase project (AUD-079). Do not run `npm run deploy:hosting` or change Firestore rules until these findings are corrected and the owner explicitly approves the operation.

For any future authorized manual deployment, always specify `--project focusos-7cd08` explicitly as shown above. After the deployment workflow is corrected and approved, verify the deployed app with the production smoke workflow. A successful HTTP response is not sufficient: the smoke test must confirm that the sign-in screen or authenticated navigation actually renders.
