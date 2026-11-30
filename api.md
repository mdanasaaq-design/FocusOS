# FocusOS — Application API and Contracts

**Status:** Internal application API reference. No public HTTP/REST API or third-party developer API is established by the current repository.

## Architecture boundary

The current product is a React + Vite SPA using Firebase Authentication and Cloud Firestore directly from the browser through the Firebase Web SDK. The layers are:

1. React routes/components: `src/pages/`, `src/components/`.
2. Multi-step application orchestration: `src/application/`.
3. Pure domain rules: `src/domain/`.
4. Persistence: `src/data/` and `src/lib/data.js`.
5. Firebase initialization: `src/lib/firebase.js`.
6. Authorization: `firestore.rules`.

There is no confirmed Express service, Next.js API route, Cloud Functions endpoint or custom backend in the current repository tree.

## Module responsibilities

| Module | Contract |
|---|---|
| `src/lib/auth.jsx` | Auth context, email/password sign-in and account creation, sign-out, persistence selection |
| `src/lib/firebase.js` | Firebase Auth/Firestore clients and optional emulator connections |
| `src/lib/data.js` | Shared profile and legacy/specialist data helpers |
| `src/data/pages.js` | Page persistence, configuration, hierarchy and lifecycle |
| `src/application/pageLifecycle.js` | Multi-step safe Page lifecycle orchestration |
| `src/domain/pageLifecycle.js` | Pure lifecycle planning/validation |
| `src/data/nodes.js` | Node persistence, hierarchy and path repair |
| `src/domain/nodeTree.js` | Pure Node hierarchy invariants |
| `src/data/nodeValues.js`, `nodeActivity.js` | Node values and history |
| `src/data/userCapabilities.js` | User-created capability definitions |
| `src/data/toolSettings.js` | Global tool configuration |
| `src/tools/registry.js` | Controlled tool definitions, view surfaces and config schemas |
| `src/modules/registry.js` | Controlled application module and Node namespace identifiers |

This map is not proof every helper is used by every screen. Inspect call sites before changing interfaces.

## Contract conventions

- Pass the authenticated Firebase UID explicitly to user-scoped persistence functions.
- Keep path construction inside the relevant data module.
- Validate input and domain invariants before writes.
- Keep Firestore reads/writes in data modules and multi-step workflows in application modules.
- Keep pure algorithms outside React components.
- Return promises and surface failures; do not turn failed writes into apparent success.
- Return unsubscribe functions from live subscriptions and clean them up.
- Preserve stable IDs and separate record properties from view configuration.

## Errors

Callers must retain user input, show useful non-sensitive errors, avoid blindly retrying non-idempotent writes, and distinguish validation, permission, missing-document, network and conflict failures. Do not expose raw auth tokens or private Firebase payloads.

## Adding an API

Search for an existing equivalent; define arguments, return value, errors, side effects and authorization assumptions; put logic in the correct layer; add tests; update `architecture.md`, `database.md` and this contract.

A future public API/webhook/OAuth service requires an approved design for identity, authorization, rate limits, validation, idempotency, versioning, audit logging, abuse controls and operational ownership. Never put privileged credentials in browser-exposed `VITE_*` variables.
