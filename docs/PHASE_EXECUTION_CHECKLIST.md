# FocusOS — Phase Execution Checklist

**Plan:** [Accelerated Completion Plan](PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Planning baseline:** `main` at `be29e521d76b8a9ad059aacec275098a3fb3bb30`  
**Last reconciled:** 2026-12-04

Check an item only after implementation and evidence. Record exact commit/run IDs in `../CURRENT_VERIFICATION.md`. A checked item is not a deployment claim.

## Phase status summary

| Phase | Completion estimate | Status | Next gate |
|---|---:|---|---|
| 0 — Audit and scope lock | 100% | Complete | None |
| 1 — Secure foundation and data integrity | 75% | Active | PR #61 CI/merge, safe-account rehearsal, remaining invariants |
| 2 — Integrated product workflows | 40% | Next | Complete targeted workflows after Phase 1 |
| 3 — Product quality and compatibility | 10% | Planned | Responsive/accessibility/localization/error-state checks |
| 4 — Release verification | 0% | Blocked | Prior phase gates and explicit owner approval |

## Phase 0 — Current-state audit and scope lock

**Status: Source audit completed 2026-12-03.** See [Phase 0 Source Audit](PHASE0_SOURCE_AUDIT.md).

- [x] Confirm current main HEAD, recent merges, and CI evidence.
- [x] Inspect routes, navigation, visible controls, feature implementations, tests, and callers.
- [x] Build the feature matrix; see [Phase 0 Source Audit](PHASE0_SOURCE_AUDIT.md).
- [x] Map Firestore collections, ownership, reads/writes, associations, rules, export coverage, and migrations.
- [ ] Revalidate historical findings F-05–F-14 individually; defer until after the P0 data-protection slice unless a finding overlaps it.
- [x] Resolve capability/Node documentation conflict; record Page navigation default discrepancy for Phase 1.
- [ ] Compare stale PRs/issues with current main; deferred unless they map to an active source finding.
- [x] Classify remaining work; P0 data-protection fixes selected first, quality and historical cleanup deferred.
- [x] Select the first vertical implementation slice: complete backup export and make legacy migrations retry-safe.

**Exit:** Source inventory and data ownership are documented, stale findings are not assumed active, and the first data-protection slice is selected. Historical PR/issue archaeology is deferred unless relevant to current source findings.

## Phase 1 — Secure foundation and core data workflows

**Completion estimate: 75% — Active.** PRs #54/#55/#57/#59/#60 are merged with CI passing. PR #61 additive restore implementation and required CI/integration remain, followed by a safe-account rehearsal and explicit closure of remaining invariants.

- [ ] Verify sign-in/out, protected routes, profile setup, session restoration, errors, and re-login.
- [ ] Verify Firestore owner isolation and rules against current source.
- [ ] Verify Page lifecycle: create/edit/nest/navigate/move/archive/trash/restore/expiry/delete.
- [ ] Verify Node lifecycle: create/edit/nest/reparent/path repair/fields/values/history.
- [x] Validate Node names on update and include the Node validation contract in standard `npm test` (PR #59; CI #606).
- [ ] Verify Page and Node hierarchies remain independent.
- [ ] Map data API ownership and verify stable records across views.
- [x] Complete backup inventory and add export-manifest test (PR #54; CI #591).
- [x] Make legacy migration retries idempotent; cover partial failure, prior auto-ID recovery, and source preservation (PR #54; CI #591).
- [ ] Implement and verify additive, idempotent JSON restore that skips existing documents and resumes safely after partial failure (PR #61 in progress; CI pending).
- [ ] Verify export/backup with a separate safe-account restore rehearsal before production migrations or legacy retirement.
- [x] Align new Page navigation default with opt-in PRD behavior while preserving existing saved Page settings (PR #55; CI #593).

**Existing evidence:** PR #49 merged in main commit `909080056b4290285e3b5fb9293dcea55618f532`; PR-head CI run #516 passed verify and E2E, including Page lifecycle emulator, Node path repair, Firestore rules, and Playwright. This closes the prior F-04 emulator gate on that tested PR head. It does not establish deployed rules or Hosting provenance.

**Exit:** Identity, owner isolation, hierarchy/lifecycle integrity, and shared-record invariants are verified.

## Phase 2 — Complete product workflows

**Completion estimate: 40%.** Calendar recurrence/week-start (PR #57; CI #598) and Timetable integrity (PR #60; CI #613) are merged. Other product workflows need end-to-end closure.

### Slice A — Pages, Nodes, Tools, Tasks
- [ ] Page Builder and runtime end-to-end.
- [ ] Node management and supported capability configuration end-to-end.
- [ ] Tool launcher, standalone launch, Page placements, and multiple views.
- [ ] Tasks CRUD, status, priority, due dates, filters, sorting/grouping, associations, and history.
- [ ] Shared records across views; view configuration isolation.

### Slice B — Calendar and planning
- [ ] Calendar event/reminder create/edit/delete and selected-day details.
- [x] Recurring event expansion for daily, weekly, monthly, and yearly reminders (PR #57; unit + browser coverage, CI #598).
- [ ] Date-boundary and timezone recurrence cases.
- [ ] Timetable CRUD, validation, active schedule, and completion history.
- [x] Timetable write/read error handling, strict time validation, single-active enforcement, and create/edit/completion persistence regression (PR #60; CI #613).
- [x] Saved first-day-of-week preference drives Settings and Calendar weekday order (PR #57; CI #598).
- [ ] Gregorian/Hijri and daylight/date-boundary cases.

### Slice C — Tracking and specialist tools
- [ ] Focus/Pomodoro sessions, task/Node associations, and history.
- [ ] Habits cadence, reminders, logs, streaks, and history.
- [ ] Workouts, measurements, and weight history.
- [ ] Goals/Analytics derived from source records without duplicate totals.
- [ ] Study/Work hierarchy and legacy-data preservation.

### Slice D — Dashboard and integration
- [ ] Dashboard widgets/configuration/layout persistence.
- [ ] Cross-feature links and history remain consistent.
- [ ] Every visible control performs its advertised action.
- [ ] Loading, empty, success, validation, and error states work.

**Exit:** Supported workflows pass CRUD/archive, refresh/re-login persistence, and appropriate automated/browser regression.

## Phase 3 — Product quality, settings, and compatibility

**Completion estimate: 10% — Planned**

- [ ] Language selector reflects supported translations.
- [ ] Locale, timezone, date/time, calendar, Hijri, and week-start behavior verified.
- [ ] Responsive checks at narrow mobile, tablet, and desktop widths.
- [ ] Keyboard navigation, focus, labels, contrast, touch targets, and reduced motion.
- [ ] Offline, permission-denied, validation, and save-failure behavior.
- [ ] Measure bundle, route, and Firestore query performance before optimizing.
- [ ] Export/backup and recovery instructions complete.
- [ ] Revalidate legacy routes/migrations; retire only verified replacements.
- [ ] Fix only historical findings reproduced on current source.

**Exit:** No known critical/high UX, data, accessibility, or performance defect remains; limitations are explicit.

## Phase 4 — Release candidate and production verification

**Completion estimate: 0% — Blocked until prior gates and explicit owner approval**

- [ ] Clean install with supported Node version.
- [ ] Lint, all tests, domain scripts, production build.
- [ ] Firestore rules, emulator integration, and authenticated browser E2E.
- [ ] Review diff, dependencies/security findings, secrets, rules/index changes, and migration/rollback plans.
- [ ] Record exact release SHA and CI run IDs.
- [ ] Independently verify deployed Hosting SHA and deployed Firestore rules.
- [ ] Obtain explicit owner approval for deployment and production-data operations.
- [ ] Deploy guarded Hosting build; deploy rules separately only if changed and approved.
- [ ] Run production smoke and safe authenticated spot checks.
- [ ] Record deployed SHA, rules evidence, test results, rollback instructions, and residual risks.

**Exit:** Approved release candidate is deployed and verified; no CI-only or inferred deployment claims.

## Deferred / not a release blocker by default

- Awwab and autonomous assistant behavior.
- Speculative architecture rewrites and abstractions without demonstrated need.
- Historical PR/issue cleanup unrelated to current code, security, or release.
- Unconfirmed audit findings and optimizations without measured impact.
- New capabilities outside the current FocusOS product contract.

## Phase status summary

| Phase | Status | Dependency |
|---|---|---|
| 0 — Audit and scope lock | 100% — Complete | Source/data inventory completed |
| 1 — Secure foundation | 75% — Active | PR #61, safe-account rehearsal and invariants |
| 2 — Product workflows | 40% — Next | Phase 1 exit |
| 3 — Quality and compatibility | 10% — Planned | Phase 2 exit |
| 4 — Release verification | 0% — Blocked | Prior gates + explicit owner approval |
