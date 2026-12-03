# FocusOS — Phase 0 Source Audit

**Audit date:** 2026-12-03  
**Repository:** `mdanasaaq-design/FocusOS`  
**Audited ref:** `main` at `7e78ccc441fdb396e6306a86cca796805c9f82d4`  
**CI:** [FocusOS CI #574 — success](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47070117494)  
**Cloud smoke:** [#65 — success](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47070117573)

This is a source/workflow audit, not a claim that every authenticated workflow or production deployment was manually verified.

## 1. Repository and verification baseline

- Default branch is `main`; audited HEAD is `7e78ccc`.
- CI uses Node 24, `npm ci`, Oxlint, `npm test`, production build, Auth/Firestore emulators, Firestore rules tests, Node path-repair and Page-lifecycle failure/retry emulator scripts, and Playwright E2E.
- CI #574 passed on the exact audited HEAD. Cloud Smoke #65 passed on the same HEAD. Cloud Smoke tests the existing Hosting URL; it does **not** prove that this SHA or current Firestore rules are deployed.
- `npm test` runs core, Node tree, Page tree, planning, preferences, tool-registry, Page-lifecycle, and Page-lifecycle-data scripts. Additional scripts cover Node validation, Firestore rules, Node path repair emulator, and Page lifecycle emulator.
- No dedicated automated tests currently exercise legacy-migration retry recovery or completeness of the exported backup payload.

## 2. Feature inventory

| Product area | Current source / route | Audit result |
|---|---|---|
| Authentication / Profile | `src/lib/auth.jsx`, Login, ProfileSetup, route gate | Implemented; E2E covers protected routes, sign-in, sign-out, re-login. |
| Dashboard | `src/pages/Dashboard.jsx`, DashboardBuilder | Implemented with profile, Pages, Nodes, activity, habits, reminders, timetables, focus, exercise and layout subscriptions; full widget behavior needs targeted checks. |
| Pages | Pages, UserPage, `src/data/pages.js` | CRUD, nesting, config, reparent, archive/trash/restore/expiry/delete, tool placements; E2E covers create/configure/open and trash/restore/delete. |
| Nodes | `src/data/nodes.js`, nodeTree, NodeDetail, Study | ParentId hierarchy, path repair/reparent, fields, values, history; pure/emulator tests exist, authenticated UI coverage is narrower. |
| Tools platform | tool registry, ToolLauncher, StandaloneTool, PageCapabilityRuntime | First runtime implements Tasks, Focus, Timer, Habits, Goals, Workouts, Measurements, Analytics. E2E covers Tasks standalone and Page-embedded; other tools need feature-specific tests. |
| Tasks | `/tools/tasks` and Page Tool Views; legacy `src/pages/Tasks.jsx` is not routed | Registry-based runtime is current path. Legacy component and `users/{uid}/tasks` records remain compatibility/migration inputs. |
| Focus | Tool runtime plus legacy `/pomodoro` | New activity and legacy `pomodoroSessions` coexist; migration control exists. |
| Habits | Tool runtime plus legacy `/habits` | New activity and legacy `meta/habitList` + `habitLogs` coexist; migration control exists. |
| Goals / Analytics | Tool runtime | Runtime exists; needs broader CRUD, aggregation and persistence regression. |
| Workouts / Measurements | Tool runtime plus legacy `/exercise` | New activity and legacy `exerciseLogs` + `weightLogs` coexist; migration control exists. |
| Study / Work | `/study`, Study page and generic Nodes | Current route uses legacy `study` Node namespace. `Academics.jsx` is not routed; legacy subject/program/content collections remain in data API. |
| Calendar / Reminders | `/calendar`, Calendar page, reminder APIs | Implemented with reminders, Page associations, activity/deadline data, date helpers and Hijri display; recurrence/timezone edges need tests. |
| Timetables | `/timetables`, Timetables page | CRUD and completion history exist; timezone/date-boundary coverage needed. |
| Settings / Preferences | SettingsHub, Settings, preferences | Profile/preferences, Page/Node config, custom capabilities, Dashboard layout, tool defaults, trash, migration and backup controls exist. Translation catalogue is small. |

## 3. Data ownership and storage inventory

All user data is scoped below `users/{uid}/...`; Firestore rules require authenticated UID to match the path UID.

| Data family | Current storage |
|---|---|
| Pages | `pages/{pageId}` |
| Nodes | `nodes/{nodeId}`, with Node `values` and `activity` subcollections |
| Page Tool activity | `activity/{activityId}` |
| User-created capability definitions | `capabilities/{capabilityId}` |
| Profile | `profile/main` |
| Preferences / Dashboard config | `config/main` |
| Global Tool defaults | `config/tools` |
| Calendar / planning | `reminders`, `deadlines`, `timetables`, `timetableCompletions` |
| Legacy Tasks / Focus / Fitness | `tasks`, `pomodoroSessions`, `exerciseLogs`, `weightLogs` |
| Legacy Habits | `meta/habitList` document and `habitLogs` |
| Legacy Study / Academics | `subjects`, `studyPrograms`, `studySubjects`, `studyContents`, and legacy `study` Node namespace |
| Other legacy API | `prayerLogs`; migration markers under `migrations` |

`src/lib/data.js` remains a mixed compatibility API spanning specialist collections and shared records. Do not broadly extract it before mapping every caller and contract.

## 4. Confirmed data-integrity findings

### P0 — Backup export omits persisted user data

`src/data/export.js` exports Pages, activity, Nodes and Node subcollections, capabilities, reminders, timetables/completions, deadlines, selected habit collections, Pomodoro sessions, exercise logs, profile and `config/main`.

It omits persisted families still used by the current/compatibility data API, including `tasks`, `weightLogs`, `prayerLogs`, `subjects`, `studyPrograms`, `studySubjects`, `studyContents`, the `meta/habitList` document, and `config/tools` (global Tool defaults) (the actual legacy habit definitions). Some are legacy, but may contain user history. The JSON backup is therefore not complete. Add an explicit inventory-driven export contract and tests before treating backup as a migration safety net.

### P0 — Partial legacy migration retries can duplicate activity

`src/data/legacyMigration.js` writes imported rows through `addCapabilityActivity()`, which uses Firestore `addDoc()` and generates a new ID each time. `migrateOnce()` writes its `completed` marker only after all rows finish.

If a migration fails after writing some rows but before its marker is committed, retry starts again and inserts duplicate activity. The completion marker prevents reruns only after a fully completed migration; it does not make partial attempts idempotent. Use deterministic source-derived target IDs or per-record checkpoints and add a fail-after-first-write/retry test. Preserve source records and existing history.

### P1 — New Page navigation default (resolved in Phase 1)

`EMPTY_PAGE_CONFIG.showInNavigation` is now `false`; `showOnDashboard` remains false by default. New Pages are opt-in for navigation and Dashboard. Existing saved Page configuration is not rewritten. Regression coverage verifies both the new default and preservation of explicitly visible existing Pages.

### P1 — Translation coverage is smaller than language support

`src/lib/preferences.js` supports `en`, `ur`, and `ar`, while `src/lib/i18n.js` contains only a small set of translated common strings. Most app copy remains inline English. Do not represent the product as fully localized.

## 5. Documentation and architecture reconciliation

- PRD, architecture, module registry and current Node data contract agree: capabilities are distinct concepts from Nodes, but Nodes may reference supported capabilities through `capabilities` and `capabilityConfig`.
- `rules.md` said capabilities must remain separate from Nodes, contradicting those sources. This is a documentation defect, not an unresolved product choice. D-009 records the consistent contract.
- Page sidebar visibility remains a genuine implementation-versus-PRD discrepancy; do not silently change existing saved configuration.
- `docs/WORK_PACKAGE_BACKLOG.md` is absent on current `main`; `tasks.md` is the active task registry. Historical package IDs are traceability labels only.

## 6. First implementation slice — Phase 1

**Priority: protect user data before further migration or feature expansion.**

1. Make legacy migration writes retry-safe with deterministic record identity.
2. Add a failure-injection test proving a partial migration can retry without duplicate activity.
3. Include every current and compatibility collection/document family in JSON backup, including Node history/values and the habit-list metadata document.
4. Add export-inventory tests so new data families cannot be silently omitted.
5. Verify migration sources remain intact and existing activity records are not overwritten.

**Acceptance:** backup inventory matches the data API; partial migration followed by retry creates exactly one target per source record; source data is not deleted; CI evidence is recorded.

## 7. Deferred until evidence or dependency

- Full `src/lib/data.js` extraction: retain compatibility while mapping callers/contracts.
- Broad legacy route retirement: only after replacement workflows and migration are verified.
- Performance optimization: measure first.
- Historical PR/issue archaeology unrelated to current source findings.
- Awwab and integrations: outside FocusOS completion scope.

## 8. Remaining runtime verification

- Authenticated manual review across specialist workflows and narrow-screen layouts.
- Backup/restore rehearsal in a safe test account; never use production data without explicit approval.
- Confirm actual deployed Hosting SHA and deployed Firestore rules independently.
- Accessibility, keyboard, reduced-motion, offline, permission-denied and save-failure checks.


## 9. Implementation status update — 2026-12-03

The first Phase 1 data-protection slice was merged in PR #54 as `622495fe5ea86746a4a56ee100488b0ec5c05611`; PR CI #591 passed lint, unit/domain tests, build, emulator rules/lifecycle checks, and browser E2E. The Page navigation default correction is now being implemented separately on `fix/new-page-navigation-default`; it is not yet verified. No production data or deployment has been changed.
