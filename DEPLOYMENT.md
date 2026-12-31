# ClarityOS — Deployment and Environment Operations

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system with optional guided experiences. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


**Last reconciled:** 2026-12-26  
**Production Firebase project:** `focusos-7cd08`  
**Hosting site:** `clarity-os`
**Hosting URL:** `https://clarity-os.web.app`
**Status:** Production deployment is gated; this document is not deployment authorization.

## 1. Environment configuration

- Repository: `mdanasaaq-design/FocusOS`.
- Firebase project alias `default` maps to `focusos-7cd08` in `.firebaserc`.
- `firebase.json` configures Firestore rules/indexes, Auth/Firestore emulator ports and Hosting site `clarity-os`.
- Browser build configuration uses only public `VITE_FIREBASE_*` Firebase Web configuration values. Never commit service-account keys, private keys or server credentials.
- `.env.example` lists the required variable names without values. Check presence/configuration without printing secret values.
- CI uses Node 24 on Ubuntu 24.04; package engines require Node `>=22.12.0 <25`.

## 2. Local development

Run from the ClarityOS repository root in Windows PowerShell:

```powershell
npm ci
Copy-Item .env.example .env.local
# Populate .env.local with the approved Firebase Web app configuration locally.
npm run dev
```

The Firebase emulator configuration uses Auth on port 9099 and Firestore on port 8080. CI uses the isolated `demo-focusos` project and demo credentials; never point destructive E2E tests at production user data.

## 3. Pre-deployment verification

Use the actual scripts in `package.json`:

```powershell
npm ci
npm run lint
npm test
npm run build
node scripts/check-production-firebase-config.mjs
```

CI additionally runs Firestore owner-only rules, backup/restore, Node path-repair, Page lifecycle and shared-record emulator regressions, then authenticated Playwright. See `.github/workflows/ci.yml` and `docs/testing.md`.

A green build or CI run is not proof of deployed production behavior. Verify the exact source SHA, target Firebase project, rules/indexes, Auth, persisted user workflows and logs after any authorized deployment.

## 4. Current production deployment blockers

Do not deploy until these tracked issues are corrected and verified:

- **AUD-060** uses Vite production mode. Verify the effective Web app values against the Firebase Console in the approved release environment. The local check validates format and consistency only. Leave VITE_FOCUSOS_E2E_TESTS unset and disable emulators. Never publish a demo build.
- **AUD-079** pins the CLI project to focusos-7cd08 and Hosting site to clarity-os. Verify the release commit and clean build before approval.
- **AUD-103** requires the deployed headers, SPA fallback and browser smoke to pass. The stricter smoke can fail against the previous hosted release until rollout. Treat that as an open gate.
- Verify rules/index provenance, source SHA, backup/recovery and rollback behavior under Phase 11.

The Firebase project and Hosting site have distinct identifiers. Do not rely on a developer's active Firebase CLI alias as the production target.

## 5. Authorized deployment commands

The following commands describe the intended explicit target only. They must not be run until the blockers above are resolved and the product owner authorizes production deployment.

```powershell
# Hosting only; use only after the production preflight and owner approval.
npm run deploy:hosting

# Firestore rules/indexes are separate production changes and require their own review and explicit approval.
firebase deploy --only firestore:rules,firestore:indexes --project focusos-7cd08
```

Use the checked script only after sign-off. Never bypass preflight with a raw Hosting command. Do not deploy Firestore rules or indexes as a side effect of a Hosting release.

## 6. Rollback and recovery

For the first clarity-os release there may be no previous version on that site. Keep both older sites intact. Record the verified working fallback URL before rollout. If validation fails, pause the cutover and direct users to that URL. Hosting release history is site-specific. Verify the new hostname in Authentication authorized domains, check redirect flows and expect a fresh browser sign-in. The project, registered Web app and Firestore data stay unchanged.

- Preserve the previously deployed Hosting release until the new release passes smoke checks.
- Confirm the Firebase Hosting rollback procedure and previous release identity in the Firebase console before any production release; a tested automated rollback command is not currently recorded.
- Preserve Firestore data. Do not attempt to roll back schema/data by deleting collections or reversing a migration without a verified additive recovery plan.
- Backups must pass the current manifest, Timestamp, consistency and restore acceptance criteria before being relied on for release recovery.
- Record exact source SHA, Firebase project, Hosting release, rules/index versions, verification results and rollback decision in `CURRENT_VERIFICATION.md`.

## 7. Cost and quota monitoring

Published Firebase no-cost allowances checked 2026-12-26:
- Firestore Standard: 1 GiB storage, 50,000 reads/day, 20,000 writes/day, 20,000 deletes/day and 10 GiB outbound transfer/month.
- Hosting: 10 GB storage and 10 GB/month data transfer at no cost; quotas are project-level.
- Firebase Authentication Spark: 3,000 Tier 1 DAUs/day and 2 Tier 2 DAUs/day; password-reset email limit is 150/day; account creation is limited to 100/hour per IP.

These published quotas do not establish the current billing plan or consumption of `focusos-7cd08`. Verify the project plan, region, usage dashboard and budget alerts before release. Firestore managed export/import requires Blaze and a Cloud Storage bucket and incurs one read per exported document. A normal managed export is not an exact snapshot; PITR export can target a whole-minute timestamp within the retention window, but PITR/backup/restore features require billing. The current repository does not configure or verify a Cloud Storage backup bucket. The in-app JSON backup is a separate mechanism.

Official references:
- [Firestore quotas](https://firebase.google.com/docs/firestore/quotas)
- [Hosting quotas and pricing](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Authentication limits](https://firebase.google.com/docs/auth/limits)
- [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)

## 8. Current evidence

As of 2026-12-26, no production Hosting deployment, Firestore rules/index deployment or production-data operation was performed in this documentation transition. Latest main CI evidence is recorded in `CURRENT_VERIFICATION.md`; it is not production deployment evidence.

## December 31 beta versus future production

V1 is a conditional personal candidate with current verified daily-use workflows. Follow `docs/RELEASE_V1_2026-12-31.md`: isolated emulators/staging, test accounts, exact candidate CI, feature limitations, no release if a must-have safety gate fails. The date is not deployment permission. Production AUD-060/079/103 and applicable Phase 11 release gates remain; no hosting/rules/indexes upload, production data or billing change without explicit owner approval and recorded target/rollback. Guided media and PWA later require separate scope, origin/privacy/asset quotas and a verified fallback; do not create a new storage bucket, Worker or paid plan as part of this docs update.

## Release identity and rollback evidence

Start from a clean checkout of the approved commit with npm ci. Record the previous Hosting release ID and confirm rollback access in Firebase Console. Save the approved Web app ID reference and compare the deployed rules and index definitions with the reviewed sources. A source digest alone cannot prove the deployed state.

The Hosting script invokes scripts/build-release.mjs. It checks the effective environment, builds from a clean commit and writes release.json with the Git SHA, project and index.html SHA-256. Record the build output, including rules and index source digests, with the Hosting release ID. The index digest covers the HTML entry point referencing Vite assets. It does not independently attest every asset.

After authorized rollout, dispatch ClarityOS Cloud Smoke Tests with the full approved release_sha. Compare the printed index digest with the served release.json. Scheduled and push checks only assess health. In PR CI the expected SHA is the GitHub merge test commit used by checkout. If the release identity, headers, startup, sign-in or non-destructive persistence checks fail, stop rollout. With rollback authorization, open Hosting release history, select the recorded previous version if available on this site, roll back and verify that version again. Keep data and rules untouched. Record both release IDs, times, outcomes and any recovery actions.
