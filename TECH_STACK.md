# FocusOS — Approved Technology Stack

**Last reconciled:** 2026-12-26  
**Repository baseline:** `main` at `c902d0c7ccc6bd89410f7fdfddca53ab865f8923`  
**Decision status:** Existing stack retained; no replacement proposed.

## 1. Runtime and application

| Layer | Approved technology | Repository evidence |
|---|---|---|
| Language/module format | JavaScript, ECMAScript modules | `package.json` |
| UI | React `^19.2.8` | `react`, `react-dom` |
| Build/dev server | Vite `^8.2.2`; React plugin `^6.1.0` | `vite`, `@vitejs/plugin-react` |
| Routing | React Router `^7.18.2` | `react-router-dom` |
| Styling | Tailwind CSS `^3.4.19` + existing CSS conventions | `tailwindcss`, `src/index.css` |
| Icons | lucide-react `^1.35.0` | `lucide-react` |
| Date utilities | date-fns `^4.4.0` plus FocusOS date contracts | `date-fns`, `src/lib/dates.js` |

## 2. Backend and hosting

| Concern | Approved technology | Contract |
|---|---|---|
| Authentication | Firebase `^12.18.0` Authentication | Email/password; owner identity is the Firebase UID |
| Persistence | Firebase `^12.18.0` Cloud Firestore SDK | All user documents remain under `users/{uid}/...` |
| Authorization | Firestore Security Rules | Authenticated UID must equal the path UID; no client-only authorization |
| Hosting | Firebase Hosting | Project `focusos-7cd08`; configured site in `firebase.json` |
| Local integration testing | Firebase Auth and Firestore emulators | Demo project only; explicit emulator flag |

No server-side service or privileged credential is approved for the browser bundle. `VITE_*` values are public build-time Firebase Web configuration only. Service-account keys and server secrets must never be committed or exposed to the client.

## 3. Runtime and CI policy

- Supported Node.js range from `package.json`: `>=22.12.0 <25`.
- GitHub Actions currently verifies with Node.js 24 on Ubuntu 24.04.
- The committed `package-lock.json` is the dependency-resolution source of truth; CI uses `npm ci`.
- Do not upgrade major framework, Firebase, routing, build, or date-library versions as incidental cleanup.
- Keep dependency changes minimal and verify the lockfile, unit tests, emulator tests, authenticated browser tests, lint and production build.

## 4. Verification tooling

- Static analysis: `npm run lint` (oxlint).
- Standard unit/domain/regression suite: `npm test`.
- Production bundle: `npm run build`.
- Firestore/Auth emulator and authenticated browser acceptance: `.github/workflows/ci.yml`.
- Playwright browser configuration: `playwright.config.mjs`.
- Production smoke workflow: `.github/workflows/production-smoke.yml`.

Use the exact scripts in `package.json`; do not invent substitute commands. Emulator suites are distinct from the standard `npm test` script and must be reported separately.

## 5. Selection rationale and alternatives

This is an existing, substantially implemented product. React/Vite/Firebase is already integrated with authentication, Firestore persistence, owner-scoped rules, Hosting, emulator tests, backup/restore and CI. Replacing the stack would add migration risk without an evidenced requirement.

No new framework/database/hosting comparison was commissioned for this pre-implementation reconciliation because no material stack choice is pending. The existing stack is retained by the product owner’s established project direction. Revisit only if a concrete requirement, cost threshold, platform constraint, security finding or operational limitation demonstrates that the current stack is unsuitable.

## 6. Cost and operational constraints

- No paid service, new vendor, additional runtime or new dependency is introduced by this decision.
- Firebase quotas, billing thresholds and actual project consumption must be checked in the Firebase console before any workload expansion or cost-affecting production operation; this document does not assert that production usage is free.
- Do not enable paid products, change billing, deploy infrastructure or increase production spend without explicit owner approval.

## 7. Non-goals

- No stack migration.
- No server framework or custom API layer added speculatively.
- No client-side secrets or service-account credentials.
- No new state-management library without a demonstrated need.
- No new dependency solely to replace an existing working abstraction.

## 8. Source of truth

The actual dependency versions and scripts are in `package.json` and `package-lock.json`. Runtime configuration is in `vite.config.js`, `firebase.json`, `.firebaserc`, `firestore.rules` and the CI workflows. This document records the accepted direction; it does not override those files.
