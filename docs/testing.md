# FocusOS — Testing and Verification

## Required local checks

Run from a clean checkout on the intended branch using the Node version declared by the repository/CI:

```bash
npm ci
npm run lint
npm test
npm run build
```

- `npm ci` verifies the committed lockfile install.
- `npm run lint` runs Oxlint. Warnings must be reviewed and classified; do not treat a zero-error exit as proof that warnings are harmless.
- `npm test` runs the configured domain, data-contract and regression test groups, including the habit cadence/streak tests.
- `npm run build` verifies the production Vite build. Record bundle-size warnings and compare them against a measured baseline before optimizing.

## CI and browser/emulator checks

The FocusOS CI workflow is the authoritative automated integration gate for pull requests. It runs the verify job and authenticated browser/emulator regression coverage. Record the exact commit SHA and workflow run; never attribute a run to a different commit or infer production deployment from a green CI run.

Browser regression coverage includes authentication/session restoration, Page/Node/Tool workflows, shared-record identity, Calendar recurrence and persistence, Focus session completion, Habit/Goal/Fitness workflows, responsive behavior, and selected accessibility/error states. Add tests beside each feature slice rather than postponing all reliability coverage to Phase 3.

Firebase Auth and Firestore Emulator tests must use disposable accounts and synthetic records. Never point automated destructive tests at production users or the production Firestore database.

## Evidence and reporting rules

- Record command, environment, exact commit, result, and scope/limitations in `CURRENT_VERIFICATION.md`.
- A unit/domain test does not prove browser behavior; a browser test does not prove emulator rules unless it actually exercises them.
- A green CI or Cloud Smoke run does not prove which source SHA or Firestore rules are deployed.
- Do not claim an acceptance package is complete until every checklist item has relevant evidence.
- Do not deploy Hosting, deploy Firestore rules, migrate data, or run destructive production operations without explicit owner approval.

## Useful focused checks

When changing a domain contract, add a deterministic test under `tests/` or `scripts/` and include it in the standard `npm test` command where appropriate. For Firestore write/retry, owner isolation, backup/restore, and hierarchy changes, add emulator-backed tests in addition to pure helper tests. For user-facing workflows, add authenticated Playwright coverage for create/edit/archive, validation/error handling, refresh/re-login persistence, and shared-view consistency.
