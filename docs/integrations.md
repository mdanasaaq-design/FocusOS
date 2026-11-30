# FocusOS — Integrations

**Status:** Current integration inventory and rules for future providers.

## Confirmed platform integrations

| System | Role | Evidence |
|---|---|---|
| Firebase Authentication | Email/password identity and auth state | `src/lib/firebase.js`, `src/lib/auth.jsx` |
| Cloud Firestore | Owner-scoped persistence and live subscriptions | `src/data/`, `src/lib/data.js` |
| Firebase Hosting | Serves Vite build from `dist` | `firebase.json`, `package.json` |
| Firebase Emulator Suite | Local/CI Auth and Firestore verification | `firebase.json`, CI workflow |
| GitHub Actions | Lint, tests, build, emulator E2E and cloud smoke | `.github/workflows/` |
| Playwright | Browser regression and smoke tests | `e2e/`, Playwright configs |

The approved Firebase project is `focusos-7cd08`. Do not switch projects without explicit owner approval.

## Current boundaries

The browser app connects directly to Firebase via the Web SDK. Firestore rules authorize access to user-owned documents. The current repository does not establish a custom API gateway, Cloud Functions backend, OAuth provider, webhook receiver or public extension marketplace. A Storage bucket field in client config does not prove Firebase Storage is actively used; verify imports, rules and call sites first.

## Future provider requirements

Any new provider requires an owner-approved use case, official API research, documented data flow/minimization, explicit consent and revocation, trusted secret storage, least-privilege scopes, timeouts/retries/rate-limit handling, idempotency, sync/conflict rules, disconnect/deletion behavior, sandbox tests and operational error handling. Do not add integrations just because an SDK exists.

## Integration lifecycle

1. Research official docs, terms and limits.
2. Write a proposal and threat/data-flow assessment.
3. Define provider-independent domain contracts.
4. Implement a narrow adapter behind a feature/configuration gate.
5. Keep privileged secrets in a trusted environment, never Vite client variables.
6. Test expired credentials, denied scopes, rate limits, outages, retries, duplicate events and disconnect.
7. Document setup, scopes, retention and troubleshooting.
8. Verify production configuration independently of emulator behavior.

Awwab is a separate long-term project/direction. Do not add Awwab services, credentials or collections to FocusOS without a documented integration decision.
