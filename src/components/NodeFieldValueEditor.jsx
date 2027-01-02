import { useEffect, useState } from "react";
import { normalizeFieldValues } from "../data/nodeValidation.js";
import { getNodeFieldValues, setNodeFieldValues } from "../data/nodeValues";
import { isValidDateKey } from "../lib/dates.js";
import FieldInput from "./FieldInput.jsx";

export default function NodeFieldValueEditor({ uid, node, dateKey, capabilities }) {
  if (!isValidDateKey(dateKey)) return <p role="alert">Choose a valid date.</p>;
  return <DatedFields key={JSON.stringify([uid, node.id, dateKey])}
    uid={uid} node={node} dateKey={dateKey} capabilities={capabilities} />;
}

function DatedFields({ uid, node, dateKey, capabilities }) {
  const [baseline, setBaseline] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getNodeFieldValues(uid, node.id, dateKey).then(data => {
      if (!active) return;
      setValues(data);
      setBaseline(data);
    }).catch(err => { if (active) setError(err.message || "Unable to load values."); });
    return () => { active = false; };
  }, [uid, node.id, dateKey, reload]);

  const groups = capabilities ?? [node];
  const prefix = group => capabilities ? group.id + "." : "";
  async function save() {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const patch = {};
      for (const group of groups) {
        const fields = group.fields || [];
        const normalized = normalizeFieldValues(fields, values, prefix(group));
        for (const [key, value] of Object.entries(normalized)) {
          if (values[key] !== baseline[key]) patch[key] = value;
        }
      }
      const merged = await setNodeFieldValues(uid, node.id, patch, dateKey, baseline);
      setBaseline(merged);
      setValues(merged);
      setSaved(true);
    } catch (err) {
      setError(err.message || "Unable to save values.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="space-y-4">
    {!baseline && !error && <p role="status">Loading saved data…</p>}
    {baseline && groups.map(group => <fieldset key={group.id} disabled={saving || node.archived} className="space-y-3">
      {capabilities && <legend className="font-semibold">{group.name}</legend>}
      {capabilities && group.description && <p className="text-xs">{group.description}</p>}
      {(group.fields || []).map(field => {
        const key = prefix(group) + field.id;
        return <label key={key} className="block text-xs text-parchment-300">
          {field.name}{field.required && " *"}{field.unit && " (" + field.unit + ")"}
          <FieldInput field={field} value={values[key]} onChange={value => {
            setValues(current => ({ ...current, [key]: value }));
            setSaved(false);
          }} />
        </label>;
      })}
    </fieldset>)}
    {error && <div role="alert" className="text-sm text-clay-300">{error}
      <button type="button" className="block underline py-2" onClick={() => {
        setBaseline(null);
        setError("");
        setReload(count => count + 1);
      }}>{baseline ? "Discard draft and reload" : "Retry loading"}</button>
    </div>}
    {saved && <p role="status">{capabilities ? "Capability data saved ✓" : "Node data saved ✓"}</p>}
    {baseline && <button type="button" onClick={save} disabled={saving || node.archived}
      className="px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm">
      {saving ? "Saving…" : capabilities ? "Save capability data" : "Save node data"}
    </button>}
  </div>;
}
