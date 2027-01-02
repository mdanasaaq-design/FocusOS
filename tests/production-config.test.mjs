import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const cwd = mkdtempSync(join(tmpdir(), "focus-config-"));
const write = (name, text) => writeFileSync(join(cwd, name), text);
const check = (success, env = {}) => {
  const result = spawnSync(process.execPath, [resolve("scripts/check-production-firebase-config.mjs")],
    { cwd, env, encoding: "utf8" });
  assert.equal(result.status, success ? 0 : 1, result.stderr);
  assert.doesNotMatch(result.stderr + result.stdout, /synthetic-private-value/);
};
try {
  const { hosting } = JSON.parse(readFileSync("firebase.json"));
  assert.equal(hosting.site, "clarity-os");
  write("firebase.json", JSON.stringify({ hosting }));
  check(false);
  write(".env", [
    "VITE_FIREBASE_API_KEY=AIzaSy" + "x".repeat(33),
    "VITE_FIREBASE_PROJECT_ID=demo-focusos",
    "VITE_FIREBASE_AUTH_DOMAIN=focusos-7cd08.firebaseapp.com",
    "VITE_FIREBASE_STORAGE_BUCKET=focusos-7cd08.appspot.com",
    "VITE_FIREBASE_MESSAGING_SENDER_ID=123",
    "VITE_FIREBASE_APP_ID=1:123:web:abc",
  ].join("\n"));
  write(".env.local", "VITE_FIREBASE_EMULATORS=true");
  write(".env.production", "VITE_FIREBASE_PROJECT_ID=focusos-7cd08\nVITE_FIREBASE_EMULATORS=false");
  check(true);
  write(".env.production.local", "VITE_FIREBASE_EMULATORS=true");
  check(false);
  const clean = { VITE_FIREBASE_EMULATORS: "false" };
  check(true, clean);
  check(false, { ...clean, VITE_FOCUSOS_E2E_TESTS: "false" });
  for (const key of ["PROJECT_ID", "API_KEY", "AUTH_DOMAIN", "STORAGE_BUCKET", "APP_ID", "MESSAGING_SENDER_ID"]) {
    check(false, { ...clean, ["VITE_FIREBASE_" + key]: "synthetic-private-value" });
  }
  check(false, { ...clean, VITE_FIREBASE_MESSAGING_SENDER_ID: "124" });
  write("firebase.json", JSON.stringify({ hosting: { ...hosting, site: "focusos-7cd08" } }));
  check(false, clean);
  const command = JSON.parse(readFileSync("package.json")).scripts["deploy:hosting"];
  assert.equal(command, "node scripts/build-release.mjs && firebase deploy --only hosting --project focusos-7cd08");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
