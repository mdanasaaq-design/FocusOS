> **Historical source-audit snapshot.** This inventory was captured before the 2026-12-08 repository baseline. The current tracked-file inventory and phase allocation are in docs/FILE_OWNERSHIP_MATRIX.md; current findings and coverage are in docs/CONTINUOUS_PRODUCT_AUDIT.md.

> **HISTORICAL — not an execution authority (2026-12-30).** This file records an earlier audit/plan as it existed at the time. Its phase numbers, completion estimates, action items and any 'source of truth' or 'next actions' wording are historical and must not be executed. Use `docs/MASTER_DEVELOPMENT_ROADMAP.md`, `docs/RELEASE_V1_2026-12-31.md`, `PROJECT_STATUS.md`, `tasks.md` and the current audit register instead. Findings must be reconciled against current source before action. Original evidence below is intentionally preserved.


---

# FocusOS — Phase 0 Source Audit

> **Historical snapshot — 2026-12-03.** This records the earlier Phase 0 baseline and completed first implementation slice. It is not the current audit or execution authority; use docs/CONTINUOUS_PRODUCT_AUDIT.md and docs/MASTER_DEVELOPMENT_ROADMAP.md.

**Audit date:** 2026-12-03  
**Repository:** `mdanasaaq-design/FocusOS`  
**Audited ref:** source audit at `7e78ccc441fdb396e6306a86cca796805c9f82d4`; implementation status reconciled through main `edef7b474e025382e855d241c98993c21c971318`  
**CI:** [FocusOS CI #574 — success](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47070117494)  
**Cloud smoke:** [#65 — success](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47070117573)

This is a source/workflow audit, not a claim that every authenticated workflow or production deployment was manually verified.

## 1. Repository and verification baseline

- Default branch is `main`; audited HEAD is `7e78ccc`.
- CI uses Node 24, `npm ci`, Oxlint, `npm test`, production build, Auth/Firestore emulators, Firestore rules tests, Node path-repair and Page-lifecycle failure/retry emulator scripts, and Playwright E2E.
- CI #574 passed on the exact audited HEAD. Cloud Smoke #65 passed on the same HEAD. Cloud Smoke tests the existing Hosting URL; it does **not** prove that this SHA or current Firestore rules are deployed.
- `npm test` now also runs the pure Node validation script and the export-manifest / migration-retry contracts; emulator scripts continue to cover Firestore owner rules, Node path repair, and Page lifecycle failure/retry.
- PR #54 adds export-manifest coverage and injected partial-failure/retry coverage for legacy migration; both passed PR CI #591.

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
| Timetables | `/timetables`, Timetables page | CRUD and date-based completion history exist; write/read failure feedback and dedicated lifecycle E2E were missing. PR #60 adds these checks; CI #612 passed. |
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

### P0 — Backup export omitted persisted user data (resolved in PR #54)

At the audited base, the export omitted compatibility collections and key documents including legacy Tasks, weight/prayer logs, Study collections, habit metadata, migration markers, profile/config documents and global Tool defaults. PR #54 added an explicit backup manifest, retained Node values/activity subcollections, and added an export-manifest regression test. PR CI #591 passed.

### P0 — Partial legacy migration retries could duplicate activity (resolved in PR #54)

At the audited base, partial migration retries could re-import rows with random IDs. PR #54 introduced deterministic source-derived activity IDs, reused matching pre-existing auto-ID imports, preserved migration sources, and added injected partial-failure/retry coverage. PR CI #591 passed.

### P1 — New Page navigation default (resolved in PR #55)

`EMPTY_PAGE_CONFIG.showInNavigation` is now `false`; `showOnDashboard` remains false by default. New Pages are opt-in for navigation and Dashboard. Existing saved Page configuration is not rewritten. PR #55 regression coverage verifies both the new default and preservation of explicitly visible existing Pages; CI #593 passed.

### P1 — Calendar recurrence and week-start behavior (resolved in PR #57)

At the audited base, Calendar displayed events only on their stored date and ignored the saved weekStartsOn preference. PR #57 now expands daily, weekly, monthly, and yearly reminders onto matching calendar dates and uses the saved preference for grid alignment and localized weekday headings. Unit and browser coverage passed in CI #598. Timezone/date-boundary and daylight-saving behavior remain open.

### P1 — Node update accepted an empty name (PR #59)

The audited base validates names in addNode but updateNode accepted empty or whitespace-only names. PR #59 adds the same non-empty validation to updates and a fake-Firestore regression proving invalid input does not write. PR #59 merged as `7ca9ef5a906d99634aa2d5acabd6251b8ed054a1`; full CI #606 passed verify and E2E.

### P1 — Node validation script was not part of the standard test suite (PR #59)

The pure validation script contained a stale assertion against a removed isNodeModule property and was not included in npm test. PR #59 corrects the assertion and adds the script to the standard test command. PR #59 merged as `7ca9ef5a906d99634aa2d5acabd6251b8ed054a1`; full CI #606 passed verify and E2E.

### P1 — Timetable write failures and malformed time data were not handled safely (resolved in PR #60)

At the audited source, daily completion writes and active-timetable changes could reject without UI error handling; timetable subscriptions did not pass read errors to the page; malformed persisted HH:MM values could throw during validation/formatting; and the browser suite had no dedicated timetable lifecycle test. PR #60 added error callbacks, guarded pending states, strict time validation with safe rendering, pure validation tests, and an authenticated browser test for overlap rejection, create, single-active-timetable enforcement, completion persistence after reload, and edit persistence. PR #60 merged as `be29e521d76b8a9ad059aacec275098a3fb3bb30`; CI #613 passed verify and E2E, including 19 browser tests.

### P1 — JSON backup restore path (resolved in PR #61; safe-account rehearsal open)

The audited application could download a versioned JSON backup, but Settings had no way to validate or restore it. PR #61 added v2/v3 manifest validation and preview, a warning for incomplete legacy v2 backups, explicit-confirmation restore UI, additive-only writes that skip existing documents, nested Node values/activity restoration, bounded transactions and retry-safe partial-failure coverage. PR #61 merged as `6f1270d724a5b04e351200c889c56a4d80818e34`; main CI #617 and Cloud Smoke #72 passed. A separate safe-account rehearsal remains required before recoverability is claimed.

### P1 — Translation coverage is smaller than language support

`src/lib/preferences.js` supports `en`, `ur`, and `ar`, while `src/lib/i18n.js` contains only a small set of translated common strings. Most app copy remains inline English. Do not represent the product as fully localized.

## 5. Documentation and architecture reconciliation

- PRD, architecture, module registry and current Node data contract agree: capabilities are distinct concepts from Nodes, but Nodes may reference supported capabilities through `capabilities` and `capabilityConfig`.
- `rules.md` said capabilities must remain separate from Nodes, contradicting those sources. This is a documentation defect, not an unresolved product choice. D-009 records the consistent contract.
- Page sidebar visibility discrepancy was resolved in PR #55 without rewriting existing saved configuration.
- `docs/WORK_PACKAGE_BACKLOG.md` is absent on current `main`; `tasks.md` is the active task registry. Historical package IDs are traceability labels only.

## 6. First implementation slice — Phase 1 (completed in PR #54)

**Outcome:** backup export inventory and retry-safe legacy migration are implemented and passed PR CI #591.

1. [x] Make legacy migration writes retry-safe with deterministic record identity.
2. [x] Add failure-injection coverage proving partial migration retries do not duplicate activity.
3. [x] Include current and compatibility collection/document families in JSON backup, including Node history/values and habit metadata.
4. [x] Add export-inventory tests so new data families cannot be silently omitted.
5. [x] Preserve migration sources and reuse matching existing imports.

**Acceptance met on PR #54 head:** backup inventory test and partial-failure/retry test passed in CI #591; no production data migration or deployment was performed.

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


## 9. Implementation status update — 2026-12-04

- PR #54 merged backup inventory and retry-safe legacy migration; CI #591 passed.
- PR #55 merged the opt-in Page navigation default; CI #593 passed.
- PR #57 merged Calendar recurrence and saved week-start behavior; CI #598 passed.
- PR #59 merged Node update validation and standard test coverage; CI #606 passed.
- PR #60 merged Timetable write/read error handling, strict time validation, single-active enforcement and authenticated persistence E2E; CI #613 passed with 19 browser tests.
- PR #61 merged additive v2/v3 JSON restore with preview, strict validation, skip-existing behavior, bounded transactions and retry coverage as `6f1270d724a5b04e351200c889c56a4d80818e34`; main CI #617 and Cloud Smoke #72 passed.
- Safe-account restore rehearsal remains open. Deployed Hosting SHA and deployed Firestore rules remain unverified. No production data operation or deployment was performed.

**Phase planning estimate (2026-12-04):** Phase 0 100%, Phase 1 85%, Phase 2 40%, Phase 3 10%, Phase 4 0%. These are planning estimates; the task-level scope, dependencies, verification scenarios and acceptance gates are in [Accelerated Completion Plan](PROJECT_AUDIT_AND_PHASE_PLAN.md) and [Phase Execution Checklist](PHASE_EXECUTION_CHECKLIST.md).


## 10. Task-level planning handoff — 2026-12-04

At the time of the source audit, P1-01 was the next implementation task. The task-level plan remains in docs/PROJECT_AUDIT_AND_PHASE_PLAN.md, with tasks.md as the ordered register and docs/PHASE_EXECUTION_CHECKLIST.md as the execution gate. Phase 1 has since been completed; the current next task is P2A-01 Page Builder/runtime. No production data is to be used.


## Phase 1 verification closeout update — 2026-12-04

The source audit above remains a historical inventory snapshot; implementation and verification status has since advanced through main eefc354c3644024d4429d79f2b2132630fec8582.

- **Backup/restore (P1-01):** PR #67 CI #644 and PR #78 CI #667 passed. The emulator rehearsal covers all 21 manifest families, three singleton documents, nested Node values/activity, clean-account restore, Page associations, additive no-overwrite, repeat restore and source preservation. The standard fake-Firestore test covers injected partial failure/retry.
- **Auth/ownership (P1-02):** PR #72 CI #656 and PR #76 CI #665 passed the Auth/session/browser and Firestore owner CRUD/list matrices, including invalid credentials, network failure, unauthenticated denial and cross-owner denial.
- **Page lifecycle (P1-03):** PR #49 CI #516 and current PR #67 CI #644 / PR #72 CI #656 passed Page lifecycle emulator and browser regression scenarios.
- **Node lifecycle (P1-04):** PR #77 CI #666 passed authenticated Node CRUD, validation, archive/restore, recursive reparent, path integrity, nested data preservation, cross-owner parent rejection and 451-record failure/retry.
- **Shared records (P1-05):** PR #67 CI #644 and PR #72 CI #656 passed the shared-record browser scenarios; PR #81 added an authenticated Firestore Emulator contract for stable record identity across Page/standalone views, edit propagation, unassociated records, per-view configuration and Page/Node independence. Main CI #679 passed.

- **Legacy backup preview UI:** PR #83 / CI #680 verifies the incomplete-inventory warning is visible in Settings before restore.

All five Phase 1 packages are closed. These checks used disposable Auth/Firestore Emulator accounts; they do not establish the deployed Hosting SHA or deployed Firestore rules and do not imply a production deployment.
