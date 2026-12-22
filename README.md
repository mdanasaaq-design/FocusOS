# FocusOS

## Current development roadmap — 2026-12-22

FocusOS is being developed as a Personal Operating System across three quality dimensions: Engineering, Product and Experience. The active sequential roadmap is docs/MASTER_DEVELOPMENT_ROADMAP.md; primary file ownership and freeze rules are in docs/FILE_OWNERSHIP_MATRIX.md.

**Current phase:** Phase 3 — UI and design system is being implemented on `phase/3-ui-design-system`. Previous phase: Phase 2 — UX and information architecture is complete and merged through PR #94 as `2b3b918` on 2026-12-22. Exact-head Phase 3 CI is pending. The continuous audit records 95 active implementation findings through AUD-110 (14 P1, 78 P2, 3 P3; no active P0); seven Phase 0 and three Phase 1 findings are verified/closed, AUD-030 is transferred to Phase 4, and AUD-022, AUD-068 and AUD-109 are withdrawn. The audited e6acb1d baseline includes 150 tracked files (77 under src/); pre-merge main contained 142 tracked files (72 under src/), and current main after the Phase 1 merge contains 147 tracked files (72 under src/); five additional domain modules exist only on unmerged PR #91; all 77 source files, nine unit/domain test files, 57 E2E test bodies/fixtures/helpers, 16 test/support/config scripts, both workflows, Playwright configs, production smoke test and primary runtime/build configuration received full-file review. The generated package-lock was assessed through dependency-version and npm audit evidence, not manually line by line. All 14 PRD acceptance criteria are mapped, and the 95 remaining findings have one owner phase, impact, required correction and closure verification. The 70-file PR #91 change set is fully mapped and preserved. No application code or runtime tests were changed/run during the Phase 0 closeout. The earlier PR #91 CI recorded a Goal timezone/date-boundary failure (AUD-011); current Phase 1 date contracts are verified, while preference readiness and feature-consumer integration remain in their owner phases. The previous Phase 0–4 feature-package plan is historical.

**Current baseline:** the audited integration branch is work/phase-2-3-mainline-integration at e6acb1d; PR #91 is open and draft. Phase 1 implementation from phase/1-architecture-contracts was merged through PR #93 as squash commit 76702e2. Final exact-head CI run #50821937323 and E2E passed; the audit inventory distinguishes the 150-file e6acb1d baseline from the pre-merge main base and preserves PR #91's five additional domain modules as unmerged source material. PR #91's changes are preserved but not accepted as a complete release. See PROJECT_STATUS.md and CURRENT_VERIFICATION.md for exact evidence. PR #92 is closed as superseded by PR #93.

FocusOS is a customizable personal operating system for organizing life, tracking progress, and building a personal workflow that adapts to the user.

> **FocusOS provides the tools; the user builds their own FocusOS.**


## Project documentation and execution plan

- Active sequential roadmap: docs/MASTER_DEVELOPMENT_ROADMAP.md
- File ownership and freeze matrix: docs/FILE_OWNERSHIP_MATRIX.md
- Audit findings and coverage: docs/CONTINUOUS_PRODUCT_AUDIT.md
- Historical package plan/checklist: docs/PROJECT_AUDIT_AND_PHASE_PLAN.md and docs/PHASE_EXECUTION_CHECKLIST.md (not active)

- [UX and interaction specification](design.md) — authoritative user journeys, navigation and interaction contracts.
- [UI design system](docs/UI_DESIGN_SYSTEM.md) — semantic tokens, shared primitives, responsive rules and accessibility baseline.
- [Canonical site map](docs/FOCUSOS_SITE_MAP.md) — routes, product surfaces and user-flow inventory.
- [Master development roadmap](docs/MASTER_DEVELOPMENT_ROADMAP.md) — active sequential phases, dependencies and exit gates.
- [File ownership matrix](docs/FILE_OWNERSHIP_MATRIX.md) — primary phase owner and freeze rules for every audited file.
- [Continuous product audit](docs/CONTINUOUS_PRODUCT_AUDIT.md) — audit coverage, findings and requirements traceability.
- [Historical package plan](docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [historical checklist](docs/PHASE_EXECUTION_CHECKLIST.md) — retained for traceability, not active execution.
- [Historical Phase 0 source-audit snapshot](docs/PHASE0_SOURCE_AUDIT.md) — 2026-12-03 baseline only; use the continuous audit for current evidence.
- [Project status](PROJECT_STATUS.md) — current baseline, active phase, and next priority.
- [Tasks and roadmap](tasks.md) — traceable task inventory; the phased plan controls execution order.
- [Current verification](CURRENT_VERIFICATION.md) — observed test/CI evidence and deployment status.
- [Product direction](PRODUCT_DIRECTION.md) — user-facing product contract.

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
- Settings-based global and Dashboard configuration; duplicate settings surfaces remain under review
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
- `docs/PROJECT_AUDIT_AND_PHASE_PLAN.md` and `docs/PHASE_EXECUTION_CHECKLIST.md` — historical plans only
- `tasks.md` — detailed task inventory
- `PROJECT_STATUS.md` — current project state and next priority
- `CURRENT_VERIFICATION.md` — observed verification and release evidence
- `memory.md` — concise durable project context
- `CHANGELOG.md` — chronological change history
- `APP_BENCHMARK.md` — historical specialist-app pattern research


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
