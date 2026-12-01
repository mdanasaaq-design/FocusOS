# CLAUDE.md — FocusOS Implementation Instructions

Before working, read root `../AGENTS.md` and `../CLAUDE.md` as discovery pointers, then read `AGENTS.md`, `rules.md`, and this file in full. Check `PROJECT_STATUS.md`, `tasks.md`, `CURRENT_VERIFICATION.md`, and the relevant source-of-truth documents. `AGENTS.md` defines the repository-wide workflow; `rules.md` defines FocusOS-specific rules. If this file conflicts with the current `architecture.md`, `prd.md`, `design.md`, or repository identity, reconcile the stale instruction rather than following it blindly. See `PROJECT_STATUS.md` for current work and `CHANGELOG.md` for history.

Current repository: `mdanasaaq-design/FocusOS`. Current Firebase project: `focusos-7cd08` (Hosting: `https://focusos-7cd08.web.app`). Do not use historical repository or Firebase identifiers elsewhere in this file as active configuration.

## What this project is

FocusOS — a single-user personal operating system. The current product is designed around one owner, while its architecture must preserve clear ownership boundaries and remain extensible around this principle:

> FocusOS provides the tools; the user builds their own FocusOS.
> FocusOS should adapt to the user — the user should not have to adapt to
> FocusOS.

FocusOS is NOT fundamentally a student productivity app, an academics
tracker, a timetable app, a habit tracker, a prayer tracker, or a Pomodoro
app. Those are all *capabilities* it currently has, not what it
architecturally is. Currently live/enabled capabilities: a generic
Study/Work hierarchy, a Calendar with Hijri dates and recurring reminders,
Timetables, Habits, Namaz (5 daily prayers), Pomodoro, Exercise, and Tasks
(data intact, currently not exposed in navigation — see "Tasks" below).
Future capabilities (Goals, Finance, Screen Time, etc.) are expected and
the architecture must not make them hard to add.

**Architecture read order for any new session working on this repo:**
read this file in full, then read `PROJECT_STATUS.md`'s architecture
sections before touching any code related to Study/Work, the generic node
system, configuration, or the module registry — those areas have gone
through several rounds of design correction and the *locked decisions*
below are not optional interpretations.

## Multi-account collaboration protocol (READ THIS FIRST)

FocusOS may use multiple Claude accounts as bounded implementation workers. Accounts do not share context automatically. The current assignment is the exact work-package prompt supplied by ChatGPT, not an inferred next task.

Each worker must:
1. Read this file, AGENTS.md, rules.md, MASTER_COMPLETION_PLAN.md, WORK_PACKAGE_BACKLOG.md, PROJECT_STATUS.md, the relevant tasks/checklist sections and applicable source-of-truth documents.
2. Use only the exact branch, base SHA, source excerpts, contracts and file allowlist supplied in the prompt. Do not infer implementation from docs alone.
3. Work only on the assigned package. Do not modify or redesign files outside its allowlist. Shared files and integration surfaces are reserved unless explicitly assigned.
4. Preserve accepted decisions, stable IDs, Firestore paths/schemas, routes, data, compatibility wrappers and behavior unless explicitly authorized otherwise.
5. Return complete unified diffs for existing files and complete contents for new files directly in chat. Never create, edit or upload project files; never commit, push, merge or deploy.
6. Identify imports, dependencies, callers, integration points, assumptions, risks and tests. Include exact test commands and observed output; distinguish checks run from checks merely proposed.
7. Update only documentation assigned in the prompt. Do not independently rewrite shared status, roadmap or verification files unless assigned.
8. If the account reaches its usage limit, provide a continuation handoff containing package ID, base SHA, accepted checkpoint, completed/remaining work, exact proposed files, unresolved items and the complete latest diff. The next account continues from this checkpoint without restarting or broadening scope.
9. Do not claim repository changes, commits, pushes, merges or deployments. ChatGPT reviews and integrates accepted output.

Different Claude accounts may work simultaneously only on independent packages with non-overlapping file ownership and frozen interfaces. Never allow two accounts to edit the same file set. ChatGPT owns architecture, assignment, final review, repository integration, verification, documentation synchronization and delivery.

## Documentation location and synchronization

