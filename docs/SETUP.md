# FocusOS — Local Setup Guide

## Prerequisites

- Git.
- Node.js 24 (primary CI version) and npm.
- Firebase web-app configuration authorized for FocusOS.
- Optional emulator/browser verification: Java 21, Firebase CLI and Playwright browser dependencies. CI workflow is the reference for exact versions.

## Clone and install

```bash
git clone https://github.com/mdanasaaq-design/FocusOS.git
cd FocusOS
npm ci
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## Configure Firebase

Populate local `.env` using the approved Firebase web app configuration:

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

The approved project is `focusos-7cd08`. Do not change it without explicit owner approval. These are browser configuration values, not a place for service-account credentials or privileged secrets. Never commit `.env`.

## Run the app

```bash
npm run dev
```

Open the Vite URL and sign in with an authorized development account. Do not use a production account for destructive test flows.

## Standard checks

```bash
npm run lint
npm test
npm run build
```

The npm test script runs Node unit/domain/contract tests; it does not start emulators or Playwright.

## Firebase emulators

Auth uses port `9099`, Firestore uses port `8080`:

```bash
npx --yes firebase-tools@15.2.0 emulators:start --only auth,firestore --project demo-focusos
```

Build the app with emulator mode enabled:

```bash
VITE_FIREBASE_API_KEY=demo-api-key VITE_FIREBASE_AUTH_DOMAIN=demo-focusos.firebaseapp.com VITE_FIREBASE_PROJECT_ID=demo-focusos VITE_FIREBASE_STORAGE_BUCKET=demo-focusos.appspot.com VITE_FIREBASE_MESSAGING_SENDER_ID=demo-sender VITE_FIREBASE_APP_ID=demo-app VITE_FIREBASE_EMULATORS=true npm run build
```

PowerShell:

```powershell
$env:VITE_FIREBASE_API_KEY="demo-api-key"
$env:VITE_FIREBASE_AUTH_DOMAIN="demo-focusos.firebaseapp.com"
$env:VITE_FIREBASE_PROJECT_ID="demo-focusos"
$env:VITE_FIREBASE_STORAGE_BUCKET="demo-focusos.appspot.com"
$env:VITE_FIREBASE_MESSAGING_SENDER_ID="demo-sender"
$env:VITE_FIREBASE_APP_ID="demo-app"
$env:VITE_FIREBASE_EMULATORS="true"
npm run build
```

Use `.github/workflows/ci.yml` for the full emulator seed, rules and Playwright sequence. Use disposable emulator data only.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | Oxlint |
| `npm test` | Unit/domain/contract tests |
| `npm run build` | Production bundle |
| `npm run preview` | Preview built bundle |
| `npm run deploy:hosting` | Production preflight, build and Hosting deploy; only with explicit deployment authorization |

See `debugging.md` for troubleshooting. A local build does not deploy the application.
