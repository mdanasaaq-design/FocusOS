import { validateFieldSchema } from "./nodeValidation.js";
// FocusOS — User-created capability data layer
// =====================================================================
// Stores capability definitions created by the user. Built-in capabilities
// remain in modules/capabilities.js; these definitions extend the same
// capability concept without becoming hard-coded product features.

import { collection, runTransaction, doc, getDoc, updateDoc, onSnapshot, query, orderBy, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export const USER_CAPABILITY_PREFIX = "custom:";

export const userCapabilityKey = (capabilityId) => `${USER_CAPABILITY_PREFIX}${capabilityId}`;

export const isUserCapabilityKey = (key) =>
  typeof key === "string" && key.startsWith(USER_CAPABILITY_PREFIX) && key.length > USER_CAPABILITY_PREFIX.length;

export const userCapabilityIdFromKey = (key) =>
  isUserCapabilityKey(key) ? key.slice(USER_CAPABILITY_PREFIX.length) : null;

const capabilitiesPath = (uid, ...segments) => ["users", uid, "capabilities", ...segments];

export async function addUserCapability(uid, { capabilityId = crypto.randomUUID(), name, description = "", fields = [], config = {} }) {
  if (!uid) throw new Error("addUserCapability: uid is required.");
  if (typeof name !== "string" || !name.trim()) throw new Error("addUserCapability: name is required.");

  if (!/^[A-Za-z0-9_-]{1,128}$/.test(capabilityId)) throw new Error("Invalid capability ID.");
  const ref = doc(db, ...capabilitiesPath(uid, capabilityId));
  const payload = {
    name: name.trim(),
    description: typeof description === "string" ? description.trim() : "",
    fields: validateFieldSchema(fields),
    config: config && typeof config === "object" && !Array.isArray(config) ? config : {},
    archived: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await runTransaction(db, async tx => {
    if (!(await tx.get(ref)).exists()) tx.set(ref, payload);
  });
  return ref;
}

export async function getUserCapability(uid, capabilityId) {
  if (!uid || !capabilityId) throw new Error("getUserCapability: uid and capabilityId are required.");
  const snap = await getDoc(doc(db, ...capabilitiesPath(uid, capabilityId)));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateUserCapability(uid, capabilityId, data) {
  if (!uid || !capabilityId) throw new Error("updateUserCapability: uid and capabilityId are required.");
  const patch = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) throw new Error("Capability name is required.");
    patch.name = data.name.trim();
  }
  if (data.description !== undefined) patch.description = String(data.description).trim();
  if (data.fields !== undefined) patch.fields = validateFieldSchema(data.fields);
  if (data.config !== undefined) patch.config = data.config && typeof data.config === "object" && !Array.isArray(data.config) ? data.config : {};
  if (data.archived !== undefined) patch.archived = data.archived === true;
  return updateDoc(doc(db, ...capabilitiesPath(uid, capabilityId)), patch);
}

export function subscribeUserCapabilities(uid, cb, { includeArchived = false, onError } = {}) {
  if (!uid) return () => {};
  const q = query(collection(db, ...capabilitiesPath(uid)), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snap) => {
    let capabilities = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
    if (!includeArchived) capabilities = capabilities.filter((capability) => !capability.archived);
    cb(capabilities);
  }, onError);
}