All maintained project documentation is under ``. Root `README.md`, `AGENTS.md` and `CLAUDE.md` are short discovery entry points only. Do not create or maintain project documentation in the repository root. When a product rule, architecture contract, implementation behavior, workflow, or status changes, identify and update every affected document in the same change set. Update `DECISIONS.md` for durable decisions, `CHANGELOG.md` for meaningful changes, `PROJECT_STATUS.md` for handoff state, and `CURRENT_VERIFICATION.md` only for evidence actually observed. Update `README.md` whenever the documentation inventory changes. Resolve contradictions explicitly; never leave conflicting rules in separate documents.

## Current delivery workflow (owner-approved)

Perplexity supplies technical research and evidence when requested; it does not deliver implementation code or make final architecture decisions. Claude is the implementation engineer and returns code directly in chat as unified diffs or complete contents for new files. Claude must not independently create or modify repository files, commit, push, merge, force-push or deploy. ChatGPT is the project architect and integration lead: it inspects the actual repository, prepares Claude prompts, independently reviews returned code, integrates approved changes itself through authorized GitHub tools, runs and records verification, and maintains documentation. ChatGPT should create/update repository files, commit, and push directly to the designated working branch whenever authorized tools permit. A pull request is not required by default and must not be introduced merely as a routine delivery step; use one only when repository protections, an explicit owner request, or a concrete risk/review requirement makes it necessary. The owner is product owner and final approver for scope, risky data changes, merges and production deployments. See `IMPLEMENTATION_WORKFLOW.md`.

## File Handoff Rule (hard requirement)

**Never regenerate the whole project.** Only give the user files that
actually changed, clearly labeled: "NEW FILE", "REPLACE ENTIRE FILE", or
"EDIT — <description of what changed>". This project has been broken
before by whole-project zip handoffs causing folder duplication and lost
git history. Small, precise diffs only.

## Critical rules — do not violate

- Do NOT rebuild the project from scratch under any circumstance.
- Do NOT remove or break existing working functionality without explicit
  instruction.
- Do NOT change the Firebase project (`focusos-7cd08`) without explicit user approval.
- Do NOT weaken `firestore.rules` — every user document must stay scoped
  to `users/{uid}/...` with `request.auth.uid == uid`.
- Do NOT hardcode the user's name anywhere — always read from
  `profile.name` via `subscribeProfile`.
- Do NOT build Study/Work (or any future hierarchical capability) as a
  fixed-depth schema — NOT `studyPrograms → studySubjects → studyContents`,
  not any other fixed number of levels. This was tried (see CHANGELOG.md,
  the commit implementing Study/Pomodoro/Exercise) and does not meet the
  requirement: it cannot represent real examples like
  `College → Semester 5 → AI → Unit 1 → Neural Networks` (5 levels). Use
  the generic `nodes` hierarchy instead — see "Generic node system" below.
  This is a locked architecture decision, not a style preference.
- Do NOT hardcode a fixed list of "content types" (lecture/video/book/
  chapter/etc.) as a schema-level enum. A node's `name` is fully
  user-defined; FocusOS does not need to know what a node "is" beyond its
  `moduleKey` and `tracking.type`.
- Do NOT add any automatic, unconditional data migration to the app's
  login/startup flow. Any import between collections (e.g. `subjects` into
  the generic `nodes` system) must be explicit (a button the user clicks),
  opt-in, non-destructive to the source collection, and must not hardcode
  any institutional/personal label into the data it creates — the user
  names anything it creates. See `src/lib/data.js`'s
  `migrateAcademicsToStudy_DISABLED_DO_NOT_CALL` for what NOT to do and
  why it was disabled.
- Do NOT let a user invent an arbitrary `moduleKey` value on a generic
  node, and do NOT let a user add an arbitrary entry to the module
  registry (`src/modules/registry.js`). Both are FocusOS-controlled closed
  sets. Users control node `name`, `parentId`/hierarchy placement, and
  (via configuration, once built) module visibility/order — never the
  identifiers themselves.
- Do NOT delete a feature's Firestore data as a way of disabling that
  feature. Visibility is a configuration concern (`config/main`,
  `src/modules/registry.js`); data is a persistence concern. They must
  stay decoupled. (This is why Tasks' data and CRUD functions in
  `data.js` were kept even while its nav/route were removed — the nav
  removal was the wrong mechanism and should eventually be replaced with
  a config-driven toggle, not deleted data.)
