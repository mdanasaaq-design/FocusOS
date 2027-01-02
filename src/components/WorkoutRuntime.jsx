import { useState } from "react";
import { Button } from "./ToolControls.jsx";
import TrainingMap from "./TrainingMap.jsx";
import { areas, workoutWindow } from "../domain/workout.js";
import { card, input, useActivityWriter, getConfiguredTimeZone } from "../application/toolRuntime.js";
import { todayKey, formatDate } from "../lib/dates.js";
import { useToday } from "../lib/useToday.js";

export default function Workout({ user, pageId, items }) {
  const today = useToday(getConfiguredTimeZone());
  const [days, setDays] = useState(7);
  const [selected, setSelected] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const write = useActivityWriter();
  const saveRoutine = useActivityWriter();
  const schedule = useActivityWriter();
  const routines = items.filter(item => item.type === "workout_routine");
  const routine = routines.find(item => item.id === selected);
  const preset = routine?.metadata ?? {};
  const summary = workoutWindow(items, today, days);

  async function submit(action, message) {
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      return true;
    } catch { setError("Unable to confirm. Retry with the same details."); }
    finally { setSaving(false); }
  }

  function plan() {
    const dueDate = date || today;
    submit(() => schedule(user.uid, {
      capability: "tasks", type: "task", title: routine.title,
      pageId: routine.pageId ?? null, pageIds: routine.pageIds ?? [],
      date: today, dueDate, priority: "normal", status: "open", source: "workout",
      metadata: { routineId: routine.id, estimateMinutes: routine.durationMinutes || 30, recurrence: "none" },
    }), "Scheduled for " + dueDate + ". Choose a time in Calendar.");
  }

  async function add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = data.get("exercise").trim();
    const counts = ["sets", "reps"].map(key => Number(data.get(key)));
    const counted = counts.every(n => Number.isSafeInteger(n) && n > 0);
    const duration = Number(data.get("duration"));
    const load = Number(data.get("load"));
    const timed = Number.isFinite(duration) && duration > 0;
    if (!title || (!counted && !timed) || ((data.get("sets") || data.get("reps") || load) && !counted) ||
        (data.get("duration") && !timed) || !Number.isFinite(load) || load < 0) {
      setError("Enter an exercise and minutes or whole sets and reps. A load requires sets and reps.");
      return;
    }
    const template = event.nativeEvent.submitter?.value === "routine";
    const persist = template ? saveRoutine : write;
    const ok = await submit(() => persist(user.uid, {
      pageId, capability: "workout", type: template ? "workout_routine" : "workout", title,
      date: todayKey(new Date(), getConfiguredTimeZone()), status: template ? "active" : "completed",
      durationMinutes: timed ? duration : null,
      metadata: { sets: counts[0] || null, reps: counts[1] || null, load: data.get("load") ? load : null,
        loadUnit: "kg", areas: data.getAll("area"), routineId: template ? null : routine?.id ?? null },
    }), template ? "Routine saved." : "Workout saved.");
    if (ok) { form.reset(); setSelected(""); }
  }

  return <section aria-label="Workouts" className={card + " space-y-4 text-sm min-w-0"}>
    <h2 className="font-semibold">Workouts</h2>
    {routines.length > 0 && <fieldset disabled={saving} className="space-y-2">
      <label>Routine<select className={input} value={selected} onChange={e => { setSelected(e.target.value); setNotice(""); }}>
        <option value="">New exercise</option>
        {routines.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
      </select></label>
      {routine && <div className="flex gap-2 flex-wrap">
        <label>Workout date<input type="date" className={input} value={date || today} onChange={e => setDate(e.target.value)}/></label>
        <Button secondary onClick={plan}>Schedule workout</Button>
      </div>}
    </fieldset>}
    <form key={selected} onSubmit={add}>
      <fieldset disabled={saving} className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <label className="col-span-2 md:col-span-1">Exercise<input required name="exercise" defaultValue={routine?.title} className={input}/></label>
        <label>Sets<input name="sets" type="number" min="1" defaultValue={preset.sets ?? ""} className={input}/></label>
        <label>Reps<input name="reps" type="number" min="1" defaultValue={preset.reps ?? ""} className={input}/></label>
        <label>Load in kg<input name="load" type="number" min="0" step="any" defaultValue={preset.load ?? ""} className={input}/></label>
        <label>Minutes<input name="duration" type="number" min="0" step="any" defaultValue={routine?.durationMinutes || ""} className={input}/></label>
        <fieldset className="col-span-full flex flex-wrap gap-x-3">
          <legend>Trained areas</legend>
          {areas.map(area => <label key={area} className="min-h-11 inline-flex gap-1 items-center">
            <input name="area" type="checkbox" value={area} defaultChecked={preset.areas?.includes(area)}/> {area}
          </label>)}
        </fieldset>
        <div className="col-span-full flex gap-2">
          <Button type="submit">Add workout</Button>
          <button type="submit" value="routine" className="border rounded-lg min-h-11 px-3">Save as routine</button>
        </div>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <div className="flex gap-2">{[1,7,30].map(n =>
      <button key={n} aria-pressed={n === days} onClick={() => setDays(n)} className="min-h-11 px-3 rounded-lg aria-pressed:bg-ink-700">
        {n === 1 ? "Today" : n + " days"}
      </button>)}</div>
    <p>{summary.days} training days · {summary.volume} kg lifted</p>
    <TrainingMap trained={summary.trained}/>
    {summary.logs.map(log => <div key={log.id} className="flex flex-wrap gap-3 border-b border-ink-700 pb-2">
      <span className="flex-1 break-words">{log.title}</span>
      <span>{log.metadata?.sets || "—"}×{log.metadata?.reps || "—"}{log.metadata?.load ? " · " + log.metadata.load + (log.metadata.loadUnit || "") : ""}{log.durationMinutes ? " · " + log.durationMinutes + "m" : ""}</span>
      <time dateTime={log.date}>{formatDate(log.date)}</time>
    </div>)}
  </section>;
}
