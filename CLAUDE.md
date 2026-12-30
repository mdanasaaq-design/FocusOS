# CLAUDE.md — FocusOS Implementation Instructions

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


Before working, read `AGENTS.md`, `rules.md`, this file, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/FILE_OWNERSHIP_MATRIX.md`. Then check `PROJECT_STATUS.md`, `tasks.md`, `CURRENT_VERIFICATION.md` and the relevant source-of-truth documents. `AGENTS.md` defines repository workflow; `rules.md` defines FocusOS-specific rules; the roadmap defines the only active phase order; the matrix defines file ownership. If this file conflicts with `architecture.md`, `prd.md`, `design.md` or current owner decisions, reconcile the stale instruction rather than following it blindly.

Current repository: `mdanasaaq-design/FocusOS`. Current Firebase project: `focusos-7cd08` (Hosting: `https://focusos-7cd08.web.app`). Do not use historical repository or Firebase identifiers elsewhere in this file as active configuration.

## Current execution direction — 2026-12-30

Phases 0–3 and 5 remain accepted; Phase 4 remains parked (PRs #97/#99 are unmerged, not an active gate). Phase 6 database/backend is next, beginning with its source/caller/test preflight and owner decision AUD-061. Follow `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md`. The December 31 personal beta is a conditional, scoped milestone; it is not a waiver of phase, acceptance or production gates. The long-term product now includes optional guided life experiences (Phase 12), Awwab (Phase 13), and ownership/mobility extensions (Phase 14). Do not implement dependent phases concurrently, rebuild existing systems, or deploy without approval.

## What this project is

**Current execution authority:** docs/MASTER_DEVELOPMENT_ROADMAP.md and docs/FILE_OWNERSHIP_MATRIX.md. Older phase instructions elsewhere in this file are superseded if they conflict with these documents.

FocusOS — a single-user personal operating system. The current product is designed around one owner, while its architecture must preserve clear ownership boundaries and remain extensible around this principle:

> FocusOS provides the tools; the user builds their own FocusOS.
> FocusOS should adapt to the user — the user should not have to adapt to
> FocusOS.

FocusOS is not fundamentally a student productivity app, timetable app, habit tracker or Pomodoro app. It is a configurable Personal Operating System. Its fixed system areas are Dashboard, Pages, Calendar and Settings; Tools are discovered through a separate launcher and may run standalone or as Page views. The repository still contains legacy specialist routes and storage alongside the newer Pages/Nodes/Tools architecture. Do not treat a legacy route, module-registry entry or stored collection as approval to keep it as a primary product surface. Current product scope is governed by prd.md, PRODUCT_DIRECTION.md and docs/MASTER_DEVELOPMENT_ROADMAP.md.

**Architecture read order for any new session working on this repo:**
read this file in full, then read `docs/MASTER_DEVELOPMENT_ROADMAP.md`, `docs/FILE_OWNERSHIP_MATRIX.md`, `architecture.md` and `PROJECT_STATUS.md` before touching any code related to the product model, data, navigation, configuration or registries — those areas have gone
through several rounds of design correction and the *locked decisions*
below are not optional interpretations.

## Multi-session collaboration protocol (READ THIS FIRST)

This project is developed across multiple Claude sessions/accounts,
sequentially, never simultaneously. Every session must:

1. Read this file (`CLAUDE.md`) in full.
2. Read `PROJECT_STATUS.md` — and use its current next-priority section as the handoff. That is
   your assignment unless the user says otherwise.
3. Read `CHANGELOG.md` to understand recent history (last 3-5 entries is
   usually enough — don't need the full history for routine work).
4. Inspect the actual current code the user provides/uploads before writing
   anything. Do not assume file contents from the docs — verify against
   the real files, since docs can drift from code if a previous session
   forgot to update them.
5. Do the assigned work. Test it (see Testing Discipline below).
6. Update `PROJECT_STATUS.md` — move completed items, update the current next-priority section,
   log any new bugs found.
7. Add an entry to `CHANGELOG.md`.
8. Hand the user: updated code files (only what changed, never a full
   zip — see File Handoff Rule), updated `PROJECT_STATUS.md`, updated
   `CHANGELOG.md`.
9. Use connected repository tools to make changes directly when they are available and authorized. Otherwise, provide precise file-level changes for the user to apply. Never claim to have pushed, committed, tested, merged, or deployed without evidence.

## Current delivery workflow (owner-approved)

- ChatGPT is the primary FocusOS owner and direct implementation engineer. It inspects the repository and branch, implements and integrates code, runs verification, updates documentation, reviews diffs, and performs authorized GitHub commits/pushes.
- Claude's role is documentation, suggestions, and independent review. When asked to review, provide concrete findings, risks, and recommendations; do not modify the repository or assume implementation ownership.
- Perplexity is used for technical research when current external evidence materially improves a decision.
- The user is the product owner and final approver for product-direction changes, production deployments, production-data operations, and irreversible/security-sensitive decisions.
- Antigravity is not used in this project workflow.
- Work follows `docs/MASTER_DEVELOPMENT_ROADMAP.md`; file ownership and freeze rules are in `docs/FILE_OWNERSHIP_MATRIX.md`. The old Phase 0–4 plan/checklist are historical only.
- Use PROJECT_STATUS.md, CURRENT_VERIFICATION.md and tasks.md to identify the current phase and exact evidence. Phases 0–3 and Phase 5 are accepted and complete; Phase 4 is parked by owner direction; Phase 6 — Database and backend is next. PR #97 and PR #99 remain open/unmerged Phase 4 candidates and must not be merged or continued unless the owner reopens that scope. The current main SHA is recorded in PROJECT_STATUS.md. Never rely on historical branch or PR status.
- ChatGPT integrates feedback and decides what to implement. Do not have agents edit the same files concurrently.
- Follow `AGENTS.md`. Do not push directly to `main` unless the owner explicitly authorizes it and repository policy permits it.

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
  Node. Node namespaces are a FocusOS-controlled contract validated by
  `NODE_MODULE_KEYS` in `src/modules/registry.js` (currently `core` and
  legacy `study`); do not add namespaces without an approved architecture
  and migration decision.
- `src/modules/registry.js` also retains legacy `MODULES` metadata for
  specialist app navigation. That list is not the current Sidebar/navigation
  model or the Page capability catalog; do not expand it or use it to create
  new primary navigation entries. Current built-in Page capabilities live
  in `src/modules/capabilities.js`, and reusable Tools live in
  `src/tools/registry.js`.
- Current navigation uses the fixed system areas and user Page visibility
  configuration. Tool discovery belongs to the Tool Launcher; Page Tool
  Views are configured through Page placements. Do not introduce a
  `config/main.enabledModules` toggle model unless the owner approves a
  product/architecture change.
- Disabling or removing a Page Tool View must not delete the underlying
  operational records. Preserve legacy collections and CRUD compatibility
  until the relevant migration and replacement behavior are verified.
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

## Registry and navigation contracts

The fixed system areas are Dashboard, Pages, Calendar and Settings. Tools are discovered through the separate Tool Launcher. The Sidebar's current fixed navigation is not generated from the legacy MODULES list.

- src/tools/registry.js is the current Tool Registry for stable Tool keys, supported surfaces, views and configuration schemas.
- src/modules/capabilities.js defines current built-in Page capabilities and legacy capability keys that must remain readable while compatibility is required.
- src/modules/registry.js contains both Node namespace validation and older app-module metadata. NODE_MODULE_KEYS remains an active Node contract; the old MODULES navigation definitions are not the authoritative navigation model and must not be expanded.
- Preserve legacy route/data compatibility under accepted D-018 until the corresponding feature/data phases verify replacement behavior; Timetables remain non-primary and must not be expanded as a separate product without a new UX decision.
- Do not collapse Page, Node, capability, Tool, Tool View and operational record into one concept.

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
registry.js — legacy specialist app-module metadata; not the active sidebar or capability catalog. NODE_MODULE_KEYS validates the core/study Node namespaces.
capabilities.js — current built-in Page capability keys plus legacy compatibility keys.
tools/
registry.js — versioned Tool Registry: eight Page runtime tools with stable keys, views, config schemas and Page placements. The seven record-backed tools use generic `activity`; Analytics derives summaries and does not create operational records.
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
study.js — legacy fixed-schema Study content helpers; no active imports were found in the audited source graph. Treat as a dead-code candidate and do not extend or delete until migration/backup compatibility is confirmed.
components/
Sidebar.jsx — collapsible nav, localStorage-persisted collapse state
Layout.jsx — wraps authenticated pages with Sidebar
Logo.jsx — brand mark (SVG monogram). Keep import casing consistent across platforms.
ProgressRing.jsx — circular progress SVG; currently unused/dead code
LiveClock.jsx, TimePicker.jsx, StatCard.jsx
pages/
Login.jsx, ProfileSetup.jsx
Settings.jsx — legacy settings/configuration screen; it still contains overlapping Page Builder controls and preferences. Do not add new Page editing here; Pages.jsx is canonical.
Dashboard.jsx — configurable Home surface driven by saved dashboard layouts;
new dashboard work should preserve user positioning and configuration
Calendar.jsx — Gregorian month grid with secondary Hijri date display and event/reminder workflows; a primary Hijri month grid is not implemented.
Timetables.jsx, Habits.jsx
Academics.jsx — legacy Subjects -> Units -> Notes; no active imports or route were found in the audited source graph. Treat as a dead-code candidate; preserve its data compatibility until migration/backup review is complete.
Study.jsx — CURRENTLY uses the generic nodes hierarchy for Study/Work. Legacy study collections remain only for compatibility/data preservation.
Pomodoro.jsx, Exercise.jsx — feature-specific, own collections
Tasks.jsx — currently not routed; /tasks redirects to /tools/tasks. Preserve legacy tasks data/CRUD for migration and compatibility; do not treat this file as an active runtime or re-add it as a fixed primary navigation item.
Pages.jsx — Page Builder; UserPage.jsx — Page runtime; NodeDetail.jsx
ToolLauncher.jsx, StandaloneTool.jsx — Tools launcher and standalone tools
SettingsHub.jsx — Settings landing, Trash, backup export, legacy imports
ComingSoon.jsx — no active route/import was found in the audited source graph; dead-code candidate, preserve until route/reference review is complete.
App.jsx — routing + Gate component (auth check -> profile check -> render)


## Firestore data model

All user data is scoped under users/{uid}/... . The current platform model includes:

- profile/main and config/main, config/tools
- pages/{pageId} and nodes/{nodeId}, with Node values/{date} and activity subcollections
- activity/{id} for shared Page/Tool operational records
- reminders/{id}, timetables/{id} and timetableCompletions/{date}

Legacy/compatibility collections may also remain and must be preserved in backup and migration until their route and replacement policies are approved:

- meta/habitList, meta/seeded, habitLogs/{YYYY-MM-DD}
- subjects/{id}, tasks/{id}, deadlines/{id}
- pomodoroSessions/{id}, exerciseLogs/{id}, weightLogs/{date}, prayerLogs/{date}
- studyPrograms/{id}, studySubjects/{id}, studyContents/{id}

The active/legacy classification is not exhaustive; use src/lib/data.js, src/data/exportManifest.js, src/data/legacyMigration.js and the continuous audit as evidence before changing any collection. Do not add new writes to legacy collections unless the current approved product contract requires them. Do not delete legacy records until backup, migration, compatibility and rollback acceptance is complete.

## Design system

- Colors (Tailwind config, do not introduce ad-hoc hex values elsewhere):
  `ink` (950-500, dark backgrounds), `parchment` (100-300, text),
  `brass` (400-600, primary accent/CTA), `teal` (400-600, success/on-track),
  `clay` (400-600, urgent/danger)
- Fonts: `font-display` (Source Serif 4, headings), `font-body` (Inter, everything else)
- Card pattern: use the `.card` utility class (`bg-ink-800 border border-ink-600/60 rounded-card shadow-card`)
- Icons: lucide-react only, size 16-18 inline

## Testing discipline (required before handing off any batch)

1. Use Node 24 for local and primary CI verification; the supported package range is >=22.12.0 <25. `npm run build`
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

`npm test` includes `scripts/test-nodeValidation.mjs`, `scripts/test-nodeTree.mjs`, `scripts/test-pageTree.mjs`, `scripts/test-pageLifecycle.mjs`, `scripts/test-pageLifecycle-data.mjs`, `scripts/test-legacyMigration.mjs` and the listed `tests/*.test.*` contracts. It does not run `scripts/test-progress.mjs` or the emulator-only rules, backup/restore, Node path-repair, Page lifecycle and shared-record checks; run the progress script explicitly when changing that contract and rely on the CI emulator job for the real-Firestore checks. Record exact results in CURRENT_VERIFICATION.md. The Firestore-emulator checks
(`scripts/test-firestore-rules.mjs`, `scripts/test-nodePathRepair-emulator.mjs`)
and the Playwright E2E suite run in CI against the Firebase emulators and are
not part of `npm test`. Passing CI is not verification of the deployed site
or deployed Firestore rules.

## Git & deploy commands (for reference — the owner runs deployments; Claude does not deploy)

```powershell
npm install
npm run dev        # test locally first
npm run build
firebase deploy --only hosting --project focusos-7cd08
git add .
git commit -m "..."
git push
```

Firebase project alias: `default` -> `focusos-7cd08`. Live Hosting site:
`https://focusos-7cd08.web.app`. Local project folder: environment-specific
(do not assume a fixed path). GitHub repo: `mdanasaaq-design/FocusOS`.

The Hosting script currently does not pin --project (AUD-079), and its preflight does not yet mirror Vite production-mode env precedence (AUD-060). Do not deploy until those release-gate findings are corrected and the owner explicitly approves. Any authorized deployment must specify --project focusos-7cd08. Deploy Firestore rules separately (see rules.md, Deployment Rules).

## Current collaboration handoff — 2026-12-30

Follow AGENTS.md, the sole master roadmap and V1 acceptance checklist. Use the expanded product direction and specialized Phase 12/13/14 specs only as planned contracts. Scope the next source review to Phase 6 and duplicate-free, owner-scoped data. Review current PR #100 and exact head; no direct main push, merging stale PRs, or deployment as a side effect of documentation work.