- Do NOT expose `.env` or commit real Firebase keys to git (already
  gitignored — keep it that way).
- Do NOT use localStorage for important application data — Firestore only.
  localStorage is fine only for harmless UI prefs (e.g. sidebar collapsed
  state — already implemented this way).
- Do NOT introduce a second Hijri-calendar implementation — reuse
  `src/lib/hijri.js`.

## Generic node system (locked architecture)

For genuinely hierarchical, trackable domains (Study/Work today; possibly
Goals/Health/Skills later, each added deliberately as its own `moduleKey`
when actually built) — NOT for everything. Calendar events, reminders,
timetable entries, Pomodoro sessions, exercise logs, and similar
feature-specific data stay in their own collections, as they already are.
This is a hybrid architecture, not a universal entity/type/properties/
relations database — do not generalize it further than this.

```
users/{uid}/nodes/{nodeId}
{
  id
  moduleKey: "core" | "study"   // closed set (NODE_MODULE_KEYS in src/modules/registry.js), FocusOS-controlled only
  parentId: string | null
  path: [ancestorId, ...]       // ancestors only, excludes self, derived from parentId
  name: string                   // fully user-defined
  order: number
  archived: boolean

  tracking: {
    type: "checkbox" | "count" | "duration" | "target" | "percentage" | "manual" | "derived"
    target: number | null
    unit: string | null
    period: "daily"               // only "daily" implemented; field exists for future extension
  }
  createdAt
  updatedAt
}

users/{uid}/nodes/{nodeId}/values/{date}
{ value: boolean | number, updatedAt }
```

Pure logic contracts already implemented and tested — use these, do not
reimplement hierarchy/progress math inline in a page or in `data.js`:
- `src/domain/nodeTree.js` — `computeNodePath`, `computeDescendantPathUpdates`,
  `childrenOf`, `hasAncestor`, `wouldCreateCycle`
- `src/domain/progress.js` — `calculateLeafProgress`,
  `aggregateChildrenProgress` (average only — do not add weighted/sum/
  any/all without a concrete approved requirement), `computeNodeProgress`

Verify with: `node scripts/test-nodeTree.mjs` and `node scripts/test-progress.mjs`.

**Implemented:** `src/data/nodes.js` provides Firestore CRUD for `nodes` and
`nodes/{id}/values/{date}`. The generic Page/Node runtime and configurable
Dashboard are now implemented; remaining architectural work should be driven
by `PROJECT_STATUS.md` and current code, not by the old Study UI assumptions.

## Module registry & configuration (locked architecture)

`src/modules/registry.js` currently contains two different contracts:
- `NODE_MODULE_KEYS` / `isValidNodeModuleKey`: the active, closed namespace
  contract for `nodes.moduleKey` (currently `core` and legacy `study`).
- `MODULES` / `isModuleEnabled`: legacy navigation metadata with no active
  source-code consumer; it is not the current Sidebar/navigation registry.
Do not add Node namespaces casually. Do not treat the legacy `MODULES`
array as an implemented user-configurable navigation system. The two
contracts must not be conflated.

`users/{uid}/config/main` is implemented (see `src/lib/data.js` and
`src/lib/preferences.js`) and holds the user's FocusOS preferences;
`users/{uid}/config/tools` holds global tool defaults
(`src/data/toolSettings.js`). The legacy `isModuleEnabled` helper can read an optional `enabledModules`
array, but the current Sidebar builds its fixed navigation links directly;
there is no active user-configurable module-visibility flow. Do not build
one as part of source restructuring. Any future navigation configuration
requires a separate product decision and must never delete underlying data.

## Frontend layering (incremental direction, not a rewrite mandate)

New code for genuinely hierarchy/progress-related pure logic goes in
`src/domain/` (zero Firebase, zero React — must be `node`-testable in
isolation, following the pattern in `nodeTree.js`/`progress.js`).
Firestore CRUD, as it's split out of the single `data.js` file over time,
goes in `src/data/` (one file per domain). This split happens
incrementally, whenever a file is next touched for another reason — do
not do a big-bang reorganization of working code just to match this
structure.

