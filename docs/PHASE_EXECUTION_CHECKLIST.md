# FocusOS — Phase Execution Checklist

**Plan:** [Accelerated Completion Plan](PROJECT_AUDIT_AND_PHASE_PLAN.md)  
**Baseline:** `main` at `7ca9ef5a906d99634aa2d5acabd6251b8ed054a1`  
**Last reconciled:** 2026-12-03

Check an item only after implementation and evidence. Record exact commit/run IDs in `../CURRENT_VERIFICATION.md`. A checked item is not a deployment claim.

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

**Status: P0 data-protection, Page navigation-default, Calendar recurrence/week-start, Node update-validation, and Timetable integrity slices merged (PR #54/#55/#57/#59/#60; CI #591/#593/#598/#606/#613 passed). Additive restore and safe-account rehearsal plus core ownership/invariant verification remain.**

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

**Status: Calendar recurrence/week-start merged (PR #57; CI #598 passed); Timetable persistence/error handling and CRUD/activation/completion E2E merged in PR #60 (full CI #613 passed).**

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
- [x] Timetable write/read error handling, strict time validation, single-active enforcement, and create/edit/completion persistence regression (PR #60; CI #612).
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

**Status: Planned**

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

**Status: Blocked until prior gates**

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
| 0 — Audit and scope lock | Planned | Fresh source/workflow audit |
| 1 — Secure foundation | Partially evidenced | Phase 0 inventory and current auth/data checks |
| 2 — Product workflows | Not re-audited | Phase 1 invariants |
| 3 — Quality and compatibility | Planned | Workflow inventory |
| 4 — Release verification | Blocked | Prior exit gates and explicit deployment approval |
