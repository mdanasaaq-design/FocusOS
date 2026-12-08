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
- Playwright: 50 passed, 1 failed. The Goals progress persistence test expected 5 / 10 pages and observed 0 / 10 pages while saving. This remains open.
- Six @phase3 tests are excluded from the standard CI E2E run.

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

The CI workflow runs authenticated browser and emulator regression coverage. The Phase 3 subset is available through:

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
