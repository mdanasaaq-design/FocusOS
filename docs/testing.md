# FocusOS — Testing and Verification

## Current exact-head baseline — 2026-12-08

- Branch: work/phase-2-3-mainline-integration
- Commit: e6acb1df01c7a9d723b5040d23787901aede66b3
- CI run: #47894059378
- Verify job: passed.
- Lint: 20 warnings, 0 errors.
- Unit suite: passed.
- Production build: passed; App chunk 647.96 KB minified / 196.04 KB gzip.
- Firestore emulator regressions: owner isolation, backup/restore, Node path repair, Page lifecycle and shared-record contracts passed.
- Playwright: 50 passed, 1 failed. The Goals progress Activity was persisted and appeared in history dated 2026-12-07, but the Goal start date was 2026-12-08. Preference hydration changed the document timezone to UTC after Goal form state initialized with the Asia/Kolkata fallback, so the aggregate excluded the entry. This is a timezone/date-boundary defect, not a failed write; see AUD-011.
- Six @phase3 tests are excluded from the standard CI E2E run. The Phase 3 subset exists but is not currently part of CI.
- CI verify mutates the lockfile with an audit-fix preview before lint/unit/build, while E2E installs the committed lockfile. Verify used Firebase 12.19.0 / Firestore 4.17.2; E2E used Firebase 12.18.0 / Firestore 4.17.1. Both retain @grpc/grpc-js 1.9.16 and the four high advisories. See AUD-013.
- Phase 0 of the new sequential roadmap remains active. No Phase 1 or later acceptance is claimed.

## Required local checks

Run from a clean checkout on the intended branch using the repository's Node version:

```bash
npm ci
npm run lint
npm test
npm run build
```

- npm ci verifies the committed package lock.
- npm run lint must be reviewed for warnings as well as errors.
- npm test runs domain, data-contract and regression tests.
- npm run build verifies the production Vite build and records bundle-size warnings.

## Browser and emulator checks

The CI workflow runs authenticated browser and emulator regression coverage, but verify and E2E currently use different dependency graphs (AUD-013). Treat the run as separate job evidence until the lockfile mutation is removed. The Phase 3 subset is available through:

```bash
npm run test:e2e:phase3
```

The current workflow does not run that subset. It must be incorporated into the product-wide quality phase and CI before release.

Firebase Auth and Firestore emulator tests must use disposable accounts and synthetic records. Never run destructive automated tests against production users or the production Firestore database.

## Evidence rules

- Record exact commit, command, environment, result and limitations in CURRENT_VERIFICATION.md.
- A unit test does not prove browser behavior; a browser test does not prove Firestore rules unless it exercises the emulator rules.
- A green CI or Cloud Smoke run does not establish which source SHA or rules are deployed.
- Do not close a phase until its complete acceptance criteria have relevant evidence.
- Do not deploy Hosting, deploy Firestore rules, migrate data or perform destructive production operations without explicit owner approval.


## Open audit coverage gaps

- AUD-029: Legacy Tasks/Focus/Fitness imports can duplicate Activity records when the same source rows are imported into a second Page.
- AUD-030: Date-sensitive screens can initialize before configured timezone hydration.
- AUD-031: Page and Page-scoped Node creation lack stable attempt IDs for ambiguous-response retries.
- AUD-032/AUD-033: Child Page visibility can be silently lost under a hidden parent; Settings duplicates preference and Page Builder surfaces.
- AUD-034/AUD-035: Task “Reminder” is recurrence, Habit reminder delivery is undefined, and Focus long-break cycling is missing.


- AUD-036/AUD-038: Universal Node archive/restore and Study-to-core namespace migration remain incomplete.
- AUD-037: Legacy specialist routes remain writable after one-way migration; verify route retirement/compatibility before declaring data migration complete.


- AUD-040: No password-reset flow exists yet; Phase 5 authentication acceptance must include Firebase recovery, generic responses and browser/emulator tests.


- AUD-041: Production build emits a 647.96 KB minified / 196.04 KB gzip App chunk because routes are statically imported; route-level code splitting remains pending.


- AUD-042: Timetable deletion leaves orphaned completion keys in the date-keyed completion collection; lifecycle cleanup/retention remains unresolved.
