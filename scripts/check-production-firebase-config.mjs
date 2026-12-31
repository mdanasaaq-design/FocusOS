import { loadEnv } from "vite";
import { readFileSync } from "node:fs";

const project = "focusos-7cd08";
const env = loadEnv("production", process.cwd(), "VITE_");
const { hosting } = JSON.parse(readFileSync("firebase.json", "utf8"));
const checks = {
  API_KEY: /^AIzaSy[\w-]{33}$/,
  AUTH_DOMAIN: /^focusos-7cd08\.firebaseapp\.com$/,
  PROJECT_ID: /^focusos-7cd08$/,
  STORAGE_BUCKET: /^focusos-7cd08\.(appspot\.com|firebasestorage\.app)$/,
  MESSAGING_SENDER_ID: /^\d+$/,
  APP_ID: /^1:\d+:web:[a-f0-9]+$/i,
  EMULATORS: /^(false)?$/,
};

const invalid = Object.entries(checks)
  .filter(([key, pattern]) => !pattern.test(env["VITE_FIREBASE_" + key] ?? ""))
  .map(([key]) => "VITE_FIREBASE_" + key);
if (env.VITE_FIREBASE_APP_ID?.split(":")[1] !== env.VITE_FIREBASE_MESSAGING_SENDER_ID) {
  invalid.push("app/sender mismatch");
}
if (env.VITE_FOCUSOS_E2E_TESTS) invalid.push("VITE_FOCUSOS_E2E_TESTS");
if (hosting?.site !== project || hosting.public !== "dist") invalid.push("Hosting target");
if (invalid.length) {
  console.error("Production deployment blocked. Check", invalid.join(", "));
  process.exit(1);
}
console.log("Production configuration shape and target checked. Verify Web app ownership separately.");
