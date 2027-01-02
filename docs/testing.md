**[Expanded V1](../prd.md#expanded-v1-planner)** — Cover exact and partial backup pages, dropped connectivity and duplicate confirmation. Exercise touch, keyboard and reduced motion. Move Gym onto a meeting, resolve the conflict, undo, reload and verify the same ID. Test offline account isolation and conflicting edits.

## Live records

Use scripts/test-shared-records-emulator.mjs for the primary, associated and standalone views across 205 entries. Test insertion and deletion on the first batch while later batches remain visible. scripts/test-legacyMigration.mjs covers reimport through another Page and ambiguity in earlier data. Browser checks exercise Page required text and a linked task through Trash and permanent deletion.

## Phase 7 lifecycle

Run scripts/test-pageLifecycle-data.mjs for the 402-Page chain with a failed final batch. Run scripts/test-pageLifecycle-emulator.mjs for a three-level hierarchy with an independent Trash action, prior archive and a failed second chunk using a two-document batch. Confirm retry by original root ID succeeds.

## Phase 6 recovery checks

Run scripts/test-pageLifecycle-emulator.mjs with isolated Auth and Firestore. Test an empty local cache, legacy fallback, repeated dates, invalid dates, large aggregate history and cleanup. Use scripts/test-backup-restore-emulator.mjs for v5 clean and additive recovery, concurrent activation above 500 schedules and pointer deletion. scripts/test-firestore-rules.mjs covers nested Page history isolation.

## 2026-12-24 — Phase 5 exact-head verification passed

- `npm test` now includes `tests/onboarding.test.js`, covering write ordering, incomplete state after a failed config write, recovery after a Page write committed but its acknowledgement was lost, stable first-Page identity, and the optional blank first Page.
- Authenticated Playwright coverage includes sign-in/out and protected routes, direct account A-to-B switching without protected data leakage, password reset with identical user-facing responses for existing and unknown email addresses, and first-Page onboarding persistence across reload.
- `tests/profileAccess.test.js` covers permission-denied, unauthenticated, unavailable, network-request-failed and fallback profile-read messages. The Gate's Firestore subscription error/retry UI passed authenticated browser coverage.
- Exact PR head `6c81a6d5ea135334f05d665eeac769925dab7028`, CI #51607950411: verify passed (`npm ci`, lint 23 warnings/0 errors, `npm test`, build 1,899 modules); all five Firestore emulator suites passed; authenticated Playwright passed 30/30, including profile permission-error retry.
- Earlier browser failures were test-locator defects: onboarding was asserted on the Dashboard before navigating to Pages, and the backup test matched both a navigation row and a hidden select option. Both were corrected and the full suite passed on the exact final head.

# FocusOS — Testing and Verification

## Historical exact-head baseline — 2026-12-08 (superseded by the Phase 5 verification above)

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
- This was the historical Phase 0 transition baseline. It is superseded by the completed Phase 0–3 records and Phase 5 exact-head verification above.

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


## Local browser-test prerequisites

The browser E2E scripts are CI-first and are not runnable from npm ci alone: @playwright/test is not declared in package.json. CI installs the pinned @playwright/test@1.55.0 package transiently, builds with Firebase emulator and VITE_FOCUSOS_E2E_TESTS flags, starts Auth/Firestore emulators, seeds a disposable account and installs Chromium. A clean local run requires the same pinned setup and emulator configuration. Do not point E2E scripts at production. See AUD-102; the local procedure must be made fully reproducible before treating these scripts as a supported one-command workflow.

## Evidence rules

- Record exact commit, command, environment, result and limitations in CURRENT_VERIFICATION.md.
- A unit test does not prove browser behavior; a browser test does not prove Firestore rules unless it exercises the emulator rules.
- A green CI or Cloud Smoke run does not establish which source SHA or rules are deployed.
- Do not close a phase until its complete acceptance criteria have relevant evidence.
- Do not deploy Hosting, deploy Firestore rules, migrate data or perform destructive production operations without explicit owner approval.


## Historical audit status — 2026-12-13 (superseded by the 2026-12-24 roadmap reset)

- At that time, the exact verification baseline was CI run #47894059378 on source commit e6acb1d. This is historical evidence and is superseded by the Phase 5 verification above.
- The Phase 0 source audit is retained as traceability and records 95 active findings through AUD-110; AUD-068 and AUD-109 are withdrawn. AUD-111 was later withdrawn as a duplicate of AUD-086.
- The audit added AUD-104 (root-first multi-batch Page deletion recovery), AUD-105/AUD-106 (PRD ownership and capability-scope corrections), and AUD-107 (Claude architecture/navigation documentation drift), and AUD-108 (Page runtime field-draft loss on snapshot hydration). AUD-109 was withdrawn as a duplicate of AUD-086 after its onboarding/Settings selector and E2E coverage evidence was merged into AUD-086. AUD-110 records missing explicit least-privilege permissions in both GitHub Actions workflows. An initial 16-area requirements-to-code-to-test matrix and detailed first-pass domain mappings for Pages, Nodes, Tools, Calendar/Timetables, Study/Work, Dashboard, Settings, backup, release and authentication/account isolation are recorded in docs/CONTINUOUS_PRODUCT_AUDIT.md; acceptance-level traceability remains incomplete.
- Full-file line-by-line review is complete for the nine unit/domain test files. The 57 E2E declarations, test/emulator scripts, workflows, Playwright configs and primary build/deployment configuration have been inventoried and coverage-reviewed; final line-by-line review of remaining E2E bodies/helpers and script/configuration ranges remains open. Six @phase3 tests remain excluded from standard CI.
- The latest audit-only commits did not run tests, lint, build, emulator checks or browser tests. Do not interpret audit progress as new verification evidence.
- Use docs/CONTINUOUS_PRODUCT_AUDIT.md for the authoritative finding list, evidence, file-review coverage and remaining Phase 0 gaps. Use CURRENT_VERIFICATION.md only for observed test/CI/deployment evidence.


## Current execution boundary — 2026-12-26

Phase 5 is complete on the exact head recorded in CURRENT_VERIFICATION.md. Phase 4 remains parked by product-owner direction; its unrelated shell/navigation work is deferred to Phase 10. Phase 6 database/backend is next. The current Phase 6 source reconnaissance is not runtime verification; no application changes or local test runs have been made in this documentation transition.

## V1 and later acceptance — 2026-12-30

The V1 personal-beta checklist in `docs/RELEASE_V1_2026-12-31.md` is the scoped release gate; complete user journeys on mobile/desktop, test account switching, negative owner access, persistence, retry and no duplicates. Record current SHA, commands, logs and known failures. CI-only evidence does not establish fresh local or production verifications. Future guided experience tests cover optional template setup, source content/license records, playback controls and text/reduced-motion fallbacks;

## Design QA checklist (planned owning phases)

Capture representative real-data screens at 360/390/768/1024/1440 px; inspect 200% zoom and accessible high contrast/reduced motion. Test Button variants with normal, hover, pressed, visible focus, disabled, pending, success/failed retry, long labels and danger confirmation; verify text contrast in effective colors (including alpha and hover), touch sizing and duplicate-submit prevention. Test input/field errors, keyboard and dialog focus, tab/route selection, date navigation, empty/loading/offline states, data table scrolling and textual chart summaries. Guided content needs poster, pause/replay, text/static alternative, reviewed technique and asset license.

## Personal beta regression

Run the existing emulator build and Playwright workflow with demo-focusos only. The new e2e/personal-beta.spec.mjs creates separate disposable accounts at 390 and 1366 CSS pixels. It checks onboarding, optional first Page, Tasks, Calendar, reload and sign-in recovery, Habits, focus pause and completion, measurements and workouts. The phone scenario interrupts the browser network during a measurement transaction and checks that a retry persists one entry. The timer uses a simulated clock. No test requires access to a live account. For manual testing, keep the emulator environment and omit VITE_FOCUSOS_E2E_TESTS.

## V1 release safeguards

`npm test` includes synthetic production environment precedence, invalid target, sender mismatch, test hook and deployment command checks. CI runs the Hosting emulator on port 5000 with demo Auth and Firestore. Use `node scripts/test-hosting-emulator.mjs` for headers and SPA fallback. Set BASE_URL explicitly to http://127.0.0.1:5000 before running the Playwright smoke configuration locally. Without that override the smoke targets the live site. The signed-out check cannot verify real credentials, authenticated persistence or rollback.

The shared-record emulator regression waits for five initial listener callbacks before mutating data. It imports one habit and check-in concurrently into two Pages, then verifies that a third link preserves an intervening rename and archive. The fake Firestore migration suite covers interrupted writes and an unrelated record occupying the deterministic destination.
