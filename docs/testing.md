# FocusOS — Testing and Verification

## Current branch verification correction — 2026-12-06

- CI #1226 on PR #91 head `05d2fef` passed install, lint, unit/domain tests, build and all Firestore emulator checks, but Playwright failed before login because the application displayed its Startup error screen.
- The trace identifies `TypeError: ie is not a constructor` in a generated Firebase core chunk. The cause was custom splitting of Firebase internal packages in `vite.config.js`, not an Auth emulator seed or Sign in locator issue.
- Commit `f950a7350e375a5d8548090c4ae7c96cf21d3b20` restores Vite's default chunking. CI #1227 is the verification gate for this correction; until it passes, browser behavior on the current branch is unverified.
- **Phase sequencing:** complete Phase 2 (2A → 2B → 2C → 2D) before beginning Phase 3 implementation. Do not run the phases in parallel. Existing Phase 3 changes in the integration branch are frozen.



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

Browser regression coverage includes authentication/session restoration, Page/Node/Tool workflows, shared-record identity, Node schema/capability/progress/archive persistence, Page- and Node-associated Calendar events, recurrence, Focus pause/resume/reset/break transitions, Habit/Goal/Fitness workflows, responsive behavior at 320/375/768/1280px, and selected accessibility/error states. Add tests beside each feature slice rather than postponing all reliability coverage to Phase 3.

Firebase Auth and Firestore Emulator tests must use disposable accounts and synthetic records. Never point automated destructive tests at production users or the production Firestore database.

## Evidence and reporting rules

- Record command, environment, exact commit, result, and scope/limitations in `CURRENT_VERIFICATION.md`.
- A unit/domain test does not prove browser behavior; a browser test does not prove emulator rules unless it actually exercises them.
- A green CI or Cloud Smoke run does not prove which source SHA or Firestore rules are deployed.
- Do not claim an acceptance package is complete until every checklist item has relevant evidence.
- Do not deploy Hosting, deploy Firestore rules, migrate data, or run destructive production operations without explicit owner approval.

## Useful focused checks

When changing a domain contract, add a deterministic test under `tests/` or `scripts/` and include it in the standard `npm test` command where appropriate. For Firestore write/retry, owner isolation, backup/restore, and hierarchy changes, add emulator-backed tests in addition to pure helper tests. For user-facing workflows, add authenticated Playwright coverage for create/edit/archive, validation/error handling, refresh/re-login persistence, and shared-view consistency.


## Latest Phase 2/3 integration evidence

- Exact PR #91 head: `1def93fd0f6fd8ee0869f71e581a804ed5b41749`.
- CI run [#47491124647](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47491124647): verify passed (`npm ci`, lint, unit/domain tests, production build); emulator/browser job passed owner-only rules, backup/restore, Node path repair, Page lifecycle and shared-record regressions.
- Authenticated Playwright suite: **42 passed**. This includes Node custom schema/required-field/capability configuration/progress persistence and archive restore, Calendar Page+Node event associations, standalone Tool launcher routing, Focus timer transitions, and responsive primary surfaces at four viewport widths.
- Build baseline from this run: auth chunk 553.52 kB minified / 162.27 kB gzip; Vite reports the >500 kB chunk warning. Record this as a measured baseline, not as proof that the bottleneck has been optimized.

## Latest PR #91 verification — 2026-12-05

- CI [#47538792879](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47538792879) passed verify, all five Firestore Emulator regressions and Playwright **46/46**. It includes malformed timetable normalization and stable-ID Focus retry coverage.
- CI [#47539522208](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47539522208) passed verify, all five emulator regressions and Playwright **46/46**. Lint reported 17 warnings and 0 errors; the Node Detail capability configuration test now verifies the saved view after reload.
- CI [#47538555091](https://github.com/mdanasaaq-design/FocusOS/actions/runs/47538555091) passed verify, all five emulator regressions and Playwright **46/46**, including Sidebar Page-navigation error feedback and retry.
- Node archive safety is being added: archiving a Node with active descendants is rejected; descendants can be archived independently and restored independently. CI #475405 passed verify and all five emulator regressions but reported 45/47 browser tests due to selection timing and a global Restore locator. Both test issues are corrected; CI #475412/#475413 are verifying the updates.
- The current CI audit still reports four high production dependency vulnerabilities through the pinned gRPC dependency chain. No semver-major Firebase downgrade or force fix has been applied.
- Phase estimates remain Phase 2 **44%** and Phase 3 **18%** until their remaining package acceptance gates are completed.