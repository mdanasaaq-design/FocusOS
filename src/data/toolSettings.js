import { doc, onSnapshot, serverTimestamp, runTransaction } from "firebase/firestore";
import { db } from "../lib/firebase";
import { TOOL_DEFINITIONS, normalizeToolGlobalConfig } from "../tools/registry.js";

const settingsPath = (uid) => ["users", uid, "config", "tools"];

/** Return validated defaults for every registered tool, including tools without settings. */
export function normalizeUserToolSettings(value = {}) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const global = source.global && typeof source.global === "object" && !Array.isArray(source.global) ? source.global : {};
  return Object.fromEntries(
    TOOL_DEFINITIONS.map((tool) => [tool.key, normalizeToolGlobalConfig(tool.key, global[tool.key])])
  );
}

export function subscribeToolSettings(uid, callback, onError) {
  if (!uid) return () => {};
  return onSnapshot(doc(db, ...settingsPath(uid)), { includeMetadataChanges: true }, (snapshot) => {
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
    callback(normalizeUserToolSettings(snapshot.exists() ? snapshot.data() : {}));
  }, onError);
}

export async function updateToolGlobalConfig(uid, toolKey, config, baseline) {
  if (!uid) throw new Error("updateToolGlobalConfig: uid is required.");
  const normalized = normalizeToolGlobalConfig(toolKey, config);
  if (!baseline) throw new Error("Wait for tool settings to load.");
  const ref = doc(db, ...settingsPath(uid));
  return runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    const current = normalizeUserToolSettings(snapshot.data())[toolKey];
    if (!current) throw new Error("Unknown tool.");
    const matches = expected => Object.keys(current).every(key => expected[key] === current[key]);
    if (matches(normalized)) return;
    if (!matches(baseline)) throw new Error("Defaults changed elsewhere. Discard your draft to load the new defaults.");
    tx.set(ref, {
      global: { [toolKey]: normalized },
      updatedAt: serverTimestamp(),
    }, { merge: true });
  });
}
