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

## Current verification boundary

- Main baseline: `c1dc9be53ef98b76617a773668d806d283899ca8`; CI run #51349643319 passed.
- Active Phase 4 branch: `phase/4-frontend-application-foundation`, PR #97.
- A signed-out Gate null-profile dereference was identified from the Playwright trace and fixed in `src/App.jsx` (application-code commit `81da9c3`).
- CI run #51565217554 passed the verify job; Firestore emulator and authenticated browser checks are in progress.
- Phase 4 remains unverified until the full emulator/E2E job passes. Do not treat main baseline results or the passing verify job as proof of authenticated workflow correctness.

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
