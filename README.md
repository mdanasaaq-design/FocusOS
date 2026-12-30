# FocusOS

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


## Current development status — 2026-12-30

FocusOS is an existing React/Vite/Firebase Personal Operating System. The goal is to finish the existing product, preserve working behavior and user data, and avoid rebuilding stable modules.

**Main source baseline at start of this reconciliation:** `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`. Its mainline CI passed on this exact SHA (run #51945479421).

**Current execution:** Phases 0–3 and Phase 5 are complete and accepted. Phase 4 remains parked by product-owner direction; it is not complete and is not a dependency gate. Phase 6 — Database and backend foundation is next. PR #97 and PR #99 are unmerged Phase 4 candidates and are not active execution branches. See `PROJECT_STATUS.md`, `CURRENT_VERIFICATION.md` and `docs/MASTER_DEVELOPMENT_ROADMAP.md`. PR #92 is closed as superseded by PR #93.

FocusOS is a customizable personal operating system for organizing life, tracking progress, and building a personal workflow that adapts to the user.

> **FocusOS provides the tools; the user builds their own FocusOS.**


## Project documentation and execution plan

- Active sequential roadmap: docs/MASTER_DEVELOPMENT_ROADMAP.md
- December 31 scope: [Version 1 personal beta](docs/RELEASE_V1_2026-12-31.md).
- Future contracts: [Guided experiences](docs/GUIDED_EXPERIENCES_SPEC.md) and [Awwab](docs/AWWAB_ASSISTANT_SPEC.md).
- [Competitive and academic research](APP_BENCHMARK.md).
- File ownership and freeze matrix: docs/FILE_OWNERSHIP_MATRIX.md
- Audit findings and coverage: docs/CONTINUOUS_PRODUCT_AUDIT.md
- Historical package plan/checklist: [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md) (archived; not active)

- [UX and interaction specification](design.md) — authoritative user journeys, navigation and interaction contracts.
- [UI design system](docs/UI_DESIGN_SYSTEM.md) — semantic tokens, shared primitives, responsive rules and accessibility baseline.
- [Canonical site map](docs/FOCUSOS_SITE_MAP.md) — routes, product surfaces and user-flow inventory.
- [Master development roadmap](docs/MASTER_DEVELOPMENT_ROADMAP.md) — active sequential phases, dependencies and exit gates.
- [File ownership matrix](docs/FILE_OWNERSHIP_MATRIX.md) — primary phase owner and freeze rules for every audited file.
- [Continuous product audit](docs/CONTINUOUS_PRODUCT_AUDIT.md) — audit coverage, findings and requirements traceability.
- [Archived package plan](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [archived checklist](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md) — archived in Git history for traceability, not active execution.
- [Archived Phase 0 snapshot](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE0_SOURCE_AUDIT.md) — 2026-12-03 baseline only; use the continuous audit for current evidence.
- [Project status](PROJECT_STATUS.md) — current baseline, active phase, and next priority.
- [Tasks and roadmap](tasks.md) — traceable task inventory; the phased plan controls execution order.
- [Current verification](CURRENT_VERIFICATION.md) — observed test/CI evidence and deployment status.
- [Product direction](PRODUCT_DIRECTION.md) — user-facing product contract.
- [Approved technology stack](TECH_STACK.md) — existing stack, runtime and CI constraints.
- [Product and architecture blueprint](docs/FOCUSOS_PRODUCT_ARCHITECTURE_BLUEPRINT.md) — reconciled system blueprint.
- [Firestore schema](docs/DATABASE_SCHEMA.md) — current collection inventory, relationships, ownership, indexes, lifecycle and migration risks.
- [Deployment guide](DEPLOYMENT.md) — environment, verification, release blockers and rollback boundaries.

## Project identity

- **Name:** FocusOS
- **Repository:** `mdanasaaq-design/FocusOS`
- **Stack:** React + Vite + Tailwind CSS + Firebase
- **Firebase:** Authentication, Cloud Firestore, Hosting
- **Production:** `https://focusos-7cd08.web.app`
- **Default branch:** `main`

The approved long-term direction includes optional guided life experiences (career, study, time/routine, exercise/yoga, wellness and other user-defined areas), accessible instructional motion, and **Awwab**, an optional assistant that makes proposals through validated Tools and explicit user approval. These are future-phase requirements, not existing functionality. See the roadmap, guided experiences and Awwab specs.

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

> **Reference commands only — deployment is currently blocked.** Do not deploy until AUD-060, AUD-079 and AUD-103 are corrected and the owner explicitly approves the operation. See `DEPLOYMENT.md` for the complete environment and release gate.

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
- `TECH_STACK.md` — approved technology stack and runtime constraints
- `docs/DATABASE_SCHEMA.md` — observed Firestore schema, data ownership, query/index and backup contracts
- `DEPLOYMENT.md` — environment, release preflight, deployment blockers and rollback boundaries
- `design.md` — visual, interaction, responsive, and accessibility rules
- `docs/DECISIONS.md` — durable product and architecture decisions
- `docs/MASTER_DEVELOPMENT_ROADMAP.md` — sole active sequential phase plan and exit gates
- `docs/FILE_OWNERSHIP_MATRIX.md` — primary file ownership and freeze/reopen policy
- `docs/CONTINUOUS_PRODUCT_AUDIT.md` — current audit findings and requirements traceability
- [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md) and [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md) — historical plans only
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

## Release target and next action

The next source work is Phase 6 database/backend preflight and the pending owner decision on backup consistency (AUD-061). The December 31 personal beta targets already-supported daily workflows, exact-head tests and a private/staging fallback if any gate fails. Do not claim a 10/10 production release or deploy because the target date arrives. Full product development continues through guided experiences, Awwab and later mobility/ownership milestones.

## Documentation index and retired material

28 maintained Markdown files: 19 original essential contracts, six supporting references, and three new detailed specifications. Keep the roadmap, PRD, architecture, design system and release plan authoritative; the research and evidence files provide context, not competing instructions. 

Archived documentation is pinned in [Git history at bc3f50b](https://github.com/mdanasaaq-design/FocusOS/tree/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0); it is not active implementation guidance. Eight superseded snapshots were removed from the active tree; restore or read them only to investigate a historical decision:

- [AUDIT/APPENDIX_A_NARRATIVE_AND_SECTIONS.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/AUDIT/APPENDIX_A_NARRATIVE_AND_SECTIONS.md)
- [AUDIT/APPENDIX_B_FULL_BACKLOG_FOS-001_to_038.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/AUDIT/APPENDIX_B_FULL_BACKLOG_FOS-001_to_038.md)
- [AUDIT/CLAUDE_AUDIT_STATE.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/AUDIT/CLAUDE_AUDIT_STATE.md)
- [AUDIT/FINAL_CLAUDE_AUDIT.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/AUDIT/FINAL_CLAUDE_AUDIT.md)
- [AUDIT/FINAL_REMEDIATION_STATUS.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/AUDIT/FINAL_REMEDIATION_STATUS.md)
- [docs/PHASE0_SOURCE_AUDIT.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE0_SOURCE_AUDIT.md)
- [docs/PHASE_EXECUTION_CHECKLIST.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PHASE_EXECUTION_CHECKLIST.md)
- [docs/PROJECT_AUDIT_AND_PHASE_PLAN.md](https://github.com/mdanasaaq-design/FocusOS/blob/bc3f50b9e302f2dcd738db7fe5e1f7538d79d9d0/docs/PROJECT_AUDIT_AND_PHASE_PLAN.md)

No application source, configuration, database or deployment is changed by this documentation consolidation.

### Personal beta candidate

PR #101 is for isolated verification. See docs/RELEASE_V1_2026-12-31.md and docs/testing.md for the supported daily loop and its limitations. V4 exports preserve Firestore timestamps. Export while other devices are idle and check the downloaded file before relying on it. Imports remain additive.
