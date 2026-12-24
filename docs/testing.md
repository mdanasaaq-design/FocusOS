# FocusOS — Testing and Verification

**Purpose:** Repeatable local and CI verification instructions. Actual results belong in `CURRENT_VERIFICATION.md`.

## Standard local checks

Run from the repository root on the supported Node.js runtime (`>=22.12.0 <25`; use Node 24):

```powershell
npm ci
npm run lint
npm test
npm run build
```

The `test` script in `package.json` is the authoritative unit/domain regression suite. Do not replace it with a partial list of test files when reporting the project test result.

## Browser and Firebase emulator checks

The authenticated Playwright suite and Firestore emulator regressions are part of the GitHub Actions workflow. CI is the authoritative shared evidence for the exact commit it tests.

The browser suite uses the repository Playwright configuration:

```powershell
npx --yes playwright@1.55.0 test --config=playwright.config.mjs
```

The emulator workflow must use a dedicated demo project and disposable test account/data. Never run destructive E2E scenarios against production user data.

## Current execution boundary — 2026-12-24

Phase 4 is parked; its previous failing browser run is not the active Phase 5 gate. Phase 5 requires focused tests for sign-in, sign-up, sign-out, session restoration, protected routes, UID switching, onboarding retry and password reset. Record exact commit/run evidence in CURRENT_VERIFICATION.md. Unrelated shell/navigation failures remain parked for Phase 10.

## Current verification boundary

- Main baseline: `c1dc9be53ef98b76617a773668d806d283899ca8`; CI run #51349643319 passed.
- Active Phase 4 branch: `phase/4-frontend-application-foundation`, PR #97.
- The signed-out Gate null-profile dereference has a code correction in src/App.jsx (81da9c3).
- Latest exact-head CI #51566042114 passed verify and all Firestore emulator checks; authenticated Playwright failed (13 passed, 20 failed). The common failure is the shared login helper not finding the Pages navigation link after sign-in.
- Phase 4 remains unverified until the browser failure is diagnosed, corrected and the complete exact-head run passes. Main baseline results and a passing verify job do not prove authenticated workflow correctness.

See `CURRENT_VERIFICATION.md` for current run links, exact commits, job outcomes and limitations. See `PROJECT_STATUS.md` for the current blocker and next action.

## Evidence rules

- Record the exact branch and commit SHA for every result.
- Distinguish passed, failed, not run and blocked checks.
- A successful lint, unit suite or build does not establish authenticated workflow correctness.
- A green CI result applies only to the exact commit tested.
- Do not weaken tests, skip failures or change assertions merely to obtain a green run.
- For data lifecycle changes, verify persistence, retry behavior, owner isolation and linked-record integrity.
- For UI changes, verify loading, empty, error and recovery states, keyboard behavior, responsive layouts and browser console output.
- A production deployment requires separate explicit authorization and post-deployment verification. CI is not deployment evidence.
