import { isValidDateKey } from "../lib/dates.js";
// Optional, device-local recovery. Never use these keys for auth credentials.
// Scope includes the owner, Page and placement. Different placements can
// represent independent unfinished tasks even when they show the same list.
const prefix = "clarity.task-draft.v1/";
export function taskDraftStore(storage, uid, pageId, placementId) {
  if (!uid) throw new Error("Sign in before saving drafts.");
  const owner = prefix + encodeURIComponent(uid) + "/";
  const consent = owner + "consent";
  const key = owner + JSON.stringify([pageId ?? null, placementId ?? null]);
  function trusted() {
    return storage.getItem(consent) === "yes";
  }
  function read() {
    if (!trusted()) return null;
    const raw = storage.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || typeof value.version !== "string" || typeof value.fields?.title !== "string" ||
        !Array.isArray(value.fields?.pageIds) || !value.fields.pageIds.every(id => typeof id === "string" && id && !id.includes("/")) ||
        !["", "high", "normal", "low"].includes(value.fields.priority) ||
        !["none", "daily", "weekly", "monthly"].includes(value.fields.reminder) ||
        typeof value.fields.estimate !== "string" ||
        (value.fields.due && !isValidDateKey(value.fields.due)) ||
        (value.pending && (!/^[A-Za-z0-9]{20}$/.test(value.pending.id) || !isValidDateKey(value.pending.date) ||
          typeof value.pending.zone !== "string"))) {
      throw new Error("Saved draft is unreadable. Clear it before saving another.");
    }
    return value;
  }
  function save(previous, next) {
    if (!trusted()) throw new Error("Draft recovery is disabled on this device.");
    if ((read()?.version ?? null) !== (previous?.version ?? null)) {
      throw new Error("Another tab changed this draft. Copy your edits before reloading.");
    }
    if (next === null) {
      storage.removeItem(key);
      return null;
    }
    const data = { version: crypto.randomUUID(), fields: next.fields, pending: next.pending ?? null };
    storage.setItem(key, JSON.stringify(data));
    return data;
  }
  return {
    key, consent, trusted, read, save,
    enable() { storage.setItem(consent, "yes"); },
    clear() { clearTaskDrafts(storage, uid); },
  };
}

export function clearTaskDrafts(storage, uid) {
  if (!uid) return;
  const owner = prefix + encodeURIComponent(uid) + "/";
  for (let i = storage.length - 1; i >= 0; i--) {
    const key = storage.key(i);
    if (key?.startsWith(owner)) storage.removeItem(key);
  }
}
