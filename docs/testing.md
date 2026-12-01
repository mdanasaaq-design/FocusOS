# FocusOS — Testing Strategy

## Goals

Protect user data, hierarchy invariants, authentication boundaries, shared-record behavior and user-visible workflows. A test proves only the behavior it covers.

## Test layers

| Layer | Location/command | Coverage |
|---|---|---|
| Unit/domain/contract | `npm test` | Preferences/date, planning, registries, Node validation and progress, Page/Node trees and lifecycle contracts |
| Lint | `npm run lint` | Oxlint diagnostics |
| Build | `npm run build` | Vite production compilation |
| Firestore rules | `scripts/test-firestore-rules.mjs` | Owner access, cross-user denial, unauthenticated denial against emulator |
| Data-layer emulator | `scripts/test-pageLifecycle-emulator.mjs`, `scripts/test-nodePathRepair-emulator.mjs` | Real emulator persistence, failure/retry and data preservation |
| Browser E2E | `e2e/focusos.spec.mjs` via CI | Authenticated browser workflows and regressions |
| Production smoke | `playwright.smoke.config.mjs` and `production-smoke.yml` | Configured assertions against existing Hosting URL; it does not deploy |

The `npm test` script does not start Firebase emulators or Playwright by itself.

## Standard local checks

CI currently uses Node 24 for primary verification:

```bash
npm ci
npm run lint
npm test
npm run build
```

For documentation-only changes, inspect links/diff and rely on PR CI as appropriate; do not claim app tests ran if they did not.

## Emulator and browser coverage

Follow `.github/workflows/ci.yml` for the exact Auth/Firestore emulator startup, test account seed and browser sequence. Use disposable test accounts/data; never run destructive E2E against real user data or production.

For relevant UI/data changes, cover:
- protected direct navigation, sign-in, logout and re-login;
- Page create/move/trash/restore/permanent deletion;
- nested Page/Node relationships and Node path repair;
- same-record behavior across standalone and Page views;
- preservation of unrelated records, fields and associations;
- validation, loading, empty and failure states;
- keyboard and responsive behavior for UI changes.

## Data-integrity matrix

Test owner/non-owner/unauthenticated access, missing/null/malformed/legacy shapes, empty/populated collections, duplicate/surviving associations, missing parents/cycles, pagination, batch boundaries, injected partial failure/retry, idempotency and preservation of unrelated data.

## CI interpretation

- `verify`: install, lint, unit/domain tests and build.
- `e2e`: emulator-backed browser/rules coverage.
- Cloud Smoke builds current source and tests the configured existing Hosting URL. It is not deployment and does not establish which source SHA is live.
- Green CI does not prove production rules, all account workflows, mobile/accessibility readiness, backups or deployment provenance.

Record exact commit, workflow run, jobs, warnings and skipped checks in `CURRENT_VERIFICATION.md`. Never weaken assertions or suppress warnings just to obtain a green run.

## Completion

A code task is verified when scoped tests pass, failures are fixed or reported, the build succeeds where applicable, the diff is reviewed and docs reflect observed evidence. Production release requires separate deployment and smoke evidence.
