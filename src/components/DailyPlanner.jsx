import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Plus, X } from "lucide-react";
import { Button, SelectInput, TextInput } from "./ui.jsx";
import { previewDay, checkPlan } from "../domain/dayPlan.js";
import { confirmPlan, saveOrder, subscribeOrder } from "../data/dayPlan.js";
import { setTaskCompletion } from "../data/capabilityActivity.js";

function Capture({ uid, today, day, zone, onDay }) {
  const [sentence, setSentence] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  function review(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    const rows = previewDay(sentence, today, day);
    if (!rows.length || rows.length > 12) {
      setError("Add 1 to 12 tasks, separated by commas.");
      return;
    }
    setPreview({ rows, id: crypto.randomUUID(), date: today, zone });
  }
  function edit(index, key, value) {
    setError("");
    setPreview(current => ({
      ...current, rows: current.rows.map((row, i) => i === index ? { ...row, [key]: value } : row),
    }));
  }
  async function save() {
    if (saving) return;
    setError("");
    try {
      const rows = checkPlan(preview.rows);
      setSaving(true);
      setPreview(current => ({ ...current, submitted: true }));
      await confirmPlan(uid, preview.id, rows, preview.date, preview.zone);
      onDay(rows[0].day);
      setNotice(rows.length === 1 ? "Task added." : rows.length + " tasks added.");
      setPreview(null);
      setSentence("");
    } catch (err) {
      if (err.conflict) setPreview(current => ({ ...current, submitted: false }));
      setError(err.message || "Save unconfirmed. Reconnect and retry.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="min-w-0">
    <h2 className="font-display font-semibold text-lg mb-2">Plan your day</h2>
    {!preview ? <form onSubmit={review} className="flex flex-col sm:flex-row gap-2">
      <TextInput className="min-w-0 grow" aria-label="Describe your day" maxLength={1500}
        placeholder="Gym tomorrow at 7 am, study for two hours…" value={sentence}
        onChange={event => { setSentence(event.target.value); setNotice(""); }} />
      <Button type="submit" disabled={!sentence.trim()} className="min-h-11">Preview</Button>
    </form> : <div className="space-y-3">
      <p className="text-sm text-parchment-300">Review times in {preview.zone}. Durations default to 30 minutes.</p>
      {preview.rows.map((row, index) => (
        <fieldset key={index} disabled={saving || preview.submitted} className="grid grid-cols-2 gap-2 border-t border-ink-600 pt-3 min-w-0 text-xs">
          <legend className="sr-only">Entry {index + 1}</legend>
          <label className="col-span-2">Task
            <TextInput className="w-full mt-1" value={row.title} onChange={e => edit(index, "title", e.target.value)} />
          </label>
          <label className="min-w-0">Date
            <TextInput className="w-full mt-1 min-w-0" type="date" value={row.day} onChange={e => edit(index, "day", e.target.value)} />
          </label>
          <label className="min-w-0">Start
            <TextInput className="w-full mt-1 min-w-0" type="time" value={row.start} onChange={e => edit(index, "start", e.target.value)} />
          </label>
          <label>Minutes
            <TextInput className="w-full mt-1" type="number" min="1" max="1440" value={row.minutes} onChange={e => edit(index, "minutes", e.target.value)} />
          </label>
          <label>Priority
            <SelectInput className="w-full mt-1" value={row.priority} onChange={e => edit(index, "priority", e.target.value)}>
              <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option>
            </SelectInput>
          </label>
          {!row.start && <p className="col-span-2 text-brass-400">When should {row.title || "this task"} start?</p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button loading={saving} onClick={save} className="min-h-11">{preview.submitted ? "Retry confirmation" : "Confirm plan"}</Button>
        <Button variant="secondary" disabled={saving} className="min-h-11" onClick={() => {
          if (preview.submitted && !window.confirm("The save may have succeeded. Review your tasks before creating another plan.")) return;
          setPreview(null);
          setError("");
        }}>Cancel</Button>
      </div>
    </div>}
    {error && <p role="alert" className="text-sm text-clay-300 mt-2">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-300 mt-2">{notice}</p>}
  </div>;
}

function Priorities({ uid, day, tasks, today, zone }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => subscribeOrder(uid, day, setOrder, () => setError("Unable to load priorities.")), [uid, day]);

  async function change(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    try { await action(); }
    catch (err) { setError(err.message || "Unable to save. Retry after reconnecting."); }
    finally { setBusy(false); }
  }
  const ranked = (order ?? []).map(id => tasks.find(task => task.id === id)).filter(Boolean);
  const ids = ranked.map(task => task.id);
  const update = next => change(() => saveOrder(uid, day, order, next));
  function move(index, delta) {
    const next = [...ids];
    next.splice(index + delta, 0, next.splice(index, 1)[0]);
    update(next);
  }
  const button = "inline-flex shrink-0 h-11 w-11 items-center justify-center rounded-lg hover:bg-ink-700 disabled:opacity-40";
  return <section className="min-w-0" aria-label="Top 3">
    <div className="flex flex-wrap gap-2 items-center justify-between">
      <h2 className="font-semibold font-display text-lg">Top 3</h2><time className="text-xs text-brass-400">{day}</time>
    </div>
    {error && <p role="alert" className="text-sm text-clay-300">{error}</p>}
    {!order ? !error && <p role="status">Loading priorities…</p> : <>
      <ol aria-live="polite">
        {ranked.map((task, index) => {
          const done = task.status === "completed";
          return <li key={task.id} className="flex flex-wrap items-center border-b border-ink-700 text-sm">
            <button className={button} disabled={busy} onClick={() => change(() => setTaskCompletion(uid, task.id, done ? null : today, zone))}
              aria-label={(done ? "Reopen " : "Complete ") + task.title}>{done ? <Check size={18}/> : index + 1}</button>
            <span className={"flex-1 min-w-20 break-words " + (done ? "line-through text-parchment-300" : "")}>{task.title}</span>
            <div className="flex ml-auto">
              <button className={button} disabled={busy || !index} aria-label={"Move up " + task.title} onClick={() => move(index, -1)}><ArrowUp size={16}/></button>
              <button className={button} disabled={busy || index === ranked.length - 1} aria-label={"Move down " + task.title} onClick={() => move(index, 1)}><ArrowDown size={16}/></button>
              <button className={button} disabled={busy} aria-label={"Unrank " + task.title} onClick={() => update(ids.filter(id => id !== task.id))}><X size={16}/></button>
            </div>
          </li>;
        })}
      </ol>
      {!tasks.length && <p className="mt-2 text-sm text-parchment-300">Plan a task for this date to choose your priorities.</p>}
      {ranked.length < 3 && <div className="flex flex-wrap gap-2 mt-2">
        {tasks.filter(task => !ids.includes(task.id) && task.status !== "completed").map(task =>
          <Button key={task.id} className="min-h-11 max-w-full" variant="secondary" disabled={busy}
            aria-label={"Rank " + task.title} onClick={() => update([...ids, task.id])} leadingIcon={<Plus size={15}/>}>
            <span className="truncate">{task.title}</span>
          </Button>)}
      </div>}
    </>}
  </section>;
}

export default function DailyPlanner(props) {
  return <section className="card mb-5 grid md:grid-cols-2 gap-5 p-4 sm:p-5">
    <Capture key={props.uid} {...props}/>
    <Priorities key={props.uid + props.day} {...props}/>
  </section>;
}
