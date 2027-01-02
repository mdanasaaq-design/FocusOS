import { useEffect, useState } from "react";
import { Button } from "./ToolControls.jsx";
import { card, input, useActivityWriter } from "../application/toolRuntime.js";
import { goalProgress } from "../domain/goalProgress.js";
import { createTarget } from "../data/planning.js";
import { setTaskCompletion, subscribeGoalLinks } from "../data/capabilityActivity.js";
import { subscribeConfig } from "../lib/data.js";
import { normalizePreferences } from "../lib/preferences.js";
import { useToday } from "../lib/useToday.js";

export default function Goals({ user, pageId, items }) {
  const [preferences, setPreferences] = useState(null);
  const [links, setLinks] = useState(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const write = useActivityWriter();
  const today = useToday(preferences?.timeZone);
  const uid = user.uid;
  useEffect(() => {
    const fail = () => setFailed(true);
    const settings = subscribeConfig(uid, config => setPreferences(normalizePreferences(config?.preferences)), fail);
    const stop = subscribeGoalLinks(uid, setLinks, fail);
    return () => { settings(); stop(); };
  }, [uid]);
  if (failed) return <p role="alert">Goals unavailable. Reload to retry.</p>;
  if (!preferences || !links) return <p role="status">Loading goals…</p>;
  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = data.get("title").trim();
    const target = Number(data.get("target"));
    const period = data.get("period");
    const unit = data.get("unit").trim();
    if (!title || !Number.isFinite(target) || target <= 0) {
      setError("Give the goal a name and a target greater than zero.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await write(uid, { pageId, capability: "goals", type: "goal", title, date: today,
        status: "active", value: target, unit, metadata: { period, why: data.get("why").trim(),
          target: createTarget({ title, target, unit, period }) } });
      form.reset();
    } catch { setError("Unable to confirm this goal. Retry with the same details."); }
    finally { setBusy(false); }
  }
  return <section className={card} aria-label="Goals">
    <h2 className="text-sm font-semibold">Goals</h2>
    <form onSubmit={create}>
      <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-2 my-3">
        <label>Goal<input required name="title" placeholder="Goal" className={input}/></label>
        <label>Why it matters<input name="why" className={input}/></label>
        <label>Target<input name="target" type="number" required step="any" placeholder="Target" className={input}/></label>
        <label>Unit<input name="unit" placeholder="Unit" className={input}/></label>
        <label>Period<select name="period" className={input}>
          {["open","daily","weekly","monthly","yearly"].map(p => <option key={p} value={p}>{p}</option>)}
        </select></label>
        <Button type="submit">Add goal</Button>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    {items.filter(item => item.type === "goal").map(goal =>
      <Goal key={goal.id} goal={goal} uid={uid} records={[...items, ...links]} today={today} preferences={preferences}/>)}
  </section>;
}

function Goal({ goal, uid, records, today, preferences }) {
  const { steps, done, value, weekly } = goalProgress(goal, records, today, preferences.weekStartsOn);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const writeStep = useActivityWriter();
  const writeAmount = useActivityWriter();
  const shared = { pageId: goal.pageId ?? null, pageIds: goal.pageIds || [], date: today, targetId: goal.id, unit: goal.unit || "" };
  async function act(action, form) {
    if (busy) return;
    setBusy(true);
    setError("");
    try { await action(); form?.reset(); }
    catch (err) { setError(err.message || "Could not confirm. Retry with the same details."); }
    finally { setBusy(false); }
  }
  function log(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const amount = Number(new FormData(form).get("amount"));
    if (!Number.isFinite(amount) || amount === 0) return setError("Enter a non-zero amount.");
    act(() => writeAmount(uid, { ...shared, capability: "goals", type: "goal_progress", title: goal.title,
      status: "completed", value: amount, metadata: { goalId: goal.id } }), form);
  }
  function addStep(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = data.get("step").trim();
    const contribution = Number(data.get("contribution"));
    if (!title || !Number.isFinite(contribution) || contribution <= 0) return setError("Name the step and enter a positive contribution.");
    act(() => writeStep(uid, { ...shared, capability: "tasks", type: "task", title,
      dueDate: data.get("due"), status: "open", source: "goal", priority: "normal",
      metadata: { goalId: goal.id, horizon: data.get("horizon"), contribution, recurrence: "none" } }), form);
  }
  return <article aria-label={goal.title} className="border-t border-ink-700 py-4 space-y-2 text-sm break-words">
    <h3 className="font-semibold">{goal.title}</h3>
    {goal.metadata?.why && <p>{goal.metadata.why}</p>}
    <p aria-live="polite">{value} / {goal.value} {goal.unit} · {goal.metadata?.period || "open"}</p>
    <progress aria-label="Target progress" max={goal.value || 1} value={Math.max(0, value)} className="w-full"/>
    <p>{done} of {steps.length} steps complete · This week {weekly} {goal.unit}</p>
    <form onSubmit={log} className="flex gap-2">
      <input type="number" step="any" required disabled={busy} name="amount" placeholder="Add progress" aria-label="Add progress" className={input}/>
      <Button type="submit" disabled={busy}>Log</Button>
    </form>
    {steps.map(step => {
      const complete = step.status === "completed";
      return <button key={step.id} disabled={busy} className="block text-left min-h-11 underline"
        onClick={() => act(() => setTaskCompletion(uid, step.id, complete ? null : today, preferences.timeZone))}>
        {complete ? "Reopen" : "Complete"} {step.title} · {step.metadata?.horizon} · {step.dueDate}
      </button>;
    })}
    <form onSubmit={addStep}>
      <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-2">
        <label>Step name<input required name="step" className={input}/></label>
        <label>Plan<select name="horizon" className={input}><option>Weekly</option><option>Monthly</option></select></label>
        <label>Due date<input required type="date" name="due" defaultValue={today} className={input}/></label>
        <label>Contribution ({goal.unit || "units"})<input required name="contribution" type="number" step="any" defaultValue="1" className={input}/></label>
        <Button type="submit">Add step</Button>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
  </article>;
}
