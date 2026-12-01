// ARC-01 module-identity regression test — run with:
//   node scripts/test-module-identity.mjs
//
// Verifies the Phase 3 primitives (architecture.md §15.6) through the project's
// real Vite SSR module loader:
//   - Firebase: src/lib/firebase.js is a logic-free wrapper over
//     src/infrastructure/firebase/firebase.js, and there is exactly one Firebase
//     initialization implementation, one app, one Auth and one Firestore.
//   - Dates: src/lib/dates.js re-exports src/shared/lib/dates.js (same functions).
//   - Logo: src/components/Logo.jsx re-exports src/shared/ui/Logo.jsx (same component).
//
// Firebase de-duplicates initializeApp() calls that use equal options, so object
// identity alone cannot detect a copied implementation. This test therefore also
// inspects Vite's module graph and the transformed source of every loaded src
// module, and reads the wrapper source from disk.
//
// No network, emulator or Firebase project is used. The values below are fake
// demo values, and emulator connection is deliberately left off.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { deleteApp, getApps } from "firebase/app";

// Resolve project paths from this file, never from the caller's cwd.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configFile = path.join(root, "vite.config.js");
const abs = (rel) => path.join(root, rel);

const FIREBASE_OLD = "src/lib/firebase.js";
const FIREBASE_CANONICAL = "src/infrastructure/firebase/firebase.js";
const DATES_OLD = "src/lib/dates.js";
const DATES_CANONICAL = "src/shared/lib/dates.js";
const LOGO_OLD = "src/components/Logo.jsx";
const LOGO_CANONICAL = "src/shared/ui/Logo.jsx";

// Named exports that existed in dates.js before ARC-01. Additions are allowed;
// removals are not.
const BASELINE_DATE_EXPORTS = [
  "currentStreak", "daysUntil", "formatDate", "getMonthGrid",
  "isSameDay", "last30Days", "timeOfDayGreeting", "todayKey",
];

// Real modules that import Firebase directly; loading them must not create a second app.
const FIREBASE_CONSUMERS = [
  "src/data/pages.js",
  "src/data/nodes.js",
  "src/data/nodeValues.js",
  "src/data/nodeActivity.js",
  "src/data/capabilityActivity.js",
  "src/data/toolSettings.js",
  "src/data/userCapabilities.js",
  "src/data/legacyMigration.js",
  "src/data/export.js",
  "src/lib/data.js",
  "src/lib/auth.jsx",
];

// Source-level markers of a Firebase initialization implementation.
const FIREBASE_INIT_MARKERS = [
  "initializeApp", "getApp(", "getAuth", "initializeAuth", "getFirestore", "initializeFirestore",
  "connectAuthEmulator", "connectFirestoreEmulator", "import.meta.env.VITE_FIREBASE",
];

// Fake values so Auth can be constructed. Emulator connection stays off.
Object.assign(process.env, {
  VITE_FIREBASE_API_KEY: "demo-api-key",
  VITE_FIREBASE_AUTH_DOMAIN: "demo-focusos.firebaseapp.com",
  VITE_FIREBASE_PROJECT_ID: "demo-focusos",
  VITE_FIREBASE_STORAGE_BUCKET: "demo-focusos.appspot.com",
  VITE_FIREBASE_MESSAGING_SENDER_ID: "demo-sender",
  VITE_FIREBASE_APP_ID: "demo-app",
});
delete process.env.VITE_FIREBASE_EMULATORS;

let failures = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) {
    failures++;
    console.error(`FAIL  ${label}\n      expected: ${JSON.stringify(expected)}\n      actual:   ${JSON.stringify(actual)}`);
  } else {
    console.log(`ok    ${label}`);
  }
}
const sorted = (values) => [...values].sort();
const fileOf = (node) => node.file ?? node.id;

// Remove comments so a comment mentioning "initializeApp" is not mistaken for code.
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}

