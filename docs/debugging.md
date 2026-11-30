# FocusOS — Debugging and Troubleshooting

## First-response procedure

1. Capture exact error text, reproduction steps and browser/terminal evidence.
2. Identify environment (local, emulator, CI or Hosting) and exact commit.
3. Reproduce before editing.
4. Trace UI → application/domain → data layer → Firebase.
5. Check auth state, UID/path, rules, query/index requirements and stored data shape.
6. Form a root-cause hypothesis and smallest safe fix.
7. Add a regression test.
8. Run relevant checks, review diff and update docs.

Never request or publish passwords, ID tokens, service-account keys or private user records.

## Firebase configuration

**Symptoms:** Firebase initialization errors, invalid key/domain, wrong project or missing data.

- Confirm local `.env` was created from `.env.example`.
- Check all required `VITE_FIREBASE_*` values and approved project ID.
- Restart Vite after env changes.
- Inspect `.firebaserc`, `firebase.json` and active CLI project before deployment.
- Do not paste secrets into chat or commit `.env`.

Approved project: `focusos-7cd08`; changing it requires owner approval.

## Firestore permission denied

Check that the user is signed in, the UID matches the `users/{uid}` path, all data remains under that path, and current rules are loaded. Check whether a caller accidentally passes another UID. Do not broaden rules to public access to silence a permission error.

## Emulator connection

Default ports: Auth `9099`, Firestore `8080`. Check port conflicts, emulator startup logs, `VITE_FIREBASE_EMULATORS=true`, and test environment variables `GCLOUD_PROJECT`, `FIREBASE_AUTH_EMULATOR_URL`, `FIRESTORE_EMULATOR_URL`. Use demo project IDs and disposable data only.

## Node/npm and install

CI currently uses Node 24 for primary verification. Check `node --version` and `npm --version`; use `npm ci` to reproduce lockfile installs. Do not delete/regenerate the lockfile as a first step. Treat npm audit warnings and lifecycle-script warnings separately from runtime/test failures.

## Build and lint

For Vite errors, start with the first compiler error and exact file/line. Check JSX, import paths, template delimiters and invalid escapes. Fix the root source error and rerun `npm run build`.

For Oxlint warnings, determine whether they are new or pre-existing; fix real defects without blanket disables. Do not describe warnings as errors unless the command does.

## Auth and profile

Check Firebase target/provider, auth persistence choice, auth-state listener, protected-route gate and profile subscription. Distinguish signed-out from signed-in-with-missing-profile. Do not bypass onboarding or create duplicate profiles without understanding the lifecycle.

## Query and persistence

Check collection path/UID, composite indexes in `firestore.indexes.json`, required ordering fields, legacy `pageId` versus `pageIds`, timestamp types, pagination and Firestore batch limits. For partial lifecycle failure, inspect persisted intermediate state and retry contract; do not blindly repeat destructive operations.

## Playwright/E2E

Reproduce with the same config/browser as CI. Inspect trace, screenshot, console and network. Prefer accessible role/label selectors. Isolate seeded accounts/data. Distinguish app assertion failures from runner/browser installation failures.

## Production-only issues

Do not use production as a debugging sandbox. Record URL, deployed revision/time if known, device/browser, exact flow and whether it works locally/emulated. Check Hosting, Auth and Firestore separately. Do not deploy speculative fixes.

## Bug report template

- Expected / actual behavior:
- Exact error:
- Reproduction steps:
- Environment:
- Branch and commit:
- Route or record family:
- Redacted console/network/terminal evidence:
- Whether data changed or was lost:
- Last known working revision:

For suspected cross-user access, data loss, credential exposure or destructive production behavior, stop feature work and follow `security.md`.
