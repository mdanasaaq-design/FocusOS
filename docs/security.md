# FocusOS — Authentication and Security

**Status:** Repository implementation and requirements reference. This is not a penetration-test report or security certification.

## Security model

FocusOS currently targets a single owner account. Firebase Authentication establishes identity; Firestore Security Rules enforce access to that owner's data subtree. The core invariant is:

```text
request.auth != null && request.auth.uid == uid
```

All application-owned documents must be beneath `users/{uid}/...`. Never rely on UI visibility or route guards as authorization.

## Authentication implementation

In `src/lib/auth.jsx`, the current app supports Firebase email/password account creation, sign-in, sign-out, auth-state observation through `onAuthStateChanged`, and local/session persistence selection. `src/app/App.jsx` gates the application based on auth state and profile subscription.

Do not assume password reset, MFA, enforced email verification, social login, account deletion, recovery workflows or server-side sessions exist unless confirmed in source and tested.

## Firestore rules

Current `firestore.rules` uses a recursive match for `users/{uid}/{document=**}` and permits reads/writes only when the request is authenticated and UID matches the path. Preserve this boundary:
- no broad public read/write rules;
- no user data moved to unscoped top-level collections;
- every new collection/subcollection remains under the owner path;
- emulator tests cover owner access, cross-user denial and unauthenticated denial.

The current rule is owner-scoped but does not implement detailed field-level schema validation. Add validation when required by the domain contract without weakening owner isolation.

## Client configuration and secrets

Firebase browser config is loaded from `VITE_FIREBASE_*`. These are client configuration values, not privileged server credentials. Vite exposes `VITE_*` values in the client bundle. Never place service-account JSON, Admin SDK credentials, OAuth client secrets, signing keys or privileged API keys there. Keep real `.env` files out of Git; commit placeholders only. Do not put passwords, tokens, private records or full auth payloads in logs or docs.

## Trusted boundaries and user data

The browser is an untrusted client. Privileged future operations require a trusted server environment with verified identity and least privilege. Do not execute arbitrary code from user-defined capability configuration. Treat imports, URLs and user-generated values as untrusted.

Preserve history; make destructive actions explicit; use opt-in, additive migrations; never migrate automatically at login/startup; use disposable emulator data for destructive E2E.

## Security verification

The repository includes `scripts/test-firestore-rules.mjs`; CI starts Firebase Auth and Firestore emulators. Security-sensitive changes must test:
1. authenticated owner can access own subtree;
2. the same identity cannot access another UID's subtree;
3. unauthenticated requests are denied;
4. sign-out and protected direct navigation behave correctly;
5. re-login/account switching does not retain the previous user's subscriptions/data.

## Incident response

For suspected credential/data exposure: stop sharing the value, revoke/rotate it with the provider, inspect relevant history/logs/configuration, remove active exposure, coordinate any history rewrite, assess impact and record remediation without reproducing the secret. Do not claim resolution until invalidation and exposure review are complete.

## Release checklist

- [ ] Firestore rules reviewed and emulator-tested.
- [ ] No secrets/private user data in tracked files, artifacts or logs.
- [ ] Auth and protected-route behavior checked.
- [ ] Cross-user access denied.
- [ ] New collections remain owner-scoped.
- [ ] Destructive flows preserve unrelated data and have recovery behavior.
- [ ] Production rules/configuration deployment is separately verified when changed.