const vite = await createServer({
  configFile,
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const load = (rel) => vite.ssrLoadModule(`/${rel}`);

  // ---- Load every module under test through the real Vite SSR loader --------
  const [fbOld, fbCanonical, datesOld, datesCanonical, logoOld, logoCanonical] = await Promise.all([
    load(FIREBASE_OLD), load(FIREBASE_CANONICAL), load(DATES_OLD), load(DATES_CANONICAL), load(LOGO_OLD), load(LOGO_CANONICAL),
  ]);
  for (const rel of FIREBASE_CONSUMERS) await load(rel);

  // ---- Firebase: export surface and object identity -------------------------
  const fbNames = sorted(Object.keys(fbCanonical));
  check("[REQ] canonical Firebase module exposes auth, db and a default export", ["auth", "db", "default"].every((name) => fbNames.includes(name)), true);
  check("[REQ] old and canonical Firebase paths expose identical export names", sorted(Object.keys(fbOld)), fbNames);
  check("[REQ] default Firebase app is strictly identical across old and canonical paths", fbOld.default === fbCanonical.default && fbCanonical.default !== undefined, true);
  check("[REQ] Auth export is strictly identical across old and canonical paths", fbOld.auth === fbCanonical.auth && fbCanonical.auth !== undefined, true);
  check("[REQ] Firestore export is strictly identical across old and canonical paths", fbOld.db === fbCanonical.db && fbCanonical.db !== undefined, true);

  const apps = getApps();
  check("[REQ] exactly one Firebase app is initialized (after loading old, canonical and every Firebase consumer)", apps.length, 1);
  check("[REQ] the initialized app is the shared default export", apps[0] === fbCanonical.default, true);
  check("[REQ] Auth and Firestore belong to that same app", [fbCanonical.auth.app === fbCanonical.default, fbCanonical.db.app === fbCanonical.default], [true, true]);

  // A real data module resolves the same shared instances.
  const pagesApi = await load("src/data/pages.js");
  check("[REQ] src/data/pages.js loads as a real module without creating a second app", [typeof pagesApi.updatePage, getApps().length], ["function", 1]);

  // ---- Firebase: wrapper contents and Vite module graph ---------------------
  const wrapperSource = stripComments(fs.readFileSync(abs(FIREBASE_OLD), "utf8"));
  check("[REQ] old Firebase wrapper contains no initialization, Auth/Firestore or emulator code", FIREBASE_INIT_MARKERS.filter((marker) => wrapperSource.includes(marker)), []);
  const wrapperStatements = wrapperSource.split(";").map((statement) => statement.trim()).filter(Boolean);
  check(
    "[REQ] old Firebase wrapper consists only of export-from statements",
    wrapperStatements.filter((statement) => !/^export\s+(\*|\{[^}]*\})\s+from\s+["'][^"']+["']$/.test(statement)),
    [],
  );

  const graph = vite.environments.ssr.moduleGraph;
  const oldNodes = [...(graph.getModulesByFile(abs(FIREBASE_OLD)) ?? [])];
  const canonicalNodes = [...(graph.getModulesByFile(abs(FIREBASE_CANONICAL)) ?? [])];
  check("[REQ] Vite graph: old Firebase wrapper imports only the canonical module", oldNodes.map((node) => sorted([...node.importedModules].map(fileOf))), [[abs(FIREBASE_CANONICAL)]]);
  check("[REQ] Vite graph: canonical Firebase file has exactly one module node", canonicalNodes.length, 1);

  // Detect a copied implementation anywhere in src, not only in the wrapper:
  // exactly one loaded src module may contain Firebase initialization code.
  const initializers = [];
  for (const [file, nodes] of graph.fileToModulesMap) {
    if (!file.startsWith(abs("src") + path.sep)) continue;
    const code = [...nodes].map((node) => node.transformResult?.code ?? "").join("\n");
    if (FIREBASE_INIT_MARKERS.some((marker) => code.includes(marker))) initializers.push(path.relative(root, file).split(path.sep).join("/"));
  }
  check("[REQ] exactly one loaded src module contains Firebase initialization code, and it is the canonical file", initializers, [FIREBASE_CANONICAL]);

  // ---- Dates ----------------------------------------------------------------
  const dateNames = sorted(Object.keys(datesCanonical));
  check("[REQ] old and canonical date modules expose identical export names", sorted(Object.keys(datesOld)), dateNames);
  check("[REQ] every pre-ARC-01 date export is still exposed", BASELINE_DATE_EXPORTS.filter((name) => !dateNames.includes(name)), []);
  check("[REQ] every date export resolves to the same function object", dateNames.filter((name) => typeof datesCanonical[name] !== "function" || datesOld[name] !== datesCanonical[name]), []);
  const dateWrapper = stripComments(fs.readFileSync(abs(DATES_OLD), "utf8")).split(";").map((s) => s.trim()).filter(Boolean);
  check("[REQ] old dates path consists only of export-from statements", dateWrapper.filter((s) => !/^export\s+(\*|\{[^}]*\})\s+from\s+["'][^"']+["']$/.test(s)), []);
  check(
    "[REQ] Vite graph: old dates path imports only the canonical module",
    [...(graph.getModulesByFile(abs(DATES_OLD)) ?? [])].map((node) => sorted([...node.importedModules].map(fileOf))),
    [[abs(DATES_CANONICAL)]],
  );

  // ---- Logo -----------------------------------------------------------------
  check("[REQ] old and canonical Logo modules expose the same export names", sorted(Object.keys(logoOld)), sorted(Object.keys(logoCanonical)));
  check("[REQ] old and canonical Logo modules expose the same default component", typeof logoCanonical.default === "function" && logoOld.default === logoCanonical.default, true);
  const logoWrapper = stripComments(fs.readFileSync(abs(LOGO_OLD), "utf8")).split(";").map((s) => s.trim()).filter(Boolean);
  check("[REQ] old Logo path consists only of export-from statements", logoWrapper.filter((s) => !/^export\s+(\*|\{[^}]*\})\s+from\s+["'][^"']+["']$/.test(s)), []);
  check(
    "[REQ] Vite graph: old Logo path imports only the canonical module",
    [...(graph.getModulesByFile(abs(LOGO_OLD)) ?? [])].map((node) => sorted([...node.importedModules].map(fileOf))),
    [[abs(LOGO_CANONICAL)]],
  );
} finally {
  await Promise.all(getApps().map((app) => deleteApp(app)));
  await vite.close();
}

console.log(`\n${failures === 0 ? "ALL PASS" : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);