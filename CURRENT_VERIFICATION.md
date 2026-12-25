# FocusOS — Current Verification

**Last reconciled:** 2026-12-25  
**Current phase:** Phase 4 — Frontend application foundation (active; exact-head CI in progress)  
**Candidate PR:** [#99](https://github.com/mdanasaaq-design/FocusOS/pull/99)  
**Candidate head:** `5c74cebe6530122c83d84c5c9ec729d7a2327abc`

## Phase 4 candidate verification

The candidate is based directly on Phase 5-complete main SHA `2ba995ce0c31faf5d90b0fa445b6b1b4c434c874`. It preserves Phase 5 AuthProvider, UID isolation, profile error recovery and onboarding changes.

- Initial candidate `755f16d5bab01b642efffd000bdc13f4c222549d`, CI #51761875385: verify job passed; authenticated emulator/browser job was still running at last check.
- Latest candidate `5c74cebe6530122c83d84c5c9ec729d7a2327abc`, CI #51761919759: verify job passed; authenticated emulator/browser job was still running at last check.
- The latest candidate adds explicit logical-start anchoring (`start-0`) to the mobile navigation drawer after the previous Phase 4 test observed the RTL drawer extending beyond the viewport. The RTL browser assertion must pass on the latest exact head before acceptance.
- Phase 4 is **implemented, not yet verified**. Do not merge until latest exact-head CI and diff review pass.

## Previous Phase 4 failure evidence

Stale PR [#97](https://github.com/mdanasaaq-design/FocusOS/pull/97), head `64d11b08c8c9df2ffb59c6a28e9291baff2219d2`, CI #51598480873:
- Verify job passed: install, lint, unit tests and production build.
- All five Firestore emulator regression steps passed.
- Authenticated Playwright failed: 14 passed, 19 failed. Most failures shared a login helper waiting for the Pages link after sign-in; the RTL drawer test measured a right edge of 547.6px instead of the expected 390px.
- The stale branch predates the Phase 5 merge and is not mergeable with current main. It must not be merged or used as the current candidate.
- PR #99 integrates the Phase 4 work over current main, retains Phase 5 profile/auth handling, and anchors the drawer at logical start. These fixes remain pending exact-head browser proof.

## Completed phase evidence

- Phase 0 exit gate accepted 2026-12-21.
- Phase 1 accepted and merged through PR #93.
- Phase 2 accepted and merged through PR #94.
- Phase 3 exact-head CI #51079631267 passed lint, unit/regression, build, five Firestore emulator suites and authenticated browser acceptance (27/27); PR #95 merged, with PR #96 locale-fallback correction.
- Phase 5 exact PR head `6c81a6d5ea135334f05d665eeac769925dab7028`, CI #51607950411: lint, unit tests, production build, five Firestore emulator suites and authenticated Playwright (30/30) passed.
- Phase 5 merge SHA `2ba995ce0c31faf5d90b0fa445b6b1b4c434c874`; post-merge CI #51609864298 and Cloud Smoke #51609864507 passed.

## Deferred repository quality items

The Phase 5 baseline recorded 12 npm audit advisories (3 moderate, 7 high, 2 critical), 23 lint warnings, an existing Vite chunk-size warning and GitHub Actions Node 20/setup-java deprecation notices. These remain tracked for later hardening. Do not introduce unrelated dependency upgrades in Phase 4.

## Local and production

No new local Windows/PowerShell verification is recorded. Local working-tree state is not visible through GitHub. No production deployment, Firestore rules deployment or production-data operation was performed.
