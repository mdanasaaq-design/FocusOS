# FocusOS — Approved Technology Stack

> **Current authority — 2026-12-30:** Use `AGENTS.md`, `docs/MASTER_DEVELOPMENT_ROADMAP.md` and `docs/RELEASE_V1_2026-12-31.md` for execution. The product owner has approved an expanded long-term direction: a configurable, cross-life personal operating system, guided experiences, and a permission-controlled Awwab assistant. Keep the existing stack and data. Phases 0–3 and 5 remain accepted; Phase 4 is parked, Phase 6 is next. The December 31 milestone is a conditional personal beta, not full production acceptance. No implementation or deployment is implied by this documentation update.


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

Official Firebase pricing/quota documentation was checked on 2026-12-26. These are published no-cost allowances, not evidence of this project's billing plan or actual usage:

| Service | Published no-cost allowance / threshold | Cost-sensitive caveat |
|---|---|---|
| Cloud Firestore Standard | 1 GiB stored; 50,000 document reads/day; 20,000 writes/day; 20,000 deletes/day; 10 GiB outbound transfer/month | Managed backups, PITR, restore and clone are not included in free usage and require billing. Over-quota use depends on the project's billing plan and region. |
| Firebase Hosting | 10 GB project-level storage and 10 GB/month data transfer | Quotas are project-level. On Spark, exceeding the no-cost limits can disable Hosting until the next period or plan upgrade; Blaze can incur additional charges. |
| Firebase Authentication | Spark no-cost limits include 3,000 Tier 1 DAUs/day and 2 Tier 2 DAUs/day; password-reset email limit is 150/day | New-account creation is limited to 100/hour per IP. Abuse protections and quotas can change. |

- The current Firebase billing plan, usage, region-specific price exposure and budget alerts for `focusos-7cd08` were not accessible through the repository and remain **unverified**. Check Firebase/Google Cloud Console before relying on these allowances.
- The application currently uses client-side JSON export/restore; do not assume it is equivalent to managed Firestore backup. Managed export/import requires the Blaze plan and a Cloud Storage bucket and incurs one document read per exported document. A normal managed export is not a point-in-time snapshot; PITR export can target a whole-minute timestamp within its retention window, but PITR/backup/restore features require billing.
- No paid service, new vendor, additional runtime or new dependency is introduced by this documentation decision.
- Do not enable paid products, change billing, deploy infrastructure or increase production spend without explicit owner approval.

### Official pricing and limits references

- [Cloud Firestore usage and limits](https://firebase.google.com/docs/firestore/quotas)
- [Firebase Hosting usage, quotas and pricing](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Firebase Authentication limits](https://firebase.google.com/docs/auth/limits)
- [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)

## 7. Non-goals

- No stack migration.
- No server framework or custom API layer added speculatively.
- No client-side secrets or service-account credentials.
- No new state-management library without a demonstrated need.
- No new dependency solely to replace an existing working abstraction.

## 8. Source of truth

The actual dependency versions and scripts are in `package.json` and `package-lock.json`. Runtime configuration is in `vite.config.js`, `firebase.json`, `.firebaserc`, `firestore.rules` and the CI workflows. This document records the accepted direction; it does not override those files.

## Planned additive supporting stack — 2026-12-30

Existing React/Vite/Tailwind/Firebase remains approved; package.json and lockfile remain the observed installed dependencies. Future TypeScript is an incremental choice for typed domain/action contracts and testable new modules, not a migration requirement. Prefer CSS and native SVG/WebM for instructional and interface motion; use original/licensed static or optimized assets and accessible text fallback. For graphs use accessible existing rendering first, then evaluate a lightweight chart solution if needed. No new media service or library is installed by this document. PWA (manifest/service worker, trusted-device caching) is planned after core; offline conflict and cache privacy are explicit responsibilities. Awwab: optional Cloudflare Workers AI Free-compatible model and verified token/rate controls behind provider adapter, WebLLM possible local alternative; no paid service or direct frontend provider secret. The Free allocation is bounded, not unlimited; verify actual plan/limits before activation: https://developers.cloudflare.com/workers-ai/platform/pricing/. Firebase AI Logic with unpaid Gemini only for synthetic nonpersonal data under applicable terms: https://ai.google.dev/gemini-api/terms. Playwright/emulator checks remain authoritative; no planned dependency is claimed installed.

## V1 security refresh

The lockfile resolves Firebase 12.19.0, Vite 8.4.6 and React Router DOM 7.18.8 within the existing declared ranges. Firestore has a scoped npm override to @grpc/grpc-js 1.13.7 to resolve the Node audit findings. This exceeds its declared ~1.9.0 range. Retest with every SDK update and remove the override once the upstream range includes a patched version. Both workflows target Node 24.
