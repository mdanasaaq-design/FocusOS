import { useRef, useState } from "react";
import { taskDraftStore } from "../domain/taskDraft.js";

function openDraft(uid, pageId, placementId) {
  try {
    const store = taskDraftStore(window.localStorage, uid, pageId, placementId);
    return { store, saved: store.read(), trusted: store.trusted() };
  } catch {
    return { error: "Device recovery unavailable. This draft stays in the current view." };
  }
}

export function useTaskDraft(uid, pageId, placementId) {
  const [initial] = useState(() => openDraft(uid, pageId, placementId));
  const blank = { title: "", due: null, priority: "", reminder: "none", estimate: "", pageIds: pageId ? [pageId] : [] };
  const version = useRef(initial.saved);
  const [draft, setDraft] = useState(initial.saved || { fields: blank });
  const [trusted, setTrusted] = useState(initial.trusted || false);
  const [warning, setWarning] = useState(initial.error || "");

  function change(fields, pending = null) {
    const next = { fields, pending };
    setDraft(next);
    if (!trusted) return;
    try {
      version.current = initial.store.save(version.current, next);
      setWarning("");
    } catch (error) {
      setWarning(error.message || "Device save failed. Keep this view open.");
    }
  }

  function discard() {
    if (trusted) {
      try {
        version.current = initial.store.save(version.current, null);
        setWarning("");
      } catch {
        setWarning("The device draft has changed or cannot be cleared. Reload to review it.");
      }
    }
    setDraft({ fields: blank });
  }

  function toggle() {
    try {
      if (trusted) {
        initial.store.clear();
        version.current = null;
      } else {
        initial.store.enable();
        version.current = initial.store.save(null, draft);
      }
      setTrusted(!trusted);
      setWarning("");
    } catch (error) {
      setWarning(error.message || "Unable to change device recovery.");
    }
  }

  function field(key) {
    return value => change({ ...draft.fields, [key]: typeof value === "function" ? value(draft.fields[key]) : value });
  }

  return { ...draft, field, change, discard, toggle, trusted, warning, available: Boolean(initial.store) };
}