Dependency direction: `pages` -> `components`/`data`/`domain`/`modules`/
`lib/auth.jsx`. `data` -> `domain` + Firebase only (never imports from
`pages`/`components`). `domain` -> nothing but other `domain` files (no
Firebase, no React). `modules/registry.js` is metadata only.

## Tech stack

- React + Vite + Tailwind CSS
- Firebase: Auth (email/password, single user), Firestore, Hosting
- react-router-dom, lucide-react (icons), date-fns (installed, use where
  it simplifies date math over hand-rolled logic)
- No backend server — Firestore is the only persistence layer

## Architecture map

src/
domain/ — pure logic, zero Firebase/React, node-testable (see scripts/)
nodeTree.js, progress.js — generic node hierarchy + progress contracts
modules/
registry.js — Node namespace contract plus unused legacy navigation metadata
tools/
registry.js — versioned Tool Registry: stable tool keys, views, config
schemas, Page tool-view placements (8 tools, all stored in `activity`)
data/ — Firestore CRUD per domain (pages.js, nodes.js, ...)
application/ — use-case coordination (pageLifecycle.js, nodePathWrites.js)
lib/
firebase.js — Firebase app init (reads .env via import.meta.env)
auth.jsx — AuthContext: user, login(), logout()
data.js — legacy and specialist-feature Firestore reads/writes
(subjects, tasks, habits, Study, Pomodoro, Exercise, timetables, prayer
logs, config/main). Newer domains live in src/data/ (see "Frontend
layering" above); put new domain CRUD there.
dates.js — date math: todayKey, daysUntil, formatDate,
getMonthGrid, isSameDay, currentStreak, last30Days
hijri.js — Gregorian<->Hijri conversion (tabular/civil algorithm,
±adjustmentDays offset from profile settings)
reminders.js — recurrence logic: occursOnDate(), nextOccurrence()
timetable.js — duration/conflict validation for Timetables
study.js — old fixed-schema Study helpers with no active source importer;
retain until Phase 9 reference and data-compatibility review
components/
Sidebar.jsx — collapsible nav, localStorage-persisted collapse state
Layout.jsx — wraps authenticated pages with Sidebar
Logo.jsx — brand mark (SVG monogram). Keep import casing consistent across platforms.
ProgressRing.jsx — circular progress SVG; currently unused/dead code
LiveClock.jsx, TimePicker.jsx, StatCard.jsx
pages/
Login.jsx, ProfileSetup.jsx, Settings.jsx
Dashboard.jsx — configurable Home surface driven by saved dashboard layouts;
new dashboard work should preserve user positioning and configuration
Calendar.jsx — Gregorian+Hijri grid + full reminders CRUD
Timetables.jsx, Habits.jsx
Academics.jsx — legacy Subjects -> Units -> Notes; no current route/importer;
retain until Phase 9 reference and data-compatibility review
Study.jsx — CURRENTLY uses the generic nodes hierarchy for Study/Work. Legacy study collections remain only for compatibility/data preservation.
Pomodoro.jsx, Exercise.jsx — feature-specific, own collections
Tasks.jsx — legacy page component with no current route/importer. The active Tasks experience is the registered standalone/Page tool at `/tools/tasks`.
Pages.jsx — Page Builder; UserPage.jsx — Page runtime; NodeDetail.jsx
ToolLauncher.jsx, StandaloneTool.jsx — Tools launcher and standalone tools
SettingsHub.jsx — Settings landing, Trash, backup export, legacy imports
ComingSoon.jsx — placeholder component with no current route/importer
App.jsx — routing + Gate component (auth check -> profile check -> render)


## Firestore data model

All data lives under `users/{uid}/...`. Current collections:

users/{uid}/profile/main { name, hijriAdjustmentDays, createdAt }
users/{uid}/meta/habitList { habits: [{id, name}] }
users/{uid}/meta/seeded { seededAt } — guards one-time seed
users/{uid}/habitLogs/{YYYY-MM-DD} { [habitId]: true }
users/{uid}/subjects/{id} { name, type: 'backlog'|'sem5',
units: [{id,name,topics,notes,done}] }
users/{uid}/tasks/{id} { title, category, dueDate, completed,
completedAt, createdAt }
users/{uid}/deadlines/{id} { title, date, type }
users/{uid}/reminders/{id} { title, description, date, time, type,
repeat, createdAt }


Also live: `timetables/{id}`, `timetableCompletions/{date}`,
`pomodoroSessions/{id}`, `exerciseLogs/{id}`, `weightLogs/{date}`.

`studyPrograms/{id}`, `studySubjects/{id}`, `studyContents/{id}` also
currently exist (written by `Study.jsx`) but are being replaced — see
"Generic node system" above. Do not add new fields or features to these
three collections; new Study/Work work happens on `nodes` instead.

Current (checked in source at `beb203d`): `pages/{pageId}`, `nodes/{nodeId}`
(with `values/{date}` and `activity` subcollections), `activity/{id}` (shared
Page capability activity; the Tool Registry's records for all 8 tools),
`config/main`, `config/tools`, and `prayerLogs/{date}`. Continue to verify
actual code before treating this list as exhaustive.

## Design system

- Colors (Tailwind config, do not introduce ad-hoc hex values elsewhere):
  `ink` (950-500, dark backgrounds), `parchment` (100-300, text),
  `brass` (400-600, primary accent/CTA), `teal` (400-600, success/on-track),
  `clay` (400-600, urgent/danger)
- Fonts: `font-display` (Source Serif 4, headings), `font-body` (Inter, everything else)
- Card pattern: use the `.card` utility class (`bg-ink-800 border border-ink-600/60 rounded-card shadow-card`)
- Icons: lucide-react only, size 16-18 inline

## Testing discipline (required before handing off any batch)

1. Use Node 24 (the documented standard, matching the primary CI workflow). `npm run build`
   must complete with 0 errors (warnings about chunk size are fine, ignore).
2. `npm run lint` must show 0 errors (existing warnings are tracked in
   `PROJECT_STATUS.md`) and `npm test` must pass.
3. Manually reason through the feature's logic — e.g. recurrence math for
   reminders was verified with node one-off scripts before shipping, not
   just "looks right." For anything touching `src/domain/`, run the
   committed scripts in `scripts/` (`node scripts/test-progress.mjs`,
   `node scripts/test-nodeTree.mjs`) and add new cases there rather than
   one-off, uncommitted verification — these are meant to accumulate.
4. Never claim something is tested/working without actually running the
   build command in this session.

Notes on what `npm test` covers: it does not run `scripts/test-progress.mjs`
or `scripts/test-nodeValidation.mjs`, so run them explicitly
(`scripts/test-nodeValidation.mjs` currently fails; see
`CURRENT_VERIFICATION.md`). The Firestore-emulator checks
(`scripts/test-firestore-rules.mjs`, `scripts/test-nodePathRepair-emulator.mjs`)
and the Playwright E2E suite run in CI against the Firebase emulators and are
not part of `npm test`. Passing CI is not verification of the deployed site
or deployed Firestore rules.

## Git & deploy commands (for reference — the owner runs deployments; Claude does not deploy)

```powershell
npm install
npm run dev        # test locally first
npm run build
firebase deploy
git add .
git commit -m "..."
git push
```

Firebase project alias: `default` -> `focusos-7cd08`. Live Hosting site:
`https://focusos-7cd08.web.app`. Local project folder: environment-specific
(do not assume a fixed path). GitHub repo: `mdanasaaq-design/FocusOS`.

Prefer `npm run deploy:hosting` for Hosting (it runs
`scripts/check-production-firebase-config.mjs`, builds, and deploys Hosting
only). Deploy Firestore rules separately (see `rules.md`, Deployment Rules).

## Documentation references

Before implementation, consult the relevant subject guide:
- Product and acceptance criteria: `prd.md`, `features.md`, `MVP_AND_INTEGRATION.md`.
- Domain/data contracts: `architecture.md`, `database.md`, `api.md`.
- Security: `security.md`, `firestore.rules`.
- UI/UX: `design.md`.
- Setup and verification: `SETUP.md`, `testing.md`, `debugging.md`.
- External systems: `integrations.md`.
- Backlog and handoff: `tasks.md`, `PROJECT_STATUS.md`, `CURRENT_VERIFICATION.md`.

Claude's output is chat-only code. ChatGPT independently validates it against the current branch before integration.
