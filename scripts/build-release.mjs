import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "vite";
import { loadEnv } from "vite";

const demo = process.argv[2] === "--demo";
if (demo) {
  const env = loadEnv("production", process.cwd(), "VITE_");
  if (env.VITE_FIREBASE_PROJECT_ID !== "demo-focusos" || env.VITE_FIREBASE_EMULATORS !== "true") {
    throw new Error("Demo build requires the isolated emulator project.");
  }
} else {
  await import("./check-production-firebase-config.mjs");
}

function cleanCommit() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("status", "--porcelain")) throw new Error("Release build requires a clean checkout.");
  return git("rev-parse", "--verify", "HEAD");
}

const commit = cleanCommit();
await build({ mode: "production", build: { emptyOutDir: true } });
if (cleanCommit() !== commit) throw new Error("Source changed during build.");
const digest = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const release = {
  commit,
  site: demo ? "localhost" : "clarity-os",
  project: demo ? "demo-focusos" : "focusos-7cd08",
  indexSha256: digest("dist/index.html"),
};
writeFileSync("dist/release.json", JSON.stringify(release) + "\n");
console.log("Record before rollout", { ...release, rulesSource: digest("firestore.rules"), indexesSource: digest("firestore.indexes.json") });
