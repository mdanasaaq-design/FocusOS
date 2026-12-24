# FocusOS — Current Verification Baseline

## 2026-12-23 — Phase 4 branch verification pending

**Branch:** `phase/4-frontend-application-foundation`  
**Base:** `main` at `c1dc9be53ef98b76617a773668d806d283899ca8`  
**Current status:** implementation staged; exact-head CI not yet run. Do not treat Phase 4 as verified or complete.

### Latest verified main baseline
The owner’s Windows PowerShell run on `main` at `c1dc9be` completed:
- `npm test` — passed.
- `npm run lint` — passed with 23 warnings and zero errors.
- `npm run build` — passed; 1,897 modules transformed.
- Auth chunk warning — 553.74 kB minified.

Post-merge GitHub Actions run [#51349643319](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51349643319) passed on merge commit `c1dc9be53ef98b76617a773668d806d283899ca8`, including verify, emulator and authenticated browser jobs.

### Phase 4 branch changes
The branch includes app-shell/authenticated route consolidation, shared preference state, Settings consolidation, navigation/accessibility changes, preference-aware date/time formatting and regression tests. No test result for these changes is claimed until exact-head CI completes.

### Known baseline warnings
- 23 lint warnings, zero errors.
- Auth bundle above Vite's 500 kB warning threshold.
- npm audit: 12 advisories (3 moderate, 7 high, 2 critical) from the owner’s local install.
- No Firebase deployment performed.

---

# Historical verification records

## 2026-12-22 — Phase 3 exact source/test head CI verification

**Branch:** `phase/3-ui-design-system`  
**Verified exact PR head:** `a09856aea5669d8c4559b78549614a9ea469b921`  
**Base:** `main` at `5fb3f4f79ad4c7a78b7750cfd5432766be42212e`  
**Pull request:** [#95 — Phase 3 UI and design system](https://github.com/mdanasaaq-design/FocusOS/pull/95)  
**Exact-head CI:** [#51079631267](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51079631267)  
**Merged commit:** `24c8b1f0a15dfd80d059338811bfe74b323168bd`

### Verify job — passed
- Node.js 24.
- `npm ci` — passed.
- `npm run lint` — passed with 23 existing warnings and zero errors; no new Phase 3 lint warnings.
- `npm test` — passed, including the exhaustive 1,440-value TimePicker regression suite and UI design-token contrast/presentation tests.
- `npm run build` — passed; 1,897 modules transformed.
- Existing Auth chunk warning remains at 553.60 kB minified; performance remediation remains assigned to the later performance-hardening phase.

### Emulator and authenticated browser job — passed
- Firestore owner-only rules regression — passed.
- Backup/restore emulator regression — passed.
- Node path-repair failure/retry regression — passed.
- Page lifecycle failure/retry and record-preservation regression — passed.
- Shared-record and independent-view-configuration regression — passed.
- Authenticated Playwright — 27 passed, zero failed.

### Scope and record note
- The final PR head, including the documentation reconciliation, passed the exact-head CI run above and was squash-merged into `main`.
- No application source, dependencies, Firestore rules, production data or deployment configuration changed after the verified source/test head.
- No production deployment was performed.
- The existing npm advisories and 23 lint warnings remain assigned to their owner phases.

---

## 2026-12-22 — Phase 2 final exact-head CI verification

**Branch:** `phase/2-ux-information-architecture`  
**Final status-document head verified:** `a9f9f5c95b85ae1836a59b1971cd560731d82956`  
**Base:** `main` at `591409d749c0692c0a4cbfa5a74a7790ef36d239`  
**Initial specification CI:** [#51028400459](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51028400459)  
**Final exact-head CI:** [#51029517489](https://github.com/mdanasaaq-design/FocusOS/actions/runs/51029517489)

### Final verify job — passed
- Node.js 24.
- `npm ci` — passed.
- `npm run lint` — passed with 23 existing warnings and zero errors.
- `npm test` — passed.
- `npm run build` — passed; 1,896 modules transformed.
- npm audit reported 12 advisories (3 moderate, 7 high, 2 critical); no dependency changes were made.

### Final emulator and authenticated browser E2E — passed
- Firestore owner-only rules regression passed.
- Backup/restore emulator regression passed.
- Node lifecycle/path-repair failure and retry regression passed.
- Page lifecycle failure/retry and record-preservation regression passed.
- Shared-record and independent-view-configuration regression passed.
- Authenticated Playwright suite: 27 passed, zero failed.

The initial specification head and the final status-document head both passed the full CI workflow. The final status-document commit changed documentation only; no application source, dependencies, Firestore rules, production data or deployment configuration changed.

**Scope:** Documentation and status records only. No production deployment was performed. Existing lint warnings and npm advisories remain assigned to Phase 10; they are not introduced by Phase 2.

**Record note:** This verification entry was added after the final exact-head run to record its observed result. No application or UX specification changes followed the verified head.

---

# FocusOS — Current Verification Baseline

## 2026-12-21 — Phase 1 final exact-head verification

**Branch:** phase/1-architecture-contracts  
**Verified PR head:** 5d4dd258e557bdb3950c9f42c64c789e39aab2ac  
**Base:** main at 1aa2fbf98318c362febf6a767aa2597ab32ab436  
**CI run:** [#50821937323](https://github.com/mdanasaaq-design/FocusOS/actions/runs/50821937323)

### Verify job — passed
- Node.js 24 runtime.
- `npm ci` — passed.
- `npm run lint` — passed with existing repository warnings and zero errors.
- `npm test` — passed, including the Phase 1 date/timezone/preference suite and all existing unit/domain suites.
- `npm run build` — passed.
- Date-key regression coverage includes leap years, month/year rollover, supported four-digit year boundaries, invalid inputs, timezone boundaries, locale formatting, month-grid keys, streak arithmetic and host-timezone invariance across UTC, America/Los_Angeles and Pacific/Kiritimati.

### Emulator and authenticated browser E2E — passed
- Firestore owner-only rules test passed.
- Backup/restore emulator rehearsal passed.
- Node path repair failure/retry emulator test passed.
- Page lifecycle failure/retry emulator test passed.
- Shared-record and independent-view-configuration emulator test passed.
- Authenticated Playwright browser regression suite passed.

### Known quality work retained for its owner phases
- npm audit: 12 advisories (3 moderate, 7 high, 2 critical); no automatic dependency upgrade or breaking downgrade was applied. Remediation is assigned to Phase 10.
- Existing lint warnings remain; cleanup is assigned to Phase 10.
- Auth chunk remains above Vite's 500 KB warning threshold; performance work is assigned to Phase 10.
- Workflow action Node 20 deprecation warnings and transitive deprecation notices remain assigned to the release/quality phases.
- Six `@phase3` browser tests remain outside the standard E2E workflow and are owned by Phase 10.
- AUD-030 preference-readiness and downstream reminder/Calendar/Hijri/Dashboard consumer integration remain assigned to Phases 4/8/9. Phase 1 establishes the shared contract; it does not claim these consumers are migrated.

**Result:** Phase 1 acceptance criteria passed on the exact PR head 5d4dd258. Both required CI jobs passed. PR #93 was squash-merged into main as `76702e2dd81e6131cbee55fe5a2f7102f616907e`. No Firestore rules, dependency versions, production data, Firebase project settings or deployment configuration were changed. No production deployment was performed.

---

# Historical verification evidence — 2026-12-21 Phase 0 closeout


Since the exact-head CI run recorded below, PR #92 received documentation-only Phase 0 decision and traceability updates. The Phase 0 exit gate passed on 2026-12-21; seven Phase 0 findings are verified/closed and 98 implementation findings remain active with one owner phase, impact, required correction and closure verification. D-015–D-024 are accepted; implementation and migration remain assigned to their owning phases. All 14 PRD acceptance criteria are mapped to requirement IDs, source areas, evidence and owner phases. No application source, dependencies, Firebase configuration, Firestore rules, production data or deployment changed, and no new tests, lint, build, emulator or browser checks were run. CI run #47894059378 on implementation commit e6acb1d remains the latest observed code-verification evidence. The completed source audit is not a test pass or acceptance of the audited implementation. All dated verification entries below this current handoff are historical snapshots; the current audit ledger has 98 active implementation findings, seven verified/closed Phase 0 findings and three withdrawn findings.

## 2026-12-08 — Latest exact-head evidence

**Repository:** mdanasaaq-design/FocusOS  
**Branch:** work/phase-2-3-mainline-integration  
**Commit:** e6acb1df01c7a9d723b5040d23787901aede66b3  
**PR:** #91, open and draft

### CI run #47894059378

- Verify job: passed.
- npm run lint: passed with 20 warnings and 0 errors.
- npm test: passed.
- npm run build: passed.
- Production build output: App chunk 647.96 KB minified / 196.04 KB gzip; Vite emitted the >500 KB chunk warning.
- Firestore emulator regressions: passed for owner-only rules, backup/restore, Node path repair, Page lifecycle and shared-record/view configuration contracts.
- Authenticated Playwright: 50 passed, 1 failed.

### Open browser failure

The Goals target-progress workflow failed in the test “Goals support target progress, date range, Node association, status, editing, archive and history persistence”.

Expected: “5 / 10 pages”.  
Received: “0 / 10 pages”.

The downloaded Playwright artifact proves the write succeeded: the progress input cleared and the “Recent progress” history showed a 5-page entry dated 07 Dec 2026. The Goal itself had `metadata.startDate = 2026-12-08`, so the aggregation correctly excluded the earlier-dated event. The trace shows the document timezone was UTC after PreferenceRuntime loaded, while the Goal form had initialized its start date using the Asia/Kolkata fallback before preference hydration. The defect is a timezone/date initialization race, not a failed Firestore write. See AUD-011 for the source-level trace and correction requirements.

This remains an open P1 defect until Goal date state and progress event dates use the same resolved timezone and a deterministic timezone-boundary regression passes on a new exact head. Do not mark the Goals workflow complete.

### Other current verification limits

- Six tests tagged @phase3 are excluded from the standard CI E2E run. The package script for the Phase 3 subset exists, but the current workflow runs the Phase 2 suite only.
- npm audit reports four high production dependency advisories across `firebase`, `@firebase/firestore`, `@firebase/firestore-compat` and `@grpc/grpc-js`. The suggested fix is a breaking Firebase 9.14.0 downgrade; no downgrade has been applied.
- CI verify mutates the lockfile with an audit-fix preview before lint/unit/build, while E2E installs the committed lockfile. The preview changes Firebase 12.18.0 → 12.19.0 and Firestore 4.17.1 → 4.17.2; gRPC remains 1.9.16. See AUD-013.
- Lint warnings include synchronous state updates in effects, Fast Refresh export warnings and a test-hook mutation warning. They require review; do not suppress them simply to obtain a clean report.
- The scheduled Cloud Smoke run #47835617456 passed on main commit 1aa2fbf98318c362febf6a767aa2597ab32ab436. It verifies the smoke target, not the exact deployed source SHA or Firestore rules provenance.
- Local Windows working-tree status and local emulator state were not inspected in this repository-only audit.
- No Hosting deployment, Firestore rules deployment, production migration or production data operation was performed.

### Phase-transition interpretation

These results are evidence about the audited branch only. Phase 0's repository-audit exit gate has since passed on 2026-12-21; Phase 1 is queued but has not started. The old Phase 2/3 percentages are historical and are not carried forward.

---

## 2026-12-07 — Page creation checklist and sidebar UX corrections (verification pending)

- Branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged.
- Sidebar spacing correction: `cfb74d29e0e1e472e06f914be42d5ee15c5cdd3d` removes redundant top padding above user-created Page links.
- Page creation checklist implementation: `74f2ec95051f38b59da7f1286bb61696cf236248` updates the Page data API; `a4e4c55ed54012794a544f11eae6d9e03604a55e`, `193e92feaf52e0f78e9773759d2331433d2e65da` and `5924a466b6f523faa85816482428418b2dcb4766` add root/child creation UI and account-reset behavior; `d23c08861f0a1d16423b4b6ae80787e7f99595fd` adds the same option to Page runtime subpage creation; `3f57f4b186ae923ae12ec66700fac9bb7f2959ec` resets child capability drafts when switching parent Pages; `fb967627cb1151c74621b3820308179da67c8e33` adds data-layer regression assertions.
- Documentation commits: `e84d461`, `dff6e00`, `6942ce4`, `ac2165c`, plus the Page-creation requirement and audit updates in this change batch.
- GitHub Actions run #1274 was observed in progress on an earlier documentation-only head `ac2165c`; it does not verify the later Page-creation code. A new exact-head CI run is required.
- **No test, lint, build, emulator or browser result is claimed for these latest application changes.** The data-layer script and authenticated UI journey must pass before AUD-004/AUD-005 can be marked Verified.

---

## 2026-12-07 — Phase 2A acceptance passed (PR #91)

- Exact branch: `work/phase-2-3-mainline-integration`; exact code head: `1e8e6c36bdfb81f37fa5b7629ba7049356366854`; PR #91 remains open, draft and unmerged.
- CI run [#47822433992](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47822433992) on exact head `1e8e6c36bdfb81f37fa5b7629ba7049356366854` passed both `verify` and `e2e`: `npm ci`, lint, `npm test`, production build, all five Firestore emulator checks, and **49/49 authenticated Phase 2 Playwright tests in 3.6 minutes**.
- `verify` passed: clean dependency install, dependency vulnerability inventory, lint, unit/domain tests and production build. Lint reported **19 warnings and 0 errors**. Build completed successfully; the emitted App chunk is **647.97 KB**, above Vite's 500 KB warning threshold.
- The authenticated emulator job passed all five checks: owner-only Firestore rules; backup/restore; Node path-repair failure/retry; Page lifecycle failure/retry; shared-record and independent-view-configuration contract.
- The Phase 2 browser suite passed **49/49**. This includes the integrated Page/Node/Task journey, Page placement configuration, Task completion/reopen/archive/restore and recurring occurrence identity, Node create retry after an ambiguous response, Node restore retry and Node hierarchy/archive semantics.
- P2A-01 through P2A-05 are now accepted. P2B is the next active package; P2C/P2D follow in order. Phase 3 remains frozen until the entire Phase 2 exit gate passes.
- Deferred quality inventory: transitive `@grpc/grpc-js` HIGH advisories remain; the automated preview proposes downgrading Firebase to 9.14.0 and was not applied. Lint warnings and the App chunk-size warning are tracked for the later quality gate.
- No Firebase rules, production data, migrations, dependency versions or deployments were changed. Local PC verification is still pending.

---

## 2026-12-06 — Phase 2 audit checkpoint on current integration head

- Repository audit target: PR #91 branch `work/phase-2-3-mainline-integration`, exact head `ad7e131cfd1aefab023607b3ebf75cc42951c8be`.
- CI run [#1237](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47674173288): `verify` completed successfully — `npm ci`, dependency fix preview and vulnerability inventory, `npm run lint`, `npm test`, and `npm run build`.
- The E2E job completed Firebase emulator startup, account seeding, owner-only Firestore rules, backup/restore, Node path repair failure/retry, Page lifecycle failure/retry and shared-record emulator regression steps. The Phase 2 Playwright browser regression **passed 46/46 tests in 3.8 minutes**. This is exact-head evidence for code SHA `ad7e131`; it does not automatically close every Phase 2 package acceptance item.
- The latest commit adds Node custom-field save and archive failure-injection browser assertions plus stricter malformed capability configuration normalization. These are included in the current Phase 2 E2E run.
- No production data, Firebase rules, dependency versions, migrations or deployments were changed by this audit.
- Execution remains sequential: Phase 2 only (P2A → P2B → P2C → P2D); Phase 3 is frozen until Phase 2 exits.

---

## 2026-12-06 — Phase 2 browser startup root cause and correction

- Exact failing candidate: PR #91 head `05d2fef2357ba8c92c46f05afe369afac93f13ed`; CI run [#47655331723](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47655331723) / run #1226.
- `verify` passed: `npm ci`, dependency audit inventory, `npm run lint`, `npm test`, and `npm run build`. The E2E job also passed Firebase emulator startup, Auth account seeding, Firestore owner-only rules, backup/restore, Node path repair, Page lifecycle, and shared-record regressions.
- Playwright failed because the app rendered its explicit **Startup error** screen before authentication. The retained trace records `TypeError: ie is not a constructor` at generated `firebase-core-D03uMaZb.js`; the Sign in locator timeouts were downstream symptoms. This disproves the earlier assumption that the primary problem was the test's Sign in locator or Auth emulator seed.
- Root cause isolated to the custom Rolldown `codeSplitting.groups` rule in `vite.config.js`, which split Firebase internal packages into multiple generated `firebase-core-*` and `firebase-auth-*` chunks. This broke Firebase SDK initialization at runtime despite a successful build.
- Correction committed as `f950a7350e375a5d8548090c4ae7c96cf21d3b20`: removed the unsafe custom Firebase-internal split and restored the known-good default Vite configuration from `main`. This intentionally restores the prior bundle behavior until a safe, independently verified optimization is available.
- CI run [#47668649148](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47668649148) / run #1227 is testing the correction. **Pending at this record:** verify job and all emulator/Playwright checks on the exact fix SHA. Do not treat the fix as verified until the run completes successfully.
- Phase execution order corrected by owner direction: Phase 2 is the only active implementation phase; Phase 3 is frozen/queued until all Phase 2 exit criteria pass. The Phase 2 48% and Phase 3 25% figures remain provisional implementation estimates, not acceptance rates.
- No Firebase rules, production data, production deployment, or dependency versions were changed.

---

## 2026-12-06 — Additional reliability corrections (not yet verified)

- Settings profile and preference draft dirty flags are now independent. A preference edit no longer suppresses profile hydration after a retry; profile and config snapshots are both required before personal settings can be saved.
- Timetable create/update attempts retain one normalized draft and preallocated ID across retries. Duplicate/missing timetable entry IDs are unique repair placeholders; explicit save assigns fresh IDs only when time/conflict validation passes.
- Task creation is retry-safe across local midnight. Goal progress, Workout, Measurement and Calendar event creates use retained attempt IDs and Firestore create-if-missing transactions. Measurement deltas reject malformed values/dates and compare only earlier matching units.
- Focus, Goals, Workout and Measurement association reads now have source-specific retry states. Page-scoped Activity snapshots are emitted only after both direct and multi-Page listeners succeed.
- No tests, lint, build, emulator or Playwright run has been performed for these latest changes. The user's consolidated local PC verification remains pending.

---

## 2026-12-06 — Expanded Phase 2/3 implementation batch (verification pending)

- Added retry-safe create-if-missing writes for Task creation, Goal progress, Workout, Measurement, Calendar events and new Timetables. Unchanged form retries retain the same attempt/document ID; separate intentional submissions remain distinct. Task/Goal retry signatures avoid duplicate records across local midnight.
- Measurement history deltas now use the nearest strictly earlier matching name/unit and reject malformed source dates/values.
- Timetable normalization now separates missing/duplicate IDs into unique repair placeholders, blocks their completion check-ins, and permits explicit ID repair only when time/conflict validation passes. Timetable save retries retain both the document ID and repaired entry IDs.
- Settings read recovery now covers profile/config/Pages/Nodes/capabilities, preserves drafts, waits for profile and config hydration before saving, and clears previous-owner data on account changes. Focus, Goals, Workout and Measurement association reads have independent errors/retry actions. Page-scoped Activity subscriptions require both association queries before publishing complete results.
- Localization fallback/coverage assertions and Calendar dialog keyboard focus coverage were added. All new/changed tests remain unrun locally per the requested consolidated PC test workflow.

## CI observation — run #47586643562 (older commit 0d49a6a)

- Verification job passed. E2E job failed before Playwright, during `scripts/test-shared-records-emulator.mjs`: Firestore emulator gRPC stream reported `RESOURCE_EXHAUSTED` (134,484,482-byte message exceeding 17,825,792-byte limit), followed by client-offline errors. Firestore rules, backup/restore, Node lifecycle and Page lifecycle emulator scripts passed in that run. This run predates the current implementation batch and does not verify the current head.
- CI run #47587219826 was queued for the current branch head at the last check; its result is not yet known.

---

## 2026-12-06 — Timetable create idempotency (not yet verified)

- New timetable saves now preallocate an ID and use transaction create-if-missing. The same unchanged draft and any generated repair IDs are retained across retries, preventing duplicate timetable documents and completion-history key churn after an ambiguous write response. Existing edits keep their original document ID.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Timetable entry ID integrity (not yet verified)

- Normalization now gives duplicate legacy IDs unique repair placeholders. Missing/duplicate IDs are invalid and cannot receive completion check-ins. Explicit save can repair ID-only defects when times are valid and non-overlapping; invalid times, conflicts and malformed collections remain blocked.
- Added timetable domain assertions for missing IDs, duplicate IDs, repair eligibility and malformed collection rejection. No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Focus and Fitness association recovery (not yet verified)

- Focus, Goals, Workout and Measurement now expose retry actions for their Node/Task/Goal association subscriptions. Read errors are tracked per source so a successful listener cannot clear a different listener's failure; mutation errors remain separate.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Page Activity subscription completeness (not yet verified)

- Page-scoped Activity reads now require both direct and array-association query snapshots before emitting. Either query failure remains visible; partial results are not published as complete. Page Capability Runtime clears stale Activity while the failed subscription is being recovered.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Localization coverage assertions (not yet verified)

- Added preferences/i18n assertions for partial-translation labels, missing-key fallback and unsupported-language fallback to English. Existing tests cover RTL normalization.
- No tests, lint or build has been run for this addition. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Task create idempotency (not yet verified)

- New Task creation now retains a unique attempt ID across unchanged-form retries and uses a Firestore transaction to create only when absent. The retry signature excludes the generated current-date field, so crossing local midnight does not accidentally create a second Task. A successful create clears the attempt; a separate submission gets a fresh ID.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Settings draft preservation and account isolation (not yet verified)

- Read retry preserves dirty preference, Dashboard and Page drafts. Successful Page saves reconcile the updated Page into local state. Authenticated-user changes clear prior-owner profile, preference, Page, Node, capability and Dashboard state before new subscriptions hydrate.
- No tests, lint, build, emulator or Playwright run has been performed for this refinement. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Settings subscription recovery (not yet verified)

- Added separate read-error handling for profile, global config, Pages, Nodes and user capabilities. The Retry action re-subscribes all five sources. Personal settings save remains disabled until the config snapshot loads and while profile/config reads fail; Page and capability mutations are blocked when their required source reads fail.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Measurement history delta correctness (not yet verified)

- Measurement deltas now use the nearest strictly earlier record with the same name and unit. Newer records and different units are excluded from the baseline calculation.
- Added pure regression assertions and browser coverage for a current Measurement compared with a prior-day entry. No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Calendar event create idempotency (not yet verified)

- Calendar event creation now retains a generated reminder ID across retries of the unchanged form and uses a Firestore transaction that creates only when absent. Existing event updates and deletes retain their existing IDs.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Workout and Measurement create idempotency (not yet verified)

- New Workout and Measurement create forms now retain a unique attempt ID while the unchanged form is retried and use a Firestore transaction to create only if absent. This prevents duplicate logs after an ambiguous response. Successful submission clears the attempt; separate intentional submissions remain distinct. Existing record edits retain their original document IDs.
- Added pure attempt-ID assertions and browser coverage for two intentional identical Workout submissions. No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Goal progress idempotency (not yet verified)

- Goal progress logs now use a unique per-attempt ID retained across retries of the same value/unit/date. Firestore transaction create-if-missing ensures an ambiguous response cannot create a second progress entry. Separate intentional logs receive different IDs and remain independently counted.
- Added pure ID-contract assertions and authenticated browser coverage for two intentional same-value logs. No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Consolidated implementation batch checkpoint (not yet verified)

- Additional implementation after the earlier checkpoint includes: deterministic recurring Task create-once wiring, corrected browser selectors for the new recurrence/placement/Node hierarchy scenarios, Node Detail read-error isolation/history retry, and architecture rules for recurring Task idempotency and capability-key compatibility.
- Latest code changes have not been run through tests, lint, build, emulator or Playwright. The earlier CI run #47559913871 verified only its own earlier commit (`833daa5`): verify job passed, while browser E2E was still running at last inspection. It does not verify the current branch head.
- The consolidated local PC verification requested by the user remains pending.

---

## 2026-12-06 — Node Detail read-error isolation (not yet verified)

- Node collection and custom-capability definition errors now use separate state so a successful Node snapshot cannot clear a capability-definition failure. Node activity history has its own Retry action that re-establishes the listeners.
- No tests, lint, build, emulator or Playwright run has been performed for this refinement. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Calendar dialog accessibility (not yet verified)

- Event dialog now moves focus to the title field on open, traps Tab/Shift+Tab inside the dialog, closes on Escape and restores focus to the invoking control. The dialog is labelled by its visible heading.
- Added authenticated browser assertions for initial focus, Escape dismissal and focus restoration.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Capability configuration hardening (not yet verified)

- Added shared capability-key normalization: malformed non-string/blank entries are ignored, duplicate keys are removed, whitespace is trimmed, and unknown string keys are preserved for forward compatibility. Page configuration, Node Detail and custom Node capability rendering use it.
- Node custom-capability definition/value reads now expose a Retry action.
- Pure assertions cover malformed and duplicate keys. No tests, lint, build, emulator or Playwright run has been performed for this batch; consolidated local PC verification remains pending.

---

## 2026-12-06 — recurring Task idempotency (not yet verified)

- Recurring Task generation now uses a deterministic occurrence ID derived from the source Task ID and next due date. A transaction creates the record only when absent; if a previous write committed but the client observed an error, retry will not create a duplicate or overwrite edits to the existing occurrence.
- Added pure ID-contract assertions and an authenticated browser scenario that completes, reopens and completes the source Task while expecting exactly one next occurrence.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Tool Launcher settings retry (not yet verified)

- Tool Launcher now distinguishes global-settings listener failures from write errors and offers a Retry action. Retrying re-subscribes without writing settings and retains locally edited defaults until a successful save.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Page capability runtime read-retry (not yet verified)

- Embedded tool views now surface activity-record and Page-association subscription failures with a shared Retry action. Successful snapshots clear the matching error; retry recreates listeners without changing stored records.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Study and Node Detail subscription retry (not yet verified)

- Study and Node Detail now expose dedicated subscription read errors with Retry actions that recreate their Firestore listeners. Node Detail retries Node, custom-capability and activity subscriptions and clears activity errors after a successful snapshot.
- Retry is read-only and does not modify Node records, values or history.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Study Node reparent parent-choice correction (not yet verified)

- The Study selector previously filtered using ancestor IDs, incorrectly hiding valid ancestor destinations while allowing descendant options to reach the data-layer rejection. It now derives and excludes the selected Node's actual descendants, allowing active ancestors and other valid active parents.
- Added authenticated browser coverage to move a grandchild directly to its ancestor and verify the persisted parent through Node Detail.
- No tests, lint, build, emulator or Playwright run has been performed for this correction. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Node Detail reparent implementation (not yet verified)

- Added a Node Detail parent selector and explicit Move Node action. The UI filters out the current Node, descendants, archived Nodes and other module namespaces; `reparentNode` remains the authoritative validator and updates derived descendant paths.
- Extended the authenticated browser scenario to move a nested Node from Node Detail and confirm the new parent and grandchild survive reload.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Consolidated local PC verification remains pending.

---

## 2026-12-06 — Page Tool View placement management (not yet verified)

- Pages now supports duplicating a Tool View placement with a fresh stable placement ID and copied local configuration, and moving placements up/down without changing shared records.
- Added authenticated browser coverage for adding Tasks and Focus placements, duplicating Tasks, moving Focus, saving, and confirming all three runtime views.
- No tests, lint, build, emulator or Playwright run has been performed for this change. Verification remains part of the consolidated local PC session.

---

## 2026-12-06 — Calendar and Timetable read-retry implementation (not yet verified)

- Calendar and Timetables now have dedicated subscription read-error states and explicit retry actions. Retry re-subscribes to the relevant Firestore collections; it does not write or mutate user records.
- These are implementation changes only. No tests, lint, build, emulator or browser suite has been run for this batch; the consolidated local PC verification remains the next verification gate.

---

## 2026-12-06 — Calendar filter implementation (not yet verified)

- Added a pure filter contract for independent Page and Node constraints and applied it to Calendar events and open Task deadlines.
- Added browser coverage for Page-only, Node-only, combined Page+Node, and clearing filters, alongside pure contract assertions.
- No tests, lint, build, emulator or Playwright run has been performed for this implementation batch, in line with the requested consolidated local PC verification session. Do not treat this as verified until that run passes.

---

# FocusOS — Current Verification

**Reconciled:** 2026-12-05  
**Repository:** mdanasaaq-design/FocusOS  
**Current main baseline:** `1aa2fbf98318c362febf6a767aa2597ab32ab436`. **Latest PR #91 head audited:** `86620b5c9a31868800c3b39df2e53c8f7bdc079c` (CI #47541298183 and #47541324367 verify jobs passed, and all five emulator regressions passed in both runs; browser suites are still running with the selected-Node wait and scoped archive-row locator corrections).

This file records observed evidence only. A green CI or Cloud Smoke run does not prove which source SHA is deployed.
## Dependency audit — CI #47535990227

- The workflow audit preview and production-only audit both reported **4 high vulnerabilities**. The preview reinstall did not clear them.
- Dependency chain: `firebase@12.18.0` → `@firebase/firestore@4.17.1` → `@grpc/grpc-js@~1.9.0`, locked at `1.9.16`. The reported gRPC advisories affect versions through `1.13.5`.
- npm suggests `firebase@9.14.0` as a fix and marks it semver-major; downgrading the direct Firebase SDK is not accepted without compatibility review. No dependency or lockfile change was made.
- Follow-up: evaluate a compatible SDK update or narrowly scoped override, then run the full Auth/Firestore emulator and Playwright suite. Do not use `npm audit fix --force`.


## Latest verified regression batch — CI #47537472785

**Tested source:** PR #91 branch `work/phase-2-3-mainline-integration`, code head `83aa43d`.
**CI:** [run #47537472785](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47537472785)

- Verify job passed: `npm ci`, dependency audit preview, lint, `npm test`, and production build.
- All five Firestore Emulator regression scripts passed.
- Playwright: **46 passed / 0 failed**.
- This run verifies the explicit accessible name on Task Priority and the Focus Task/Node association flow; reminder malformed-date guards and tests; timetable deletion cancel/confirm behavior, active schedule removal and edit/activation/completion persistence.
- Subsequent code adds malformed timetable entry normalization/repair and removes an unused emulator-test import. Those later changes are not covered by this run and remain under CI #47538117159.
- Phase estimates remain 44% / 18%; the passing regression batch does not close the wider P2A–P2D or P3 acceptance gates.

---
**Focus stable-ID retry data contract verified by CI #47538792879:** the shared-record emulator scenario writes a Focus session, repeats the same stable-ID write to model an ambiguous response, and asserts the same document retains its original `createdAt`, Task association and Node association. Verify, emulator regressions and Playwright 46/46 passed. This validates same-ID idempotency but is not yet a true SDK transport-failure injection.

**Verified by CI #47538555091:** Sidebar Page-navigation subscriptions surface an error alert with a Retry action. Cached navigation state is keyed by authenticated UID, so a previous account's Page tree is not rendered after sign-out/account switch while the next subscription is loading. CI #475385 passed verify, all five emulator regressions and Playwright 46/46.

## CI #475405 — Node archive browser assertions

- Verify and all five emulator regressions passed, including the new active-descendant guard and independent restore behavior.
- Playwright reported **45 passed / 2 failed**. Both failures were test sequencing/locator issues: the new parent/child scenario clicked Archive before the selected-node panel had switched to the parent, so the child remained selected; the existing single-node archive test also used a global Restore locator that became ambiguous when another test left an archived child.
- Updated the test to wait for the selected parent/child heading before archiving and scoped each Restore action to its own archived row. CI #475412 and #475413 are verifying these corrections.

---
## CI #475402 — Node archive emulator scenario updated

- The missing `descendantsOf` import was fixed, and the verify job passed. The emulator job then correctly rejected archiving a Node that still had an active child; the existing path-repair emulator script had assumed single-node archive semantics and was not updated for the new invariant.
- Updated the emulator scenario to assert the rejection, archive the leaf first, archive/restore the parent, verify the independently archived leaf stays archived, then restore the leaf.
- The updated emulator scenario passed in CI #475405; all five emulator regressions completed successfully. The authenticated browser test verifies parent/child discoverability and independent restore after reload; the 47-test browser suite is still running.

---
## CI #475400 — Node archive guard import correction

- Verify job passed, but the emulator job stopped at the Node path-repair script because `archiveNode` referenced `descendantsOf` without importing it. This is an implementation integration error introduced by the archive guard, not a failure of the path-repair behavior.
- Added the missing domain import in commit `d5dcc03`. A fresh CI run is required before the Node archive guard can be accepted.

---

## CI #475381 — malformed timetable recovery verification

**Run:** [#47538117159](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47538117159)

- Verify job passed: lint, full `npm test` (including malformed timetable collection/row tests), and production build. Lint now reports 18 warnings / 0 errors after removing one unused emulator-test import.
- All five Firestore Emulator regression steps passed.
- Playwright: **45 passed / 1 failed**. The remaining failure was the Node Detail capability-configuration test reopening the Identity editor immediately after save and not finding its `Default view` combobox. The first open and save worked; the failure occurred on the immediate close/reopen assertion.
- The test now verifies the saved Default view after a full page reload, which is the actual persistence acceptance and avoids coupling the test to the immediate editor transition. Verified by CI #47539207924: verify and all five emulator regressions passed; Playwright 46/46.
- Sidebar navigation error/retry and Focus stable-ID retry changes are also being verified in later CI runs.

---
## Latest PR #91 verification — 2026-12-05
**Additional unverified changes after that run:** the Task priority select now has an explicit accessible name and the Focus fixture asserts it; `nextOccurrence` safely rejects missing/malformed reminder inputs with core regression assertions; timetable deletion now requires confirmation and the browser test verifies cancel/confirm plus active-schedule cleanup; malformed timetable collections/rows are normalized into invalid repair placeholders and covered by domain tests; missing IDs receive persisted replacements only on explicit user save. These changes are on the current PR head and require the active CI run for verification.


**Branch:** `work/phase-2-3-mainline-integration`  
**Head tested:** `4316a023eff19b8750caf563f8be99d3d469754a`  
**CI:** [run #47535990227](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47535990227)

- Verify job passed: `npm ci`, dependency-fix preview, `npm run lint`, `npm test`, and `npm run build`.
- All five Firestore Emulator regression scripts passed: owner-only rules, backup/restore, Node path repair failure/retry, Page lifecycle failure/retry, and shared-record/independent-view contracts.
- Playwright: **45 passed / 1 failed** out of 46.
- The sole failure is the Focus Task/Node association test. It timed out on an exact `getByLabel("Priority")` lookup while creating its fixture Task. The Task priority select now exposes an explicit accessible name, and the browser test asserts that name while reusing the shared `submitTaskForm` helper already used by passing Task tests. This addresses the accessibility contract and removes the fixture’s brittle setup path; fresh CI is required to verify it.
- Study reparent and Focus history readiness regressions from the prior CI run no longer fail; both scenarios passed on this head.
- The explicit accessible-name and fixture corrections are **pending fresh CI**. Phase estimates remain 44% / 18%; no additional package is marked complete from this run alone.
- The verify job reports a dependency-fix preview artifact; no dependency lockfile change is included in this test-selector correction.

---

## Latest PR #91 regression batch — fixes awaiting CI

**Tested head:** `36042d70ee0e4ca2e1833058009eefdb3c1fcf4c`  
**CI:** [run #47511216446](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47511216446)

- Verify passed: `npm ci`, lint, `npm test` and production build.
- All five Firestore Emulator regression scripts passed, including owner-only rules, backup/restore, Node path repair failure/retry, Page lifecycle failure/retry and shared-record/view contracts.
- Playwright: **41 passed / 2 failed** out of 43.
- Failure 1: Study Node reparent selector remained at “Move to root” after selecting a destination. The page's optimistic state could be replaced by a subscription snapshot before the write completed.
- Failure 2: Focus session count was captured before the first activity subscription snapshot had loaded, so a later snapshot changed the baseline during the reset assertion.
- The current commit adds a snapshot-confirmed pending-parent overlay, disables overlapping reparent actions while pending, and exposes an accessible busy state for Focus history; the E2E test now waits for the first activity snapshot before capturing its baseline.
- These corrections are **not verified yet**. A fresh CI run on the new commit is required. Phase estimates remain 44% / 18%; no acceptance package is closed by this failed run.
- The supplied local Windows Playwright output showed 42 failures at the shared login helper (`#main-content` absent) and one missing Sign in button. That is separate from the two CI failures; the local run's initial error context/screenshot was not included, so its cause remains undetermined.

## Current evidence snapshot

| Evidence | Result | Scope / limitation |
|---|---|---|
| PR #54 / CI #591 | Passed | Backup manifest/export coverage and retry-safe legacy migration |
| PR #55 / CI #593 | Passed | Opt-in new Page navigation default; preserve existing settings |
| PR #57 / CI #598 | Passed | Recurrence expansion and saved week-start behavior |
| PR #59 / CI #606 | Passed | Node update validation and standard test coverage |
| PR #60 / CI #613 | Passed | Timetable validation/error handling and authenticated persistence E2E |
| PR #61 / main CI #617 | Passed | Additive v2/v3 JSON restore, preview, skip-existing and retry-safe bounded writes |
| PR #49 / CI #516 | Passed on tested PR head | Page lifecycle emulator, Node path repair, Firestore rules and Playwright E2E |
| PR #64 / merged as #10475c7 | Merged | Complete task-level plan and 33 work packages |
| PR #67 / CI #644 | Passed | Full backup manifest rehearsal, Firebase emulator, partial retry contract and browser regression |
| PR #72 / CI #656 | Passed | Full Auth/session and Firestore owner-isolation matrix; profile setup and re-login E2E |
| PR #76 / CI #665 | Passed | Auth network-failure UI state and full CI verify/E2E |
| PR #77 / CI #666 | Passed | Authenticated Node lifecycle, recursive reparent, 451-record failure/retry and cross-owner parent checks |
| PR #78 / CI #667 | Passed | Clean-account restore, all 21 manifest families, singleton docs, nested Node data and Page associations |
| PR #81 / main CI #679 | Passed | Authenticated shared-record emulator contract: stable Task ID across two Page views and standalone, edit propagation, isolated placement config and independent Page/Node trees |
| PR #83 / CI #680 | Passed | Settings UI visibly presents the legacy v2 incomplete-inventory warning before restore |
| PR #70 / CI run [47313103294](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47313103294) | Passed | Task completion/reopen failure handling and persistence E2E; merged as bdef475 |
| Main CI #679 / Cloud Smoke #84 | Passed | Current-main verify/build/emulator/browser checks and existing Hosting URL smoke; not source-deployment proof |
| Main CI #682 | In progress at snapshot | Verify/lint/test/build passed on application baseline eefc354; browser E2E was still running at the closeout snapshot. This is not a check on docs-only closeout 283fb2f |
| Main Cloud Smoke #85 | Passed | Existing Hosting URL smoke on application baseline eefc354; not source-deployment proof and predates docs-only closeout 283fb2f |

## PR #91 — Phase 2/3 integration batch (latest head verified)

**Branch:** `work/phase-2-3-mainline-integration`  
**Base:** current main `1aa2fbf98318c362febf6a767aa2597ab32ab436`  
**PR:** [#91](https://github.com/mdanasaaq-design/FocusOS/pull/91)  
**Verified head:** `1def93fd0f6fd8ee0869f71e581a804ed5b41749`

**Full CI evidence:** [run #47491124647](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47491124647) completed successfully on the exact head.
- Verify job: `npm ci`, `npm run lint`, `npm test`, and `npm run build` all passed.
- Emulator/browser job: Firestore owner-only rules, backup/restore, Node path repair failure/retry, Page lifecycle failure/retry, and shared-record/independent-view regressions passed.
- Authenticated Playwright: **42 passed**. Coverage includes Node custom schema and required values, capability assignment/configuration, dated progress and derived aggregation, activity/history, archive/restore, Calendar standalone and independent Page+Node event associations, Tool launcher/unknown route, Focus reset/pause/resume/break transitions, localization/RTL preference behavior, keyboard/reduced-motion checks and responsive primary surfaces at 320/375/768/1280px.

**Measured build baseline:** `auth` chunk 553.52 kB minified / 162.27 kB gzip; Vite emits the >500 kB chunk warning. No chunk-limit suppression or dependency change was made. Study progress currently reads one dated values document per active leaf Node when the Study surface loads; query/read-limit measurement remains open.

This CI result verifies the exact PR head and the listed scenarios; it does not close the full Phase 2/3 scope. Remaining work includes Node reparent/subtree lifecycle and mutation failure/retry, P2B recurrence/date-boundary and Timetable residuals, Focus ambiguous-write retry/associations/legacy preservation, remaining P2D integration, and Phase 3 full localization/RTL, screen-reader/contrast/touch-target, reliability and compatibility audits. No Firestore rules, dependencies, production data or deployment changed.

---

## Local Windows verification — 2026-12-04

**Checkout:** `main` at `283fb2f68dbc4472d81357a3939917da2f1d4c7b`; clean working tree after pull.  
**Environment:** Windows PowerShell; Node/npm versions were not included in the supplied output.

| Command | Observed result |
|---|---|
| `npm ci` | Passed; 191 packages added, 192 audited |
| `npm test` | Passed; all configured test groups reported PASS |
| `npm run lint` | Completed with 25 warnings and 0 errors |
| `npm run build` | Passed; Vite 8.2.2 transformed 1,894 modules |

Additional observations:
- npm reported 11 dependency vulnerabilities: 2 moderate, 8 high and 1 critical. The supplied output did not include the detailed `npm audit` advisory/package report, so affected packages and safe fixed versions are **not yet established**. No dependency or lockfile changes were made.
- npm install-script policy warned that `@firebase/util@1.15.3` and `protobufjs@7.6.5` are not yet covered by the allowlist. No scripts were approved as part of this verification.
- The lint warnings include unused declarations/imports, React Fast Refresh export warnings, React state-in-effect warnings and a missing hook dependency. They are warnings, not lint errors.
- The generated authentication chunk is 553.66 kB (162.39 kB gzip), above Vite's 500 kB warning threshold. The build still completed successfully.
- This was a local unit/domain test, lint and build run. Firebase Emulator and Playwright E2E were not run locally; CI evidence remains separately listed above.

## P2A-01 CI verification — 2026-12-04

**PR:** #87 — `feat: start P2A-01 Page Builder/runtime`  
**Code commit tested:** `588a95bbdd8778788c77c90212942c090d0539f7`  
**Workflow:** FocusOS CI run #726 — passed.

- Verify job passed: dependency installation, lint, automated tests and production build.
- Firestore Emulator regression steps passed.
- All 24 authenticated Playwright browser tests passed, including the expanded Page Builder scenario for empty/root/child Pages, Page fields, capability and tool-view rendering, Page-to-Node association, sidebar/Dashboard ordering, pin/unpin behavior, refresh and re-login.
- The later branch commit `3e60ebc` only updates documentation after the tested code commit.

P2A-01 remains open for explicit UI verification of save-error and permission-denied states. No production deployment or Firestore rules change was performed.

## Phase estimates

| Phase | Estimate complete | Status | Remaining effort |
|---|---:|---|---:|
| 0 — Audit and scope lock | 100% | Complete | 0 h |
| 1 — Secure foundation and data integrity | 100% | Complete; all P1-01–P1-05 gates verified | 0 h |
| 2 — Integrated product workflows | 44% | Active; P2C-02 Habits passed CI #836; next P2A-01 residual states and P2A-02 | Package estimates under continuous review |
| 3 — Product quality and compatibility | 18% | Active tracking; partial implementation exists, acceptance gates remain open | Package estimates under continuous review |
| 4 — Release candidate and production verification | 0% | Blocked by prior gates and owner approval | 4–8 h |
| **Remaining focused engineering effort** | — | — | **Not reforecast; estimate package by package** |

Percentages are evidence-based acceptance-scope estimates, not test pass rates or a weighted overall score. The Phase 2/3 audit was source/test/documentation review on main `8024862`; it did not execute local tests, lint, build, emulator or browser checks on that SHA. PR #89 head `64145ce80c37032ce6fed1de06eeca059f60eecd` subsequently passed CI #808 verify (npm install, lint, complete test suite including `tests/focusTimer.test.js`, and production build). The emulator/browser E2E job was still running at this reconciliation.

## P2C-02 Habits — verified complete on PR #90

**Branch:** `work/p2c-02-habits-integrity`  
**Base:** main `bbcf471d0e98d3046742966a8fd6aaad6598e182`  
**CI #836:** verify and E2E jobs passed.

- Unit tests cover daily/weekly/monthly period keys, week-start boundaries, leap/month transitions, target normalization, distinct-date progress, streaks, missed-period history, daily streak grace and 30-day date-key history.
- Fake-Firestore migration tests inject a partial write failure, retry without duplicates, verify source `meta/habitList` and `habitLogs` remain intact, and verify the same imported record IDs gain associations across multiple Pages.
- Authenticated Playwright coverage verifies habit add/edit/archive/restore, weekly targets, optional reminder configuration, one check-in per date, history preservation and shared record identity between standalone and Page views.
- The legacy `/habits` route and source records remain in place; no destructive migration or production-data operation was performed.
- Reminder time is persisted configuration. Notification delivery remains part of the P2B Reminders workflow.

## P2C-01 Focus timer correction — PR #89

**Application code commit:** `64145ce80c37032ce6fed1de06eeca059f60eecd`  
**Latest E2E test correction:** `42c9c7daf72755fe9e8a362c10129a643e8f1fec`  
**CI #818:** passed both verify and E2E jobs. The verify job passed install, lint, complete unit/domain tests and production build. The E2E job passed Firestore owner rules, backup/restore, Node/Page lifecycle and shared-record emulator regressions, plus all browser tests including standalone and Page Focus completion and history persistence after reload.

- Both standalone and Page-based timers now use pure countdown state updaters; persistence no longer runs inside React state updater callbacks.
- Completion is triggered by a guarded effect so repeated updater execution or repeated effect setup cannot initiate multiple writes for the same mounted completion.
- Each focus session receives a stable Firestore document ID. Retrying an ambiguous failed write upserts the same record instead of creating a duplicate. Existing `createdAt` is preserved on retry.
- Added `src/application/focusTimer.js` and `tests/focusTimer.test.js`; wired the contract test into `npm test`.
- CI #818 passed lint, tests, build, emulator regressions and all browser tests. Standalone and Page Focus each recorded one completed session and retained it after reload.
- Remaining P2C-01 acceptance: injected ambiguous-write failure/retry, pause/resume/reset, Page/Node association consistency and legacy `pomodoroSessions` preservation. No local Windows run or production deployment was performed.

## Phase 1 verification closeout — 2026-12-04

### P1-01 — Backup and restore

- PR #67 / CI #644 added a Firebase Auth + Firestore Emulator rehearsal with disposable source/target accounts. It seeds every one of the 21 v3 manifest collections, the three profile/config singleton documents, and nested Node values/activity.
- The test verifies v3 export version, manifest counts, preview counts, Node subcollections, and legacy v2 incomplete-inventory warning. PR #83 / CI #680 additionally verifies the warning is visible in Settings before restore.
- PR #78 / CI #667 adds a separate clean destination account. All expected records restore; Page associations and singleton docs are verified.
- A second destination with an existing same-ID Page proves additive restore does not overwrite it. A repeated restore proves existing records are skipped without duplicates.
- scripts/test-backup-restore.mjs exercises an injected partial transaction failure and retry against fake Firestore; retry converges without duplicate writes.
- No production account or data was used.

### P1-02 — Authentication and owner isolation

- PR #72 / CI #656 verifies sign-in/out, protected-route behavior, profile setup, browser refresh/session restoration, and re-login.
- The Firestore emulator matrix verifies own-user CRUD/list is allowed, while a second user is denied get/list/create/update/delete against the first user's path; unauthenticated reads/writes are denied.
- PR #76 / CI #665 verifies a failed Auth network request produces a recoverable sign-in error.
- PR #77 / CI #666 verifies cross-owner Page and Node parent IDs cannot be used to create children in another user's private hierarchy.

### P1-03 — Page lifecycle

- PR #49 / CI #516 verifies Page lifecycle and recovery behavior on its tested PR head.
- PR #67 / CI #644 and PR #72 / CI #656 rerun the current Page lifecycle emulator failure/retry and browser regression suites. Existing tests cover nested Pages, reparenting, trash/restore, 30-day retention, malformed timestamps, permanent deletion and data preservation.

### P1-04 — Node lifecycle

- PR #77 / CI #666 verifies authenticated Node creation/editing, invalid-name rejection, archive/restore, recursive reparenting and parentId/path consistency.
- The emulator test verifies custom fields, capability configuration, Node values and activity history survive reparenting.
- The existing 451-record path-repair test injects a second-chunk failure, reads persisted partial state, retries and verifies convergence without changing unrelated fields.
- Cross-owner Page/Node parent references are rejected.

### P1-05 — Shared records and hierarchy separation

- PR #81 adds an authenticated Firestore Emulator contract for one stable Task record across two Page views and standalone, edit propagation, unassociated records, isolated placement configuration and independent Page/Node trees. Main CI #679 passed. Existing browser scenarios passed in PR #67 / CI #644 and PR #72 / CI #656.

## Remaining verification gates

1. Phase 2: authenticated E2E for Page Builder/runtime, Nodes/Tools/Tasks, Calendar/Reminders, Focus, Habits, Goals/Analytics, Workouts/Measurements, Study/Work and Dashboard.
2. Phase 3: translation coverage, regional preferences, responsive/accessibility, offline/error states and measured performance.
3. Phase 4: dependency/security review, exact deployed Hosting SHA, deployed Firestore rules, owner approval and release sign-off.

## Deployment and production-data status

- Firebase project: focusos-7cd08.
- Production URL: https://focusos-7cd08.web.app.
- Deployed Hosting source SHA: **not independently verified**.
- Deployed Firestore rules: **not independently verified**.
- Production deployment: **not performed**.
- Production-data migration/restore: **not performed**.
- Phase 1 tests used disposable emulator accounts only.

## Verification limitations

- Local Windows unit/domain tests, lint and production build were run on main 283fb2f as recorded above. Emulator and Playwright E2E were not run locally.
- Main CI #679 and Cloud Smoke #84 passed on application baseline a47cd8e. Main CI #682 verify/lint/test/build passed on application baseline eefc354; browser E2E was still running at the closeout snapshot. Cloud Smoke #85 passed on the same application baseline. The later 283fb2f commit is a documentation/closeout commit; local Windows tests, lint and build passed on 283fb2f as recorded above.
- Cloud Smoke tests the existing Hosting URL. It does not establish the deployed source SHA or deployed Firestore rules.


## PR #91 browser verification — 2026-12-05

**Branch:** `work/phase-2-3-mainline-integration`  
**Commit tested:** `b5672cdf78459274d40e300a51ba51daf163536a`  
**CI run:** [#47484387198](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47484387198)

- Verify job passed: install, lint, automated tests and production build.
- Firestore Emulator regressions passed: owner-only rules, backup/restore, Node path repair failure/retry, Page lifecycle failure/retry and shared-record/view configuration.
- Playwright: **39 passed / 1 failed** out of 40. The failure was the new custom-capability E2E opening `/settings` (Settings hub) instead of `/settings/configuration` (configuration surface containing capability creation). The test timed out waiting for the capability-name input.
- Corrected the route in commit `d364cd34fd3eefe17b064518021f446a0cf20b59`. Added Node schema editing, strict field validation, unit tests, independent presentation controls and browser persistence assertions in `f51c76a5c6a353c217bf95fdc8b4da046e8a7cb2`, `f30856f7676ddd1341187de15bf1f505fa2cc29d` and `4518f32a6508070177c2bc5fb3a121918d45beb9`.
- CI #47486461465 was running against the route correction; it does not include the later schema commit. A fresh run on latest head `4518f32a6508070177c2bc5fb3a121918d45beb9` is required; run #47486982366 started on the earlier documentation commit and is not evidence for the later presentation/E2E additions.
- No production data, Firestore rules, dependencies or deployment changed.

## P2A-02 Node schema editor — implementation pending verification

- Node detail now exposes a schema editor for custom fields and supported progress tracking types/targets/units, reusing the existing `updateNode` contract.
- The data layer validates stable unique field IDs, non-empty unique names, supported field types, and non-empty unique select options before Node create/update writes.
- Added pure validation tests and expanded authenticated Study Node browser coverage to save a schema, reload and verify tracking and field definitions.
- P2A-02 remains open pending CI on the latest head and remaining CRUD, hierarchy, presentation and activity/history acceptance.


## P2A-02 Node schema and presentation implementation — pending latest-head verification

- Node detail exposes custom field schema editing and all supported progress tracking types, including target/unit settings for count, duration and target tracking.
- Node presentation controls independently configure navigation visibility, Dashboard visibility, collapsed-by-default behavior and separate navigation/Dashboard order. They do not change Page hierarchy or Page navigation.
- `assertValidFields` is enforced by Node create/update data operations and has pure tests for valid schemas, blank names, duplicate IDs/names, unsupported types, missing select options and duplicate select options.
- Authenticated Study Node E2E now verifies schema and presentation settings persist after reload. Latest implementation/test head: `4518f32a6508070177c2bc5fb3a121918d45beb9`.
- No CI result for this exact head is recorded yet; package remains open.


## P2A-02 Node archive recovery — implementation pending CI

- Study now lists archived Nodes separately from the active hierarchy, preserving discoverability after navigation/reload.
- Restore actions catch and display errors instead of creating unhandled promise rejections.
- Added authenticated browser coverage for archive, reload, restore, reload and active-tree reappearance.
- Latest code head: `819fdc4b69a51ec4d3ffa854efd878d8e3251b51`; CI run [#47487304698](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47487304698) is queued. No Node package item is marked complete yet.


## 2026-12-06 — Implementation awaiting consolidated local verification

- Branch: `work/phase-2-3-mainline-integration`; PR #91.
- Added `validateNodeRestore` to the pure Node hierarchy domain contract. It derives ancestors from `parentId`, rejects archived ancestors, missing parents and cycles, and verifies module consistency.
- `archiveNode(uid, nodeId, false)` now checks the hierarchy before restoring an archived Node. Parent-first restoration is required; archived descendants remain archived until restored individually.
- Added pure Node hierarchy regression cases and corrected the Page/Study archive Playwright selectors implicated by CI #47541826419.
- No tests, lint, build, emulator suite or browser suite were run for these newest commits, in accordance with the requested consolidated local test session. Status: **Implemented, verification pending**.
- Latest known CI before these commits: #47541826419 — verify passed; Playwright 44 passed / 3 failed. The failures included an undefined `nodeName` in a Page archive test and incorrect Study archived-row locators; these test defects have been corrected in subsequent commits, but the correction is not yet verified.
- No production data, Firestore rules, dependencies or deployment changed.


## 2026-12-06 — Page subtree lifecycle, analytics date keys and Page tool read recovery

- Commit `29b5122` changes Page archive to mark the complete non-trashed subtree as archived in 400-write batches. Restoring a Page restores its non-trashed subtree; the Archived Pages list shows only archived subtree roots. Trash timestamps are preserved and remain a separate lifecycle.
- Analytics now derives a bounded date-key range from the configured timezone's current day and uses UTC calendar-day arithmetic. Added DST-boundary and invalid-range regression assertions.
- Page Capability Runtime now renders activity/Page subscription errors and exposes a retry that re-establishes both listeners.
- CI #47650935139 verify job passed `npm ci`, `npm run lint`, `npm test` and `npm run build`. Lint reported 16 warnings and 0 errors. The E2E/emulator job had not completed at the time of this record; no browser acceptance is claimed for these changes yet.
- Earlier CI #47587461822 had 43 Playwright passes and five failures. The branch contains corrections for the Page archive subtree contract, the two-Tasks-placement expectation, Goal status wording, Node archive sequencing and ambiguous Node parent text locators. The rerun is the acceptance gate.


## 2026-12-06 — Phase 2/3 implementation checkpoint

- Branch: `work/phase-2-3-mainline-integration`; PR #91 remains open, draft and unmerged. Code checkpoint: `640c2ff`.
- Page lifecycle now uses `archiveRootId` to identify descendants archived by a specific root operation and `archivedBeforeTrash` to preserve each Page's prior archive state through Trash. Independently archived and already-trashed descendants are not accidentally restored.
- Analytics date windows use configured-timezone local date keys and UTC calendar-day arithmetic, with DST-boundary regression coverage.
- Page Runtime, Page Builder, Settings Hub and the authenticated profile gate now surface Firestore read failures with retry actions. Page/Settings owner-scoped state is reset when the authenticated UID changes.
- Core forms now expose accessible names. An authenticated browser audit checks form labels, icon-only button names and primary main landmarks across core and legacy routes; the current expanded E2E run is still pending.
- Firebase build dependencies are split into smaller chunks. The main App chunk fell from approximately 647 KB to 77 KB; no generated JS chunk exceeds 500 KB. This is a chunk-size improvement, not a measured reduction of the same ratio in total initial transfer.
- CI #47652491965 passed verify, emulator regressions and **50/50 Playwright tests**. CI #47654203369 passed install, lint, unit/domain tests and production build; its expanded emulator/browser job is still running.
- Latest lint: **18 warnings, 0 errors**. Remaining warnings are mainly state-reset effects and fast-refresh export boundaries; the warning inventory still needs cleanup.
- Dependency audit still reports transitive `@grpc/grpc-js` advisories through Firebase. The automatic fix preview proposes downgrading Firebase to 9.14.0; no forced downgrade was applied. A compatible targeted resolution or documented non-exposure review remains open.
- Earlier 44% / 18% estimates in historical verification entries are superseded by the current implementation-scope estimates of 48% / 25% above.
- Phase estimates: **Phase 2 — 48%**, **Phase 3 — 25%**. These are implementation-scope estimates, not acceptance pass rates. Remaining work packages and the expanded current browser gate remain open.



## Latest CI update — 2026-12-06

- CI #47655009935 (PR #91 workflow checkpoint) passed `npm ci`, lint, `npm test` and `npm run build`; lint reported 18 warnings and 0 errors. Build output: main App chunk 77.13 KB; largest emitted JS chunk 243.83 KB; no >500 KB chunk warning.
- Its authenticated emulator/Playwright job is still running. The expanded accessibility audit and all 51 browser tests must pass before this branch is treated as verified.


## 2026-12-08 — Additional source-trace corrections

- Goals CI failure: persisted progress history is dated 2026-12-07 while the Goal start date is 2026-12-08; preference hydration changes the document timezone to UTC after the Goal form's Asia/Kolkata fallback initialization. See AUD-011.
- Onboarding: profile completion is published before config and optional Page writes complete; Gate exits on profile existence. See AUD-028. The current visible label already says Page; the earlier “first Node” terminology finding is superseded.
- Node lifecycle: archive/restore exists. Accepted D-015 keeps Nodes archive/restore-only for the first release; no Node Trash or permanent deletion is in scope. Implementation and UI verification remain assigned to Phase 7 (AUD-027/AUD-036).


## Dependency graph provenance

The dependency-fix preview artifact from run #47894059378 contains a modified package-lock. The verify job's lint/unit/build therefore ran with Firebase 12.19.0 and Firestore 4.17.2, while the E2E job used the committed Firebase 12.18.0 and Firestore 4.17.1 lockfile. Both retained @grpc/grpc-js 1.9.16 and the four high advisories remained. Treat this run as valid evidence that both jobs passed/failed on their respective graphs, not as a single coherent dependency-baseline verification. AUD-013 tracks the workflow correction.


## Additional audit findings

- AUD-029: Legacy Tasks, Focus and Fitness migrations are idempotent only within one target Page. Importing the same source into a second Page can create duplicate Activity records; Habits is the only family with a cross-Page reuse test.
- AUD-030: PreferenceRuntime applies the configured timezone after child mount. Date-dependent screens that initialize with `todayKey()` or establish subscriptions before preference hydration may retain inconsistent date keys. The Goal CI failure is a reproduced example (AUD-011).


- AUD-031: Root/child Page creation and Page-scoped Node creation use auto-ID writes without retry identity. Study Node creation has a stable-ID response-loss test; these other paths do not. Phase 7 must add idempotent creation and equivalent failure-injection tests.


- AUD-032: Sidebar only renders visible Pages beneath visible ancestors. A visible child with a hidden parent is omitted; the visibility rule needs a product decision and browser test.
- AUD-033: SettingsHub/SystemPreferences and Settings contain overlapping preference editors; Settings also duplicates Page Builder functionality available in Pages. Consolidation remains pending.
- AUD-004: Sidebar spacing correction is present on the unmerged PR #91 integration head; visual desktop/mobile verification is pending.


- AUD-034: Task's “Reminder” field is recurrence and creates the next Task on completion; Habit reminder time is stored/displayed without delivery. Reminder semantics and notification scope require a product decision.
- AUD-035: Focus runtime has only focus and short-break phases; long-break duration and sessions-until-long-break are absent despite the Product Direction requirement.


- AUD-036: Node archive/restore is exposed only in the legacy Study UI; Page-created core Nodes have no archive/restore control.
- AUD-037: Legacy Habits/Pomodoro/Exercise routes still write their source collections after one-way migration into Activity; no sync or deprecation guard exists.
- AUD-038: Study migration still writes `moduleKey: "study"` while universal Page Nodes use `core`; the old MODULES registry is not active navigation.


- AUD-039: Focus countdown uses interval decrements rather than an absolute end timestamp; browser background throttling/device sleep can delay completion. Time Tracking already uses wall-clock elapsed time.


- AUD-040: Email/password authentication has no password-recovery flow; AuthProvider exposes sign-in/create/logout only and Login has no Forgot Password action. Phase 5 must add Firebase password reset and non-enumerating tests.


- AUD-041: Route modules already use React.lazy(); the exact audited build still emits a 647.96 KB minified / 196.04 KB gzip initial/shared App chunk. Its dependency composition has not been profiled, so do not prescribe additional route splitting without evidence.


- AUD-042: Timetable deletion removes the timetable document but leaves date-keyed `timetableCompletions` map entries referencing its ID. No cleanup test exists.
- AUD-057: The production smoke test captures console errors, failed requests and HTTP errors but does not evaluate them on the success path; only uncaught page errors are asserted. Harden the smoke gate with an explicit critical-request/error policy and successful-run diagnostics.
- AUD-058: `.gitignore` excludes `.env` and `.env.local` but not all standard Vite mode files such as `.env.production`; no real env file is currently tracked. Broaden the ignore rule and explicitly retain `.env.example`.
- AUD-059: `updateUserCapability()` trims but does not reject an empty/whitespace-only name, unlike capability creation; a malformed definition can be persisted. Add symmetric validation and no-write regression tests.
- AUD-060: Hosting preflight reads process env and `.env` but not Vite's higher-precedence production-mode files; it can validate a different Firebase config than the one embedded in the production build.
- AUD-061: Backup export reads each collection, singleton and Node subcollection through independent Firestore reads rather than one consistent snapshot; concurrent user edits can produce a mixed-time backup.
- AUD-062: Habit streak calculation stops after 520 periods despite loading all scoped check-ins; daily streaks longer than 520 days are under-reported.
- AUD-063: Habit creation generates a fresh Activity ID on every click/retry; an ambiguous committed write can produce duplicate Habits.
- AUD-064: Backup export JSON-serializes Firestore Timestamps, but restore writes parsed tagged objects without rehydrating them to Timestamp instances.
- AUD-065: Timetable activation rewrites every Timetable in one batch; Firestore's 500-write ceiling makes activation fail once a user has 500 or more Timetables.
- AUD-066: Dashboard and Timetables subscribe to the entire date-keyed completion collection although both only read today's document.
- AUD-067: Custom Capability runtime renders every declared field as text and does not enforce required fields, despite typed definitions.
- AUD-069: Tool Launcher allows Save defaults before the first settings snapshot; it can overwrite persisted values with registry defaults during a slow/failed read.
- AUD-070: Standalone/Page Tool runtimes mount before saved Tool settings hydrate; a later Focus config snapshot can reset an active timer.
- AUD-071: Page/Node Dashboard capability bindings render Page/Node metadata and a link/count rather than the selected capability's live data.
- AUD-072: Dashboard subscribes to complete legacy collections for upcoming/current-day widgets, without server-side bounds.
- AUD-073: PreferenceRuntime and Sidebar independently subscribe to the same config; route remounts recreate listeners and independently hydrate preferences.
- AUD-074: Closed mobile Sidebar is visually translated off-screen but remains keyboard-focusable; the open drawer lacks focus trap, Escape handling and focus restoration.
- AUD-075: Dashboard line/area charts expose SVG shapes without accessible data summaries; bar/heatmap values are conveyed mainly through geometry/opacity.
- AUD-076: Sidebar reads/writes localStorage without consistent exception handling; blocked storage can crash initialization or emit uncaught effect errors.
- AUD-077: Academics/ComingSoon/Tasks pages and NodeFieldValueEditor/study.js helpers are unreachable or unreferenced candidates that retain obsolete models and duplicate renderers.
- AUD-078: Six Phase 3 Playwright tests for locale, RTL, keyboard, accessibility and responsive behavior are excluded from standard CI.
- AUD-079: Hosting deployment omits an explicit Firebase CLI --project target; it relies on the mutable default project even though the Web SDK preflight checks focusos-7cd08.
- AUD-080: Required string fields accept whitespace-only values because validation does not trim strings.
- AUD-081: Number/Percentage/Duration inputs persist raw strings rather than schema-normalized numbers.
- AUD-082: Page daily field values are stored in a growing date-keyed map on one Page document and can eventually exceed Firestore's 1 MiB document limit.
- AUD-083: Date Format is exposed and persisted in preferences but formatConfiguredDate() does not apply it.
- AUD-084: Monthly Reminder recurrence requires the exact anchor day, so anchors on days 29–31 skip shorter months; yearly Feb 29 behavior is undefined.
- AUD-085: Time Format preference is applied by LiveClock but active Timetable/TimePicker surfaces continue to display 12-hour time.
- AUD-086: Calendar page remains a Gregorian month grid when Primary Calendar is set to Hijri; only the caption changes.
- AUD-087: RTL document direction is set for Arabic/Urdu, but physical left/right layout classes keep the Sidebar and Page tree in LTR positions.


## 2026-12-12 — Phase 0 verification-harness audit

- Rechecked the production smoke workflow and test against the exact PR #91 source baseline. The test currently asserts successful navigation, app mount, a sign-in/navigation affordance and no uncaught page errors, but captured console errors, failed requests and HTTP 4xx/5xx responses are not evaluated on the success path (AUD-057).
- Corrected the stale AUD-041 summary above: route modules already use React.lazy(); the remaining issue is the measured 647.96 KB initial/shared chunk, whose dependency composition is not yet profiled.
- This is an audit/documentation update only. No application source, dependencies, tests, Firebase rules, production data or deployment changed. No tests, lint or build were run for this documentation-only update.


## 2026-12-12 — Phase 0 repository-secret hygiene audit

- Confirmed `.gitignore` does not exclude all standard Vite mode environment files (for example, `.env.production`), despite README guidance not to commit secrets. The audited tree contains only `.env.example`; no exposed environment file or credential leak was identified (AUD-058).
- Phase 1 should ignore `.env*` by default, explicitly allow safe templates, and document that `VITE_*` variables are public because they are embedded into the browser bundle.
- Documentation-only audit update. No application source, environment file, dependency, Firebase rule, production data or deployment changed. No tests, lint or build were run.


## 2026-12-12 — Phase 0 custom-capability contract audit

- Compared user-created capability creation and update validation. Creation rejects empty names, but update persists the trimmed result without checking that it remains non-empty (AUD-059).
- Phase 7 should enforce the same required-name contract for create/update and test that rejected updates perform no write.
- Documentation-only audit update. No capability definitions, application source, dependencies, Firebase rules, production data or deployment changed. No tests, lint or build were run.


## 2026-12-12 — Phase 0 deployment-configuration audit

- Traced `npm run deploy:hosting`: the Firebase preflight parses only process environment variables and root `.env`, while Vite production builds also load higher-precedence `.env.production` and `.env.production.local` files. The checked configuration can therefore differ from the configuration embedded in the deployed bundle (AUD-060).
- Added Phase 11 acceptance for validating Vite's effective production environment and testing precedence/conflicting Firebase project IDs. No build or deployment was run.


## 2026-12-12 — Phase 0 backup-export consistency audit

- Traced the v3 export path: top-level collections and singleton documents are fetched independently, then Node values/activity are fetched separately. Concurrent writes can therefore produce a backup assembled from different Firestore read times (AUD-061).
- Added a Phase 6 requirement to define snapshot consistency and test concurrent Node/subcollection and association changes. No backup was generated or restored during this audit.


## 2026-12-12 — Phase 0 Habit calculation audit

- Traced Page/standalone Habit runtime data loading and the shared streak helper. The runtime loads all scoped Activity records, but calculateHabitStreak() stops after 520 periods, truncating long-running streaks (AUD-062).
- Added Phase 8 acceptance for exact long-term streak calculation and daily/weekly/monthly boundary tests. No Habit records or application code changed.


## 2026-12-12 — Phase 0 Habit creation retry audit

- Compared creation idempotency across Task, Workout, Measurement and Habit flows. Habit creation creates a new Activity ID inside each add attempt rather than retaining one across ambiguous failures, so retries can duplicate a committed Habit (AUD-063).
- Added Phase 8 acceptance for stable attempt IDs and a commit-then-client-error failure-injection test. No Habit records or application code changed.


## 2026-12-12 — Phase 0 backup serialization audit

- Traced backup export and restore end-to-end. Firestore Timestamp values are JSON-serialized into tagged objects by the export payload, but restore writes parsed objects directly without reviving Timestamp instances (AUD-064).
- Added Phase 6 acceptance for lossless Firestore-value serialization and timestamp lifecycle/query round-trip tests. No backup was generated or restored.


## 2026-12-12 — Phase 0 Timetable scalability audit

- Traced the active Timetable contract. setActiveTimetable() reads every Timetable and writes every document in one atomic batch; Firestore's 500-write ceiling means the operation fails at 500 or more Timetables (AUD-065).
- Added Phase 6 acceptance for a bounded active-ID contract, backward compatibility and emulator coverage around the write limit. No Timetable records were changed.


## 2026-12-12 — Phase 0 Timetable completion read-cost audit

- Confirmed both Dashboard and Timetables consume only the current date's completion map, while subscribeTimetableCompletions() listens to every date document with no query bound (AUD-066).
- Added Phase 6 acceptance for a current-day document subscription and bounded historical range reads. No completion records were changed.


## 2026-12-12 — Phase 0 custom capability runtime audit

- Compared custom capability definition fields with the Page runtime renderer. Definitions preserve type/options/required metadata, but CustomCapability renders all fields as text and saves without required-field validation (AUD-067).
- Added Phase 7 acceptance for a shared typed field renderer, normalization and required-field tests. No capability records or application code changed.


## 2026-12-12 — AUD-068 re-evaluation

- Withdrawn the suspected Page-to-Page state leak after inspecting `Layout.jsx`: the route-content wrapper is keyed by `location.pathname`, so changing Page IDs remounts the route subtree and clears UserPage state. No fix or regression task is required for AUD-068.


## 2026-12-12 — Phase 0 Tool Launcher save-state audit

- Confirmed ToolLauncher displays registry defaults before the settings snapshot but leaves Save defaults enabled; saving during a delayed/failed read writes normalized defaults over existing persisted values (AUD-069).
- Added Phase 4 acceptance for per-UID readiness state and delayed-snapshot protection. No Tool settings were changed.


## 2026-12-12 — Phase 0 Tool runtime readiness audit

- Traced StandaloneTool's initial empty global config through resolveToolViewConfig into Focus. A delayed settings snapshot changes focus/break values and triggers Focus's reset effect, which can cancel a timer started before hydration (AUD-070).
- Added Phase 4 acceptance for explicit Tool-settings readiness and delayed-snapshot tests. No Focus session or Tool settings were changed.


## 2026-12-12 — Phase 0 Dashboard binding audit

- Compared DashboardBuilder's “live capability” binding language with Dashboard renderers. Page widgets show a Page/capability label and link; Node widgets show a Node/capability label and capability count, not capability data (AUD-071).
- Added Phase 7 acceptance for real capability summary views or an honest navigation-shortcut contract. No Dashboard data or application code changed.


## 2026-12-12 — Phase 0 Dashboard query-scope audit

- Traced Dashboard subscriptions and found unbounded listeners for legacy deadlines, reminders, Timetables, Pomodoro sessions, Exercise logs and date-keyed Habit logs. Several widgets use only current/upcoming/active records, while Habit history needs an explicit aggregate/range strategy (AUD-072).
- Added Phase 6 acceptance for purpose-specific bounded queries and history pagination/aggregation. No Dashboard data or application code changed.


## 2026-12-12 — Phase 0 preference subscription audit

- Confirmed PreferenceRuntime and Sidebar each create a config subscription; Gate/route changes remount the layout, while Dashboard and other screens also maintain independent config reads. This causes duplicate listeners and asynchronous preference hydration (AUD-073).
- Added Phase 4 acceptance for one shared authenticated preference store with readiness/error state and route-navigation listener-count tests. No preferences or application code changed.


## 2026-12-12 — Phase 0 mobile navigation accessibility audit

- Inspected the mobile Sidebar state. Closed navigation remains in the tab order; opening does not move/trap focus, Escape is not handled, and focus is not restored to the opener (AUD-074).
- Added Phase 4 acceptance for inert/hidden closed state and accessible modal-drawer focus management with keyboard/browser tests. No UI code changed.


## 2026-12-12 — Phase 0 Dashboard chart accessibility audit

- Inspected all Dashboard chart renderers. Line/area charts have no accessible name or data alternative; bar/heatmap values are primarily visual and do not expose their numeric series to assistive technology (AUD-075).
- Added Phase 10 acceptance for accessible names and textual data summaries/tables across chart types. No Dashboard data or application code changed.


## 2026-12-12 — Phase 0 Sidebar storage resilience audit

- Compared Sidebar localStorage reads/writes. Expanded-state read catches errors, but collapsed-state read and both write effects are unguarded (AUD-076).
- Added Phase 4 acceptance for safe storage helpers and throwing-storage tests. No browser storage or user settings were changed.


## 2026-12-12 — Phase 0 dead-code and legacy-surface audit

- Compared App route imports and active Study/Node/Page flows with legacy modules. Academics, ComingSoon and Tasks are not active routes; /tasks redirects. NodeFieldValueEditor and lib/study.js are not used by the active flows inspected (AUD-077).
- Added Phase 4/6 acceptance to verify the complete import/test graph and remove or explicitly archive dead modules without deleting legacy Firestore data. No files or user data were deleted.


## 2026-12-12 — Correct active-path references after dead-code review

- Updated AUD-030 and AUD-047 to distinguish active date/field-rendering paths from the unused NodeFieldValueEditor and unrouted Tasks page candidates recorded in AUD-077. No runtime behavior changed.


## 2026-12-12 — Phase 0 CI quality-suite audit

- Confirmed the standard CI E2E script excludes six existing @phase3 tests covering time format, language/RTL, keyboard focus/reduced motion, accessible names, responsive surfaces and regional preferences (AUD-078).
- Added Phase 10 acceptance to make this suite part of the required release gate after failures are resolved. No CI workflow or test code changed.


## 2026-12-12 — Phase 0 Hosting target audit

- Confirmed deploy:hosting runs firebase deploy --only hosting without --project. The committed .firebaserc currently defaults to focusos-7cd08, but the command does not pin the CLI target and the preflight validates only the Web SDK project ID (AUD-079).
- Added Phase 11 acceptance for an explicit focusos-7cd08 deployment target. No deployment was attempted.


## 2026-12-12 — Phase 0 field validation/type audit

- Confirmed getMissingRequiredFields() treats whitespace-only strings as filled values (AUD-080).
- Compared Page, Node and custom capability field inputs with persistence functions. Numeric field types pass event.target.value strings directly to storage, with no schema-aware normalization at the data boundary (AUD-081).
- Added Phase 6 acceptance for whitespace validation and central typed-value normalization. No field values or application code changed.


## 2026-12-12 — Phase 0 Page-value storage audit

- Traced setPageValues(): every date's values are stored under values.{dateKey} on the Page document, unlike Node values which use per-date subcollection documents. This creates unbounded document growth against Firestore's 1 MiB document limit (AUD-082).
- Added Phase 6 acceptance for a per-date Page-value store, backward-compatible migration and backup/restore coverage. No Page values were changed.


## 2026-12-12 — Phase 0 date-format preference audit

- Compared SystemPreferences Date Format options with the shared formatter. dateFormat is persisted but not read by formatConfiguredDate(), and active date displays use fixed/local options instead (AUD-083).
- Added Phase 4 acceptance for a shared dateStyle mapping and tests across all four formats, locales and timezones. No preferences or application code changed.


## 2026-12-12 — Phase 0 Reminder recurrence audit

- Compared Reminder monthly recurrence with planning.nextScheduledDate(). Reminder recurrence requires an exact day-of-month and skips shorter months for anchors on days 29–31, while planning clamps to the last day (AUD-084). Yearly Feb 29 behavior also lacks a defined policy.
- Added Phase 7 acceptance for one shared recurrence policy and month-end/leap-year tests. No reminders or application code changed.


## 2026-12-12 — Phase 0 time-format preference audit

- Compared Time Format preference with active displays. LiveClock uses formatConfiguredTime(), but Timetable display uses formatTime12() and TimePicker is hard-coded to 12-hour controls (AUD-085).
- Added Phase 4 acceptance for consistent 12h/24h formatting while retaining canonical HH:mm storage. No preferences or application code changed.


## 2026-12-12 — Phase 0 primary calendar preference audit

- Compared Calendar's primary calendar setting with its month grid. The setting changes only the Hijri caption; month header, grid and day numbers remain Gregorian, unlike Dashboard's primary date display (AUD-086).
- Added Phase 4 acceptance for a true Hijri grid or an explicitly narrower preference contract. No calendar preferences or data changed.


## 2026-12-12 — Phase 0 RTL layout audit

- Traced RTL document direction from preferences into Layout and Sidebar. The shell still uses physical left positioning/margins/padding, so the navigation and Page-tree hierarchy do not mirror for Arabic/Urdu (AUD-087).
- Added Phase 4 acceptance for logical-direction layout and desktop/mobile RTL browser tests. No UI code changed.


## 2026-12-21 — Phase 0 documentation decision update

- Accepted D-015–D-024. D-019 migration is owned by Phase 7; D-024 password recovery is owned by Phase 5.
- Added an index mapping all 14 PRD acceptance criteria to requirement IDs, source areas, existing evidence and the phase that owns remaining implementation/verification.
- Independently compared all 70 changed filenames in PR #91 with docs/FILE_OWNERSHIP_MATRIX.md: 70/70 matched, with no unmapped changed paths.
- No application code, dependencies, Firebase configuration, Firestore rules, production data or deployment changed. No tests, lint, build, emulator or browser checks were run for this documentation-only update. The latest code evidence remains CI #47894059378 on e6acb1d: verify/emulator passed; Playwright 50 passed / 1 failed (AUD-011).


## Audit register reconciliation — 2026-12-21

- AUD-022 was formally withdrawn as a duplicate of AUD-007/AUD-033. The audit now has 105 active findings and three withdrawn entries (AUD-022, AUD-068, AUD-109).
- All 105 active findings are assigned exactly one primary owner phase in docs/CONTINUOUS_PRODUCT_AUDIT.md. This is a work-allocation result, not a fix or verification claim.
- The full source-review rows for E2E, scripts and configuration were updated to reflect the completed line-by-line review. The generated package-lock remains assessed through dependency-version and npm audit evidence rather than manual line-by-line review.
- No new application tests or runtime verification were performed.
