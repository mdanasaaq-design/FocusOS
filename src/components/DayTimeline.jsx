import { formatCalendarClock } from "../lib/preferences.js";
import { useRef, useState } from "react";
import { availability, clockAt, minuteOfDay, scheduleOf } from "../domain/dayPlan.js";
import { isValidDateKey, shiftDateKey } from "../lib/dates.js";
import { moveTask } from "../data/dayPlan.js";

const control = "min-h-11 rounded-lg px-3 border border-ink-600 bg-ink-800";
export default function DayTimeline({ uid, day, week, tasks, events, onDay, first, last, preferences }) {
  const [edit, setEdit] = useState(null);
  const [undo, setUndo] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const drag = useRef(null);
  const display = clock => formatCalendarClock(clock, preferences);
  const schedule = availability(tasks, events, { day });
  const open = tasks.filter(t => t.dueDate === day && t.status !== "completed")
    .sort((a, b) => (a.metadata?.startTime || "z").localeCompare(b.metadata?.startTime || "z"));
  function begin(task) {
    const before = scheduleOf(task);
    setError("");
    setEdit({ id: task.id, title: task.title, before, after: { ...before,
      start: before.start || "09:00", minutes: before.minutes || 30, priority: before.priority || "normal" } });
  }
  function change(patch) {
    setError("");
    setEdit(prev => ({ ...prev, after: { ...prev.after, ...patch } }));
  }
  async function apply(action, reversing = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await moveTask(uid, action.id, action.before, action.after);
      setUndo(reversing ? null : { ...action, before: action.after, after: action.before });
      setEdit(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const draft = edit?.after;
  const loaded = draft && draft.day >= first && draft.day <= last;
  const preview = loaded && availability(tasks, events, draft, edit.id);
  const end = draft && minuteOfDay(draft.start) !== null ? minuteOfDay(draft.start) + draft.minutes : null;
  return <section className="card p-4 text-sm min-w-0 space-y-3" aria-label="Day timeline">
    <div className="flex items-center justify-between gap-1">
      <button className={control} disabled={busy} onClick={() => onDay(shiftDateKey(day, week ? -7 : -1))}>Earlier</button>
      <strong>{day}</strong>
      <button className={control} disabled={busy} onClick={() => onDay(shiftDateKey(day, week ? 7 : 1))}>Later</button>
    </div>
    {week && <div className="flex gap-1 overflow-x-auto">{week.map(key => {
      const count = availability(tasks, events, { day: key }).blocks.length;
      return <button key={key} aria-pressed={key === day} aria-label={key + ", " + count + " bookings"}
        className={control + " flex-1 min-w-12 aria-pressed:text-brass-400"} onClick={() => onDay(key)}>
        {key.slice(-2)}<br/>{count}</button>;
    })}</div>}
    <p>All Pages · {schedule.free} min free across 24 hours</p>
    <p className="text-xs">Timed events reserve 30 minutes by default. Drag a task up or down in 15-minute steps, or select it to edit.</p>
    <ol className="border-l border-brass-400 pl-3 space-y-1">
      {schedule.blocks.map((b, i) => <li className="break-words" key={i}>
        <span className="text-brass-400 tabular-nums">{display(clockAt(b.start))} – {display(clockAt(b.end))}</span> {b.title}</li>)}
    </ol>
    {open.map(task => <button key={task.id} className={control + " block w-full break-words text-left touch-none"} disabled={busy}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { y: e.clientY, time: minuteOfDay(task.metadata?.startTime) ?? 540, moved: false };
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const delta = Math.round((e.clientY - d.y) / 12);
        if (!d.moved && !delta) return;
        if (!d.moved) begin(task);
        d.moved = true;
        change({ start: clockAt(Math.min(1439, Math.max(0, d.time + delta * 15))) });
      }}
      onPointerCancel={() => { drag.current = null; setEdit(null); }}
      onClick={e => { if (!e.detail || !drag.current?.moved) begin(task); drag.current = null; }}>
      ↕ {display(task.metadata?.startTime) || "Unscheduled"} · {task.title}
    </button>)}
    {edit && <fieldset className="space-y-3" disabled={busy}>
      <legend className="font-semibold break-words">Move {edit.title}</legend>
      <label className="block">Move to date<input type="date" className={control + " block"} value={draft.day} onChange={e => change({ day: e.target.value })}/></label>
      <button className={control} onClick={() => change({ day: shiftDateKey(day, 1) })}>Carry to next day</button>
      {draft.day !== day && <p>Move this unfinished task to {draft.day}. It will leave this day’s Top 3. {loaded ? "" : "Availability will be checked on save."}</p>}
      <div className="flex gap-2 flex-wrap">
        <label>Start<input className={control + " block"} type="time" value={draft.start} onChange={e => change({ start: e.target.value })}/></label>
        <label>Minutes<input className={control + " block w-24"} type="number" min="1" max="1440" value={draft.minutes || ""} onChange={e => change({ minutes: Number(e.target.value) })}/></label>
        <label>Priority<select className={control + " block"} value={draft.priority} onChange={e => change({ priority: e.target.value })}>
          {["low","normal","high"].map(p => <option key={p}>{p}</option>)}</select></label>
      </div>
      <p aria-live="polite">{end && end <= 1440 && draft.minutes > 0 ? display(draft.start) + " – " + display(clockAt(end)) : "Choose a time and duration within this day."}</p>
      {!!preview?.conflicts.length && <div role="alert">Overlaps {preview.conflicts.map(b => b.title).join(", ")}.
        {preview.alternatives.map(start => <button className={control} key={start} onClick={() => change({ start })}>Try {display(start)}</button>)}</div>}
      <button className={control} disabled={!isValidDateKey(draft.day) || !!preview?.conflicts.length || !end || end > 1440 || draft.minutes < 1}
        onClick={() => apply(edit)}>{draft.day === day ? "Save time" : "Confirm move"}</button>
      <button className={control} onClick={() => { setEdit(null); setError(""); }}>Cancel</button>
    </fieldset>}
    {undo && !edit && <button className={control} disabled={busy} onClick={() => apply(undo, true)}>Undo move · {undo.title}</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
