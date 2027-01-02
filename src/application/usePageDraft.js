import { useState } from "react";
import { pageEditorData, sameData } from "../data/pages.js";

// Follow snapshots until the first edit, then keep the original revision
// for conflict detection. Never reuse a draft for another owner or Page.
export function usePageDraft(uid, page) {
  const scope = JSON.stringify([uid, page?.id]);
  const [edit, setEdit] = useState(null);
  if (edit && edit.scope !== scope) setEdit(null);
  const active = edit?.scope === scope ? edit : null;
  const current = pageEditorData(page);
  const baseline = active?.baseline ?? current;
  const draft = active?.draft ?? current;

  function setDraft(change) {
    setEdit(prev => {
      const previous = prev?.scope === scope ? prev : null;
      const next = change(previous?.draft ?? current);
      if (sameData(next, current)) return null;
      return { scope, baseline: previous?.baseline ?? current, draft: next };
    });
  }

  function setField(key) {
    return value => setDraft(old => ({
      ...old, [key]: typeof value === "function" ? value(old[key]) : value,
    }));
  }

  return {
    draft, setDraft, setField, baseline,
    isDirty: !sameData(draft, current),
    conflict: !sameData(current, baseline) && !sameData(current, draft),
    discard: () => setEdit(null),
    accept: () => setEdit(prev => prev === active ? null : prev),
  };
}
