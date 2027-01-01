import FieldInput from "./FieldInput.jsx";
import { normalizeFieldValues, validateFieldSchema, isEmptyFieldValue } from "../data/nodeValidation.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createActivityWriter } from "../application/activityAttempt.js";
import { useToday } from "../lib/useToday.js";
import { setTaskCompletion, createActivityOnce, updateCapabilityActivity, subscribeCapabilityActivity, setCapabilityActivity, createCapabilityActivityId } from "../data/capabilityActivity";
import { claimTimerCompletion, secondsUntil, validDurations, resetTimerCompletion } from "../application/focusTimer.js";
import { getLegacyHabitCounts, migrateHabits } from "../data/legacyMigration.js";
import { usePreferences } from "./PreferenceRuntime.jsx";
import { calculateHabitStreak, getHabitCheckinId, getHabitHistoryPeriods, getHabitPeriodProgress, normalizeHabitCadence, normalizeHabitTargetCount } from "../data/habitRules.js";
import { todayKey, formatDate } from "../lib/dates";
import { createSchedule, createTarget, summarizeInsights } from "../data/planning";
import { subscribePages } from "../data/pages";
import { getPageRuntimeToolKeys, getToolDefinition, resolveToolViewConfig } from "../tools/registry.js";

const card = "rounded-xl border border-ink-700 bg-ink-800/40 p-4";
const input = "w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500";
const getConfiguredTimeZone = () => document.documentElement.dataset.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;

function useActivityWriter() {
  const [write] = useState(() => createActivityWriter(createCapabilityActivityId, createActivityOnce));
  return write;
}

const Button = ({ children, onClick, disabled = false, secondary = false, type = "button" }) => (
  <button type={type} onClick={onClick} disabled={disabled} className={secondary ? "px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70" : "px-3 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70"}>{children}</button>
);

function Focus({ user, pageId, config, items }) {
  const [focus, setFocus] = useState(Number(config.focusMinutes) || 25);
  const [breakMin, setBreakMin] = useState(Number(config.breakMinutes) || 5);
  const [phase, setPhase] = useState("focus");
  const [left, setLeft] = useState((Number(config.focusMinutes) || 25) * 60);
  const [run, setRun] = useState(false);
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [completing, setCompleting] = useState(false);
  const timer = useRef(null);
  const deadline = useRef(0);
  const completionGuardRef = useRef(false);
  const sessionIdRef = useRef(null);

  useEffect(() => {
    const nextFocus = Number(config.focusMinutes) || 25;
    const nextBreak = Number(config.breakMinutes) || 5;
    resetTimerCompletion(completionGuardRef);
    sessionIdRef.current = null;
    setError("");
    setFocus(nextFocus);
    setBreakMin(nextBreak);
    setPhase("focus");
    setRun(false);
    setLeft(nextFocus * 60);
  }, [config.focusMinutes, config.breakMinutes]);

  const completed = items.filter((item) => item.capability === "focus" && item.type === "focus_completed");

  const complete = useCallback(async () => {
    setRun(false);
    if (phase === "focus") {
      setCompleting(true);
      const sessionId = sessionIdRef.current || createCapabilityActivityId(user.uid);
      sessionIdRef.current = sessionId;
      try {
        await setCapabilityActivity(user.uid, sessionId, {
          pageId,
          capability: "focus",
          type: "focus_completed",
          title: label || "Focus session",
          date: todayKey(new Date(), getConfiguredTimeZone()),
          durationMinutes: Number(focus),
          status: "completed",
          metadata: { taskTitle: label || null },
        });
        sessionIdRef.current = null;
        setError("");
        setLabel("");
        setPhase("break");
        setLeft(Number(breakMin) * 60);
      } catch (err) {
        setError(err.message || "Unable to save focus session. Start again to retry safely.");
        resetTimerCompletion(completionGuardRef);
      } finally {
        setCompleting(false);
      }
    } else {
      setPhase("focus");
      setLeft(Number(focus) * 60);
    }
  }, [breakMin, focus, label, pageId, phase, user.uid]);

  useEffect(() => {
    if (!run) return undefined;
    timer.current = setInterval(() => {
      setLeft(secondsUntil(deadline.current));
    }, 1000);
    return () => clearInterval(timer.current);
  }, [run]);

  useEffect(() => {
    if (!run || left !== 0 || !claimTimerCompletion(completionGuardRef)) return;
    void complete();
  }, [complete, left, run]);

  function toggleRun() {
    if (!run) {
      if (!validDurations(Number(focus), Number(breakMin))) {
        setError("Enter whole minutes. Focus supports 1–240 and breaks support 1–120.");
        return;
      }
      setError("");
      deadline.current = Date.now() + left * 1000;
      if (left > 0) resetTimerCompletion(completionGuardRef);
      if (phase === "focus" && !sessionIdRef.current) {
        sessionIdRef.current = createCapabilityActivityId(user.uid);
      }
    }
    setRun((value) => !value);
  }

  function reset() {
    if (completing) return;
    resetTimerCompletion(completionGuardRef);
    sessionIdRef.current = null;
    setError("");
    setRun(false);
    setPhase("focus");
    setLeft(Number(focus) * 60);
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return <div className={card}>
    <div className="flex justify-between">
      <div><p className="text-sm font-semibold">Focus Sessions</p><p className="text-xs text-parchment-300/50">{completed.reduce((sum, item) => sum + (item.durationMinutes || 0), 0)} min recorded.</p></div>
      <span className="text-xs text-brass-400">{completed.length} sessions</span>
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-clay-300">{error}</p>}
    {!run && !completing && phase === "focus" && (left > 0 || !validDurations(Number(focus), Number(breakMin))) && <div className="grid grid-cols-3 gap-2 mt-3">
      <label className="text-xs">Focus<input type="number" min="1" value={focus} onChange={(event) => { setFocus(event.target.value); setLeft(Number(event.target.value) * 60); }} className={input}/></label>
      <label className="text-xs">Break<input type="number" min="1" value={breakMin} onChange={(event) => setBreakMin(event.target.value)} className={input}/></label>
      <label className="text-xs">Task / context<input value={label} onChange={(event) => setLabel(event.target.value)} className={input}/></label>
    </div>}
    <div className="flex flex-wrap justify-center gap-1 mt-3">
      <span className="text-[10px] text-parchment-300/50 mr-1 self-center">Presets:</span>
      {[[25,5],[50,10],[90,15]].map(([focusPreset, breakPreset]) => <button key={`${focusPreset}-${breakPreset}`} type="button" disabled={completing} onClick={() => { resetTimerCompletion(completionGuardRef); sessionIdRef.current = null; setError(""); setFocus(focusPreset); setBreakMin(breakPreset); setLeft(focusPreset * 60); setPhase("focus"); setRun(false); }} className="px-2 py-1 rounded border border-ink-600 text-[10px] hover:bg-ink-700 disabled:opacity-40">{focusPreset}/{breakPreset}</button>)}
    </div>
    <div className="text-5xl font-display text-center py-4 tabular-nums">{mm}:{ss}</div>
    <div className="flex justify-center gap-2">
      <Button disabled={completing} onClick={toggleRun}>{completing ? "Saving…" : error && left === 0 ? "Retry save" : run ? "Pause" : "Start"}</Button>
      <Button secondary disabled={completing} onClick={reset}>Reset</Button>
    </div>
  </div>;
}

function Tasks({ user, pageId, items, config = {}, availablePages = [] }) {
  const [title, setTitle] = useState("");
  const write = useActivityWriter();
  const [chosenDue, setDue] = useState(null);
  const today = useToday(usePreferences().timeZone);
  const due = chosenDue ?? today;
  const [priority, setPriority] = useState("");
  const [reminder, setReminder] = useState("none");
  const [estimate, setEstimate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedPageIds, setSelectedPageIds] = useState(() => pageId ? [pageId] : []);
  const [associationDrafts, setAssociationDrafts] = useState({});
  const [savingAssociationId, setSavingAssociationId] = useState(null);
  const [savedAssociationId, setSavedAssociationId] = useState(null);
  const [editDrafts, setEditDrafts] = useState({});
  const [savingEditId, setSavingEditId] = useState(null);
  const [savedEditId, setSavedEditId] = useState(null);
  const [savingStatusId, setSavingStatusId] = useState(null);
  useEffect(() => setSelectedPageIds(pageId ? [pageId] : []), [pageId]);
  const tasks = items.filter((i) => i.capability === "tasks" && i.type === "task");
  const visibleTasks = useMemo(() => {
    const priorityRank = { high: 0, normal: 1, low: 2, "": 3 };
    const direction = config.sortDirection === "desc" ? -1 : 1;
    const statusFilter = config.statusFilter || "open";
    const priorityFilter = config.priorityFilter || "all";
    return tasks.filter((task) => {
      const statusMatches = statusFilter === "all" || (statusFilter === "completed" ? task.status === "completed" : task.status !== "completed");
      const priorityMatches = priorityFilter === "all" || (priorityFilter === "unassigned" ? !task.priority : task.priority === priorityFilter);
      return statusMatches && priorityMatches;
    }).slice().sort((a, b) => {
      const field = config.sortBy || "dueDate";
      let left = a[field], right = b[field];
      if (field === "createdAt") {
        left = left?.seconds ?? (left ? new Date(left).getTime() / 1000 : 0);
        right = right?.seconds ?? (right ? new Date(right).getTime() / 1000 : 0);
      } else if (field === "priority") {
        left = priorityRank[a.priority || ""] ?? 3;
        right = priorityRank[b.priority || ""] ?? 3;
      } else {
        left = String(left ?? "");
        right = String(right ?? "");
      }
      if (left < right) return -1 * direction;
      if (left > right) return 1 * direction;
      return String(a.title || "").localeCompare(String(b.title || "")) * direction;
    });
  }, [tasks, config.statusFilter, config.priorityFilter, config.sortBy, config.sortDirection]);
  const grouped = useMemo(() => {
    if (!config.groupBy || config.groupBy === "none") return [["", visibleTasks]];
    const groups = new Map();
    visibleTasks.forEach((task) => {
      const raw = config.groupBy === "priority" ? task.priority : config.groupBy === "status" ? task.status : task.dueDate;
      const label = raw || (config.groupBy === "priority" ? "No priority" : config.groupBy === "status" ? "Unknown status" : "No deadline");
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(task);
    });
    return [...groups.entries()];
  }, [visibleTasks, config.groupBy]);
  async function add(e) { e.preventDefault(); if (!title.trim() || saving) return; if (!priority) { setError("Choose a priority before adding the task."); return; } if (estimate && (!Number.isFinite(Number(estimate)) || Number(estimate) < 1)) { setError("Estimate must be at least one minute."); return; } setSaving(true); setError(""); try { const associatedPageIds = [...new Set(selectedPageIds)]; const primaryPageId = associatedPageIds.includes(pageId) ? pageId : associatedPageIds[0] || null; await write(user.uid, { pageId: primaryPageId, pageIds: associatedPageIds, capability: "tasks", type: "task", title: title.trim(), date: todayKey(new Date(), getConfiguredTimeZone()), dueDate: due, priority, status: "open", durationMinutes: null, metadata: { ...createSchedule({ recurrence: reminder, startDate: due, timezone: getConfiguredTimeZone() }), estimateMinutes: estimate ? Number(estimate) : null } }); setTitle(""); setPriority(""); setReminder("none"); setEstimate(""); } catch (err) { setError(err.message || "Unable to create task."); } finally { setSaving(false); } }
  function taskPageIds(task) {
    return associationDrafts[task.id] ?? (Array.isArray(task.pageIds) ? task.pageIds : (task.pageId ? [task.pageId] : []));
  }
  function toggleTaskAssociation(task, associatedPageId, checked) {
    setSavedAssociationId(null);
    setAssociationDrafts((current) => {
      const ids = current[task.id] ?? (Array.isArray(task.pageIds) ? task.pageIds : (task.pageId ? [task.pageId] : []));
      const nextIds = checked ? [...new Set([...ids, associatedPageId])] : ids.filter((id) => id !== associatedPageId);
      return { ...current, [task.id]: nextIds };
    });
  }
  async function saveTaskAssociations(task) {
    const pageIds = taskPageIds(task);
    const primaryPageId = pageIds.includes(task.pageId) ? task.pageId : pageIds[0] || null;
    setSavingAssociationId(task.id); setError("");
    try {
      await updateCapabilityActivity(user.uid, task.id, { pageId: primaryPageId, pageIds });
      setSavedAssociationId(task.id);
      setAssociationDrafts((current) => { const next = { ...current }; delete next[task.id]; return next; });
    } catch (err) {
      setError(err.message || "Unable to update Page associations.");
    } finally {
      setSavingAssociationId(null);
    }
  }
  function taskEditDraft(task) {
    return editDrafts[task.id] ?? { title: task.title || "", dueDate: task.dueDate || "", priority: task.priority || "" };
  }
  function updateTaskDraft(task, field, value) {
    setSavedEditId(null);
    setEditDrafts((current) => ({
      ...current,
      [task.id]: { ...(current[task.id] ?? { title: task.title || "", dueDate: task.dueDate || "", priority: task.priority || "" }), [field]: value },
    }));
  }
  async function saveTaskEdit(task) {
    const draft = taskEditDraft(task);
    if (!draft.title.trim()) { setError("Task title is required."); return; }
    setSavingEditId(task.id); setSavedEditId(null); setError("");
    try {
      await updateCapabilityActivity(user.uid, task.id, { title: draft.title.trim(), dueDate: draft.dueDate || null, priority: draft.priority || "" });
      setEditDrafts((current) => { const next = { ...current }; delete next[task.id]; return next; });
      setSavedEditId(task.id);
    } catch (err) {
      setError(err.message || "Unable to save Task changes.");
    } finally {
      setSavingEditId(null);
    }
  }
  async function changeTaskStatus(task, complete) {
    if (savingStatusId) return;
    setSavingStatusId(task.id);
    setError("");
    try {
      const zone = getConfiguredTimeZone();
      await setTaskCompletion(user.uid, task.id, complete ? todayKey(new Date(), zone) : null, zone);
    } catch (err) {
      setError(err.message || "Unable to save task status. Please retry.");
    } finally {
      setSavingStatusId(null);
    }
  }
  return <div className={card}><p className="text-sm font-semibold">Tasks</p><p className="text-xs text-parchment-300/50">{visibleTasks.length} {config.statusFilter === "completed" ? "completed" : config.statusFilter === "all" ? "tasks shown" : "open"} · deadline, priority and reminders.</p>{error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}<form onSubmit={add} className="grid grid-cols-1 md:grid-cols-5 gap-2 mt-3"><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task name" className={input}/><label className="text-[11px] text-parchment-300/60">Deadline<input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={input}/></label><label className="text-[11px] text-parchment-300/60">Priority<select required value={priority} onChange={(e) => setPriority(e.target.value)} className={input}><option value="">Choose priority</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><label className="text-[11px] text-parchment-300/60">Repeat<select value={reminder} onChange={(e) => setReminder(e.target.value)} className={input}><option value="none">No reminder</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label><label className="text-[11px] text-parchment-300/60">Estimate (minutes)<input type="number" min="1" step="1" value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="Optional" className={input}/></label><details className="md:col-span-5 rounded-lg border border-ink-700 px-3 py-2"><summary className="cursor-pointer text-xs text-parchment-300">Page associations ({selectedPageIds.length})</summary><div role="group" aria-label="Task Page associations" className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate task with ${page.name}`} checked={selectedPageIds.includes(page.id)} onChange={(event) => setSelectedPageIds((current) => event.target.checked ? [...new Set([...current, page.id])] : current.filter((id) => id !== page.id))} className="accent-brass-500"/>{page.name}</label>)}</div><p className="text-[10px] text-parchment-300/50 mt-2">A task can appear in multiple associated Pages. Showing all records in a view does not add an association. Unchecking every Page creates an unassociated task, which will not appear in associated-only views.</p></details><div className="md:col-span-5"><Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add task"}</Button></div></form><div className="space-y-3 mt-4">{grouped.map(([group, groupTasks]) => <div key={group || "all"} className="space-y-1">{group && <p className="text-[10px] uppercase tracking-wider text-parchment-300/50">{config.groupBy === "dueDate" && group !== "No deadline" ? formatDate(group) : group}</p>}{groupTasks.map((t) => <div key={t.id} data-testid="task-record" data-record-id={t.id} className={`flex items-center gap-2 border-b border-ink-700 ${config.layout === "compact" ? "py-1" : "py-2"}`}>{t.status === "completed" ? <><span role="img" aria-label={`Completed task: ${t.title}`} className="h-4 w-4 shrink-0 text-brass-400">✓</span><button type="button" disabled={Boolean(savingStatusId)} onClick={() => changeTaskStatus(t, false)} aria-label={`Reopen task: ${t.title}`} className="text-[10px] text-brass-400 disabled:opacity-40">{savingStatusId === t.id ? "Reopening…" : "Reopen"}</button></> : <button type="button" disabled={Boolean(savingStatusId)} onClick={() => changeTaskStatus(t, true)} aria-label={savingStatusId === t.id ? `Completing task: ${t.title}` : `Complete task: ${t.title}`} className="h-4 w-4 shrink-0 rounded border border-ink-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70"/>}<span className={`flex-1 min-w-0 text-sm ${t.status === "completed" ? "line-through opacity-60" : ""}`}>{t.title}</span>{config.showDueDate !== false && <span className="text-[11px] text-parchment-300/50">{t.dueDate ? formatDate(t.dueDate) : "Today"}</span>}{config.showPriority !== false && <span className="text-[10px] uppercase text-brass-400">{t.priority}</span>}{t.metadata?.estimateMinutes > 0 && <span className="text-[10px] text-parchment-300/50">{t.metadata.estimateMinutes} min</span>}<details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Edit task</summary><div role="group" aria-label={`Edit task ${t.title}`} className="absolute right-0 z-20 mt-1 w-64 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2"><label className="block text-[10px] text-parchment-300/60">Title<input aria-label={`Task title for ${t.title}`} value={taskEditDraft(t).title} onChange={(event) => updateTaskDraft(t, "title", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Due date<input type="date" aria-label={`Due date for ${t.title}`} value={taskEditDraft(t).dueDate} onChange={(event) => updateTaskDraft(t, "dueDate", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Priority<select aria-label={`Priority for ${t.title}`} value={taskEditDraft(t).priority} onChange={(event) => updateTaskDraft(t, "priority", event.target.value)} className={input}><option value="">Unassigned</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><div className="flex gap-2"><Button type="button" disabled={savingEditId === t.id} onClick={() => saveTaskEdit(t)}>{savingEditId === t.id ? "Saving…" : savedEditId === t.id ? "Saved" : "Save task"}</Button><Button type="button" secondary onClick={() => setEditDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details><details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Page links ({taskPageIds(t).length})</summary><div role="group" aria-label={`Page links for ${t.title}`} className="absolute right-0 z-10 mt-1 w-56 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate ${t.title} with ${page.name}`} checked={taskPageIds(t).includes(page.id)} onChange={(event) => toggleTaskAssociation(t, page.id, event.target.checked)} className="accent-brass-500"/>{page.name}</label>)}<div className="flex gap-2 pt-1"><Button type="button" disabled={savingAssociationId === t.id} onClick={() => saveTaskAssociations(t)}>{savingAssociationId === t.id ? "Saving…" : savedAssociationId === t.id ? "Saved" : "Save links"}</Button><Button type="button" secondary onClick={() => setAssociationDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details></div>)}</div>)}</div></div>;
}

function Timer({ user, pageId, items }) {
  const [run, setRun] = useState(false), [started, setStarted] = useState(null), [elapsed, setElapsed] = useState(0), [title, setTitle] = useState(""), [manual, setManual] = useState("");
  useEffect(() => { if (!run) return undefined; const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000); return () => clearInterval(id); }, [run, started]);
  const manualWrite = useActivityWriter();
  const sessionId = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function start() {
    sessionId.current = createCapabilityActivityId(user.uid);
    setStarted(Date.now());
    setRun(true);
    setError("");
  }
  async function save(minutes, startedAt = null) {
    if (saving) return;
    if (!Number.isFinite(Number(minutes)) || Number(minutes) <= 0) {
      setError("Enter a duration greater than zero.");
      return;
    }
    const record = {
      pageId, capability: "timeTracking", type: "time_entry", title: title.trim() || "Time entry",
      date: todayKey(new Date(), getConfiguredTimeZone()), durationMinutes: Number(minutes),
      status: "completed", metadata: { startedAt, source: startedAt ? "timer" : "manual" },
    };
    setSaving(true);
    setError("");
    try {
      if (startedAt) {
        await createActivityOnce(user.uid, sessionId.current, record);
        setRun(false);
        setElapsed(0);
        setStarted(null);
        setTitle("");
      } else {
        await manualWrite(user.uid, record);
        setManual("");
      }
    } catch {
      setError("Could not confirm this time entry. Retry to check the same entry.");
    } finally {
      setSaving(false);
    }
  }
  const total = items.filter((i) => i.capability === "timeTracking").reduce((s, i) => s + (i.durationMinutes || 0), 0);
  return <div className={card}><div className="flex justify-between"><div><p className="text-sm font-semibold">Timer</p><p className="text-xs text-parchment-300/50">{total} minutes recorded.</p></div><span className="text-2xl tabular-nums">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}</span></div><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Activity" className={input}/><div className="flex gap-2 mt-2"><Button disabled={saving} onClick={() => run ? save(Math.max(1, Math.round(elapsed / 60)), started) : start()}>{run ? "Stop & save" : "Start timer"}</Button><input type="number" min="1" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Manual min" className={input}/><Button secondary disabled={saving || !manual} onClick={() => save(manual)}>Add manual</Button></div>{error && <p role="alert">{error}</p>}</div>;
}

function Habits({ user, pageId, items, config }) {
  const [name, setName] = useState("");
  const [cadence, setCadence] = useState(normalizeHabitCadence(config.period));
  const [targetCount, setTargetCount] = useState(normalizeHabitTargetCount(config.period, config.targetCount));
  const [reminderTime, setReminderTime] = useState(config.reminderTime || "");
  const [editingHabitId, setEditingHabitId] = useState("");
  const [editDraft, setEditDraft] = useState({ name: "", cadence: "daily", targetCount: 1, reminderTime: "" });
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [legacyCounts, setLegacyCounts] = useState(null);
  const [legacyImporting, setLegacyImporting] = useState(false);
  const busyRef = useRef(false);
  const write = useActivityWriter();
  const preferences = usePreferences();
  const today = useToday(preferences.timeZone);
  const weekStartsOn = Number.isInteger(preferences.weekStartsOn) ? preferences.weekStartsOn : 0;

  useEffect(() => {
    setCadence(normalizeHabitCadence(config.period));
    setTargetCount(normalizeHabitTargetCount(config.period, config.targetCount));
    setReminderTime(config.reminderTime || "");
  }, [config.period, config.targetCount, config.reminderTime]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;
    getLegacyHabitCounts(user.uid, pageId || null)
      .then((counts) => { if (active) setLegacyCounts(counts); })
      .catch((err) => { if (active) setError(err.message || "Unable to inspect legacy habit data."); });
    return () => { active = false; };
  }, [user?.uid, pageId]);

  const habits = items.filter((item) => item.capability === "habits" && item.type === "habit" && !item.deletedAt);
  const checkins = items.filter((item) => item.capability === "habits" && item.type === "habit_checkin" && !item.deletedAt);
  const visibleHabits = habits.filter((habit) => showArchived || habit.status !== "archived");

  function habitCadence(habit) {
    return normalizeHabitCadence(habit.metadata?.cadence);
  }

  function habitTarget(habit) {
    return normalizeHabitTargetCount(habitCadence(habit), habit.metadata?.targetCount);
  }

  function progress(habit) {
    return getHabitPeriodProgress(checkins, habit.id, habitCadence(habit), today, habitTarget(habit), weekStartsOn);
  }

  function streak(habit) {
    return calculateHabitStreak(checkins, habit.id, habitCadence(habit), today, habitTarget(habit), weekStartsOn);
  }

  async function add(e) {
    e.preventDefault();
    if (busyRef.current) return;
    if (!name.trim()) {
      setError("Enter a habit name.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await write(user.uid, {
        pageId: pageId || null,
        capability: "habits",
        type: "habit",
        title: name.trim(),
        date: today,
        status: "active",
        metadata: {
          cadence: normalizeHabitCadence(cadence),
          targetCount: normalizeHabitTargetCount(cadence, targetCount),
          reminderTime: reminderTime || null,
        },
      });
      setName("");
      setMessage("Habit saved.");
    } catch (err) {
      setError(err.message || "Unable to save habit.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function beginEdit(habit) {
    setEditingHabitId(habit.id);
    setEditDraft({
      name: habit.title || "",
      cadence: habitCadence(habit),
      targetCount: habitTarget(habit),
      reminderTime: habit.metadata?.reminderTime || "",
    });
    setError("");
    setMessage("");
  }

  async function saveEdit(e, habit) {
    e.preventDefault();
    if (busyRef.current) return;
    if (!editDraft.name.trim()) {
      setError("Enter a habit name.");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      await updateCapabilityActivity(user.uid, habit.id, {
        title: editDraft.name.trim(),
        status: "active",
        metadata: {
          ...(habit.metadata || {}),
          cadence: normalizeHabitCadence(editDraft.cadence),
          targetCount: normalizeHabitTargetCount(editDraft.cadence, editDraft.targetCount),
          reminderTime: editDraft.reminderTime || null,
        },
      });
      setEditingHabitId("");
      setMessage("Habit updated. Existing check-in history was preserved.");
    } catch (err) {
      setError(err.message || "Unable to update habit.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function setArchived(habit, archived) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await updateCapabilityActivity(user.uid, habit.id, { status: archived ? "archived" : "active" });
      setMessage(archived ? "Habit archived. Its history is preserved." : "Habit restored.");
    } catch (err) {
      setError(err.message || "Unable to update habit status.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function check(habit) {
    if (busyRef.current) return;
    const current = progress(habit);
    if (current.complete || current.checkedInToday) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    setMessage("Saving check-in…");
    try {
      await createActivityOnce(user.uid, getHabitCheckinId(habit.id, today), {
        pageId: habit.pageId || pageId || null,
        pageIds: [...new Set([...(Array.isArray(habit.pageIds) ? habit.pageIds : []), ...(habit.pageId ? [habit.pageId] : []), ...(pageId ? [pageId] : [])])],
        capability: "habits",
        type: "habit_checkin",
        title: habit.title,
        date: today,
        status: "completed",
        metadata: { habitId: habit.id, cadence: habitCadence(habit) },
      });
      setMessage("Check-in saved.");
    } catch (err) {
      setMessage("");
      setError(err.message || "Unable to save habit check-in.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function importLegacyHabits() {
    if (busyRef.current || !legacyCounts?.habits || legacyCounts.habitsImported) return;
    busyRef.current = true;
    setBusy(true);
    setLegacyImporting(true);
    setError("");
    setMessage("");
    try {
      const result = await migrateHabits(user.uid, pageId || null);
      const counts = await getLegacyHabitCounts(user.uid, pageId || null);
      setLegacyCounts(counts);
      setMessage(result.skipped
        ? "Legacy habits were already imported. Existing source data remains intact."
        : `Imported ${result.count} legacy habit and check-in records. Original habit data remains intact.`);
    } catch (err) {
      setError(err.message || "Unable to import legacy habits. You can retry safely.");
    } finally {
      busyRef.current = false;
      setBusy(false);
      setLegacyImporting(false);
    }
  }

  return <div className={card}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p className="text-sm font-semibold">Habits</p>
        <p className="text-xs text-parchment-300/50">Cadence, targets, adherence and streaks. Missed periods remain visible in history.</p>
      </div>
      <label className="flex items-center gap-2 text-xs text-parchment-300/70">
        <input type="checkbox" checked={showArchived} onChange={(event) => setShowArchived(event.target.checked)} />
        Show archived
      </label>
    </div>

    {error && <p role="alert" className="mt-2 text-xs text-clay-300">{error}</p>}
    {message && <p role="status" className="mt-2 text-xs text-brass-300">{message}</p>}

    {legacyCounts?.habits > 0 && (
      <div className="mt-3 rounded-lg border border-ink-600 bg-ink-700/30 p-3">
        <p className="text-xs">Found {legacyCounts.habits} legacy habit definitions. Import them into the shared Habits records{pageId ? " for this Page" : ""}; original definitions and logs will remain untouched.</p>
        {legacyCounts.habitsImported
          ? <p className="mt-2 text-xs text-brass-300">Legacy habits already imported.</p>
          : <div className="mt-2"><Button type="button" disabled={legacyImporting || busy} onClick={importLegacyHabits}>{legacyImporting ? "Importing…" : "Import legacy habits"}</Button></div>}
      </div>
    )}

    <form onSubmit={add} className="grid grid-cols-1 md:grid-cols-[minmax(150px,1fr)_auto_auto_auto_auto] gap-2 mt-3">
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Habit name" aria-label="Habit name" className={input}/>
      <select value={cadence} onChange={(event) => { setCadence(event.target.value); setTargetCount(normalizeHabitTargetCount(event.target.value, targetCount)); }} aria-label="Habit cadence" className={input}>
        <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
      </select>
      <label className="text-[10px] text-parchment-300/60">Target / period
        <input type="number" min="1" max={cadence === "weekly" ? 7 : cadence === "monthly" ? 31 : 1} disabled={cadence === "daily"} value={targetCount} onChange={(event) => setTargetCount(event.target.value)} aria-label="Habit target per period" className={input}/>
      </label>
      <label className="text-[10px] text-parchment-300/60">Reminder (optional)
        <input type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} aria-label="Habit reminder time" className={input}/>
      </label>
      <div className="flex items-end"><Button type="submit" disabled={busy}>Add habit</Button></div>
    </form>

    <div className="space-y-3 mt-4">
      {visibleHabits.map((habit) => {
        const cadenceValue = habitCadence(habit);
        const target = habitTarget(habit);
        const current = progress(habit);
        const habitHistory = checkins.filter((item) => item.metadata?.habitId === habit.id).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
        const periodHistory = getHabitHistoryPeriods(checkins, habit.id, cadenceValue, today, target, cadenceValue === "daily" ? 14 : 8, weekStartsOn);
        const streakValue = streak(habit);
        const periodUnit = cadenceValue === "weekly" ? "weeks" : cadenceValue === "monthly" ? "months" : "days";
        const archived = habit.status === "archived";
        return <div key={habit.id} className="rounded-lg border border-ink-700 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{habit.title}</p>
              <p className="text-[10px] text-parchment-300/50">{cadenceValue} · target {target} per period · {habit.metadata?.reminderTime || "No reminder"}</p>
            </div>
            <span className="text-xs text-parchment-300/70">{current.count}/{target} this period</span>
            <span className="text-xs text-brass-400">{streakValue} {periodUnit} streak</span>
            {!archived && <Button type="button" disabled={busy || current.complete || current.checkedInToday} onClick={() => check(habit)}>Check in</Button>}
            {!archived && <Button type="button" secondary disabled={busy} onClick={() => beginEdit(habit)}>Edit</Button>}
            <Button type="button" secondary disabled={busy} onClick={() => setArchived(habit, !archived)}>{archived ? "Restore" : "Archive"}</Button>
          </div>

          {editingHabitId === habit.id && (
            <form onSubmit={(event) => saveEdit(event, habit)} className="grid grid-cols-1 md:grid-cols-[minmax(150px,1fr)_auto_auto_auto_auto] gap-2 mt-3 border-t border-ink-700 pt-3">
              <input value={editDraft.name} onChange={(event) => setEditDraft((currentDraft) => ({ ...currentDraft, name: event.target.value }))} aria-label="Edit habit name" className={input}/>
              <select value={editDraft.cadence} onChange={(event) => setEditDraft((currentDraft) => ({ ...currentDraft, cadence: event.target.value, targetCount: normalizeHabitTargetCount(event.target.value, currentDraft.targetCount) }))} aria-label="Edit habit cadence" className={input}>
                <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
              </select>
              <label className="text-[10px] text-parchment-300/60">Target / period
                <input type="number" min="1" max={editDraft.cadence === "weekly" ? 7 : editDraft.cadence === "monthly" ? 31 : 1} disabled={editDraft.cadence === "daily"} value={editDraft.targetCount} onChange={(event) => setEditDraft((currentDraft) => ({ ...currentDraft, targetCount: event.target.value }))} aria-label="Edit habit target" className={input}/>
              </label>
              <label className="text-[10px] text-parchment-300/60">Reminder (optional)
                <input type="time" value={editDraft.reminderTime} onChange={(event) => setEditDraft((currentDraft) => ({ ...currentDraft, reminderTime: event.target.value }))} aria-label="Edit habit reminder" className={input}/>
              </label>
              <div className="flex items-end gap-2"><Button type="submit" disabled={busy}>Save</Button><Button type="button" secondary disabled={busy} onClick={() => setEditingHabitId("")}>Cancel</Button></div>
            </form>
          )}

          <details className="mt-2 text-xs">
            <summary className="cursor-pointer text-parchment-300/70">History ({habitHistory.length} check-ins)</summary>
            <ul className="mt-2 flex flex-wrap gap-2">
              {periodHistory.map((period) => <li key={period.periodKey} className="rounded bg-ink-700/50 px-2 py-1">{period.periodKey} · {period.count}/{period.target} · {period.status}</li>)}
            </ul>
          </details>
        </div>;
      })}
      {!visibleHabits.length && <p className="text-xs text-parchment-300/50">{showArchived ? "No habits to display." : "No active habits yet. Add one above."}</p>}
    </div>
  </div>;
}

function Goals({ user, pageId, items }) {
  const [title, setTitle] = useState(""), [target, setTarget] = useState(""), [unit, setUnit] = useState(""), [period, setPeriod] = useState("open"), [progress, setProgress] = useState({});
  const goals = items.filter((i) => i.capability === "goals" && i.type === "goal");
  const updates = items.filter((i) => i.capability === "goals" && i.type === "goal_progress");
  const writeGoal = useActivityWriter();
  const writeProgress = useActivityWriter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function add(e) {
    e.preventDefault();
    if (saving) return;
    if (!title.trim() || !Number.isFinite(Number(target)) || Number(target) <= 0) {
      setError("Give the goal a name and a target greater than zero.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await writeGoal(user.uid, {
        pageId, capability: "goals", type: "goal", title, date: todayKey(new Date(), getConfiguredTimeZone()),
        status: "active", value: Number(target), unit,
        metadata: { period, target: createTarget({ title, target, unit, period, type: "value" }) },
      });
      setTitle(""); setTarget(""); setUnit("");
    } catch {
      setError("Unable to confirm this goal. Retry with the same details.");
    } finally {
      setSaving(false);
    }
  }
  async function log(g) {
    if (saving) return;
    const value = Number(progress[g.id]);
    if (!progress[g.id]?.trim() || !Number.isFinite(value)) {
      setError("Enter a progress amount.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await writeProgress(user.uid, {
        pageId, capability: "goals", type: "goal_progress", title: g.title,
        date: todayKey(new Date(), getConfiguredTimeZone()), status: "completed", value,
        unit: g.unit, metadata: { goalId: g.id }, targetId: g.id,
      });
      setProgress(p => ({ ...p, [g.id]: "" }));
    } catch {
      setError("Unable to confirm progress. Retry with the same amount.");
    } finally {
      setSaving(false);
    }
  }
  function current(g) { return updates.filter((u) => u.metadata?.goalId === g.id).reduce((sum, u) => sum + Number(u.value || 0), 0); }
  return <div className={card}><p className="text-sm font-semibold">Goals</p><p className="text-xs text-parchment-300/50 mt-1">Use this when you have a measurable outcome. The target is the destination; each progress entry moves the goal toward it.</p><form onSubmit={add} className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-3"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Goal" className={input}/><input type="number" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Target" className={input}/><input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className={input}/><select value={period} onChange={(e) => setPeriod(e.target.value)} className={input}><option value="open">Open</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select><div className="md:col-span-4"><Button type="submit" disabled={saving}>Add goal</Button></div></form>{error && <p role="alert">{error}</p>}<div className="mt-4 space-y-3">{goals.map((g) => { const currentValue = current(g); const pct = Math.min(100, Math.round((currentValue / Math.max(1, Number(g.value))) * 100)); return <div key={g.id} className="border-b border-ink-700 pb-3"><div className="flex justify-between text-sm"><span>{g.title}</span><span>{currentValue} / {g.value} {g.unit}</span></div><div className="h-2 bg-ink-700 rounded mt-2"><div className="h-full bg-brass-500 rounded" style={{ width: pct + "%" }}/></div><div className="flex gap-2 mt-2"><input type="number" value={progress[g.id] || ""} onChange={(e) => setProgress((p) => ({ ...p, [g.id]: e.target.value }))} placeholder="Add progress" className={input}/><Button secondary disabled={saving} onClick={() => log(g)}>Log</Button></div></div>; })}</div></div>;
}

function Workout({ user, pageId, items }) {
  const write = useActivityWriter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [exercise, setExercise] = useState(""), [sets, setSets] = useState(""), [reps, setReps] = useState(""), [load, setLoad] = useState(""), [duration, setDuration] = useState("");
  const logs = items.filter((i) => i.capability === "workout" && i.type === "workout");
  const sessions = new Set(logs.slice(0, 20).map((entry) => entry.date)).size;
  const volume = logs.slice(0, 20).reduce((sum, entry) => sum + Number(entry.metadata?.sets || 0) * Number(entry.metadata?.reps || 0) * Number(entry.metadata?.load || 0), 0);
  async function add(event) {
    event.preventDefault();
    if (saving) return;
    const counts = [sets, reps].map(Number);
    const counted = counts.every((n) => Number.isSafeInteger(n) && n > 0);
    const timed = Number.isFinite(Number(duration)) && Number(duration) > 0;
    if (!exercise.trim() || (!counted && !timed) || ((sets || reps) && !counted) ||
        (duration && !timed) || !Number.isFinite(Number(load)) || Number(load) < 0) {
      setError("Enter an exercise and either minutes or whole sets and reps. Load must be zero or greater.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await write(user.uid, {
        pageId, capability: "workout", type: "workout", title: exercise.trim(),
        date: todayKey(new Date(), getConfiguredTimeZone()), status: "completed",
        durationMinutes: timed ? Number(duration) : null,
        metadata: { sets: counts[0] || null, reps: counts[1] || null, load: load ? Number(load) : null, loadUnit: "kg" },
      });
      setExercise(""); setSets(""); setReps(""); setLoad(""); setDuration("");
    } catch {
      setError("Unable to save the workout. Check your connection and retry.");
    } finally {
      setSaving(false);
    }
  }
  return <div className={card}><p className="text-sm font-semibold">Workouts</p><p className="text-xs text-parchment-300/50 mt-1">Log exercises and use sets × reps × load to see recent training volume.</p><div className="grid grid-cols-2 gap-2 mt-3"><div className="rounded bg-ink-700/50 p-2"><b>{sessions}</b><p className="text-[10px] text-parchment-300/50">Recent sessions</p></div><div className="rounded bg-ink-700/50 p-2"><b>{volume}</b><p className="text-[10px] text-parchment-300/50">Recent volume</p></div></div>{error && <p role="alert" className="mt-2 text-sm text-clay-300">{error}</p>}
    <form onSubmit={add}><fieldset disabled={saving} className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3"><input value={exercise} onChange={(e) => setExercise(e.target.value)} aria-label="Exercise" placeholder="Exercise" className={input}/><input type="number" value={sets} onChange={(e) => setSets(e.target.value)} aria-label="Sets" placeholder="Sets" className={input}/><input type="number" value={reps} onChange={(e) => setReps(e.target.value)} aria-label="Reps" placeholder="Reps" className={input}/><input type="number" value={load} onChange={(e) => setLoad(e.target.value)} aria-label="Load in kg" step="any" placeholder="Load (kg)" className={input}/><input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="Minutes" step="any" placeholder="Minutes" className={input}/><div className="col-span-2 md:col-span-5"><Button type="submit">Add workout</Button></div></fieldset></form><div className="space-y-2 mt-4">{logs.slice(0,8).map((l) => <div key={l.id} className="flex gap-3 text-sm border-b border-ink-700 pb-2"><span className="flex-1">{l.title}</span><span className="text-xs text-parchment-300/50">{l.metadata?.sets || "—"}×{l.metadata?.reps || "—"}{l.metadata?.load ? " · " + l.metadata.load + (l.metadata.loadUnit || "") : ""}{l.durationMinutes ? " · " + l.durationMinutes + "m" : ""}</span><span className="text-xs text-parchment-300/40">{formatDate(l.date)}</span></div>)}</div></div>;
}
function Measurements({ user, pageId, items }) {
  const write = useActivityWriter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("Weight"), [value, setValue] = useState(""), [unit, setUnit] = useState("kg");
  const logs = items.filter((i) => i.capability === "measurements" && i.type === "measurement")
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) ||
      (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  // Compare only like units and leave legacy values untouched.
  const previous = new Map();
  const changes = new Map();
  for (const entry of [...logs].reverse()) {
    const key = JSON.stringify([entry.title, entry.unit]);
    const before = previous.get(key);
    if (Number.isFinite(before) && Number.isFinite(entry.value)) {
      changes.set(entry.id, Number((entry.value - before).toFixed(6)));
    }
    previous.set(key, entry.value);
  }
  async function add(event) {
    event.preventDefault();
    if (saving) return;
    const amount = Number(value);
    const title = name.trim();
    const units = unit.trim();
    if (!title || !units || !value || !Number.isFinite(amount) || (/^(weight|body weight)$/i.test(title) && amount <= 0)) {
      setError("Enter a name, number and unit. Weight must be positive.");
      return;
    }
    if (/^(weight|body weight)$/i.test(title) && !/^(kg|g|lb|lbs|st)$/i.test(units)) {
      setError("Choose kg, g, lb, lbs or st for weight.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await write(user.uid, {
        pageId, capability: "measurements", type: "measurement", title,
        date: todayKey(new Date(), getConfiguredTimeZone()), value: amount, unit: units, status: "completed",
      });
      setValue("");
    } catch {
      setError("Unable to save. Check your connection and retry with the same details.");
    } finally {
      setSaving(false);
    }
  }
  return <div className={card}>
    <h2 className="text-sm font-semibold">Measurements</h2>
    <form onSubmit={add} className="mt-3">
      <fieldset disabled={saving} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <label className="text-xs">Measurement name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Measurement name" className={input}/></label>
        <label className="text-xs">Value<input type="number" inputMode="decimal" step="any" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value" className={input}/></label>
        <label className="text-xs">Unit<input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="Unit" className={input}/></label>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Log"}</Button>
      </fieldset>
      {error && <p className="text-sm text-clay-300 mt-2" role="alert">{error}</p>}
    </form>
    <h3 className="text-sm font-medium mt-5">History</h3>
    {!logs.length && <p className="text-sm mt-2">No measurements yet.</p>}
    <ul className="mt-2 space-y-2">{logs.map((entry) => (
      <li key={entry.id} className="rounded-lg bg-ink-700/40 p-3">
        <div className="flex flex-wrap justify-between gap-2 text-sm break-words">
          <span>{entry.title}</span><span>{entry.value} {entry.unit}</span>
        </div>
        {changes.has(entry.id) && <p className="text-xs text-parchment-300">{changes.get(entry.id) > 0 ? "+" : ""}{changes.get(entry.id)} {entry.unit} since previous</p>}
        <time className="text-xs text-parchment-300" dateTime={entry.date}>{formatDate(entry.date)}</time>
      </li>
    ))}</ul>
  </div>;
}
function Analytics({ items }) {
  const [range, setRange] = useState(7);
  const insight = useMemo(() => summarizeInsights(items, { range, timeZone: getConfiguredTimeZone() }), [items, range]);
  const rangeItems = useMemo(() => items.filter((item) => item.date && insight.days.some((day) => day.date === item.date) && !item.deletedAt), [items, insight.days]);
  const focus = rangeItems.filter((i) => i.capability === "focus").reduce((s, i) => s + Number(i.durationMinutes || 0), 0);
  const tracked = rangeItems.filter((i) => i.capability === "timeTracking").reduce((s, i) => s + Number(i.durationMinutes || 0), 0);
  const tasks = rangeItems.filter((i) => i.capability === "tasks" && i.status === "completed").length;
  const workouts = rangeItems.filter((i) => i.capability === "workout").length;
  const maxMinutes = Math.max(1, ...insight.days.map((day) => day.minutes));
  return <div className={card}>
    <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">Analytics</p><p className="text-xs text-parchment-300/50">{range}-day activity, targets, schedules and history for this Page.</p></div>
      <div className="flex gap-1" role="group" aria-label="Analytics range">{[7, 30].map((n) => <button key={n} type="button" onClick={() => setRange(n)} aria-pressed={range === n} className={`px-2 py-1 rounded text-[11px] ${range === n ? "bg-brass-500 text-ink-950" : "bg-ink-700"}`}>{n}d</button>)}</div></div>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-3">
      <div className="rounded bg-ink-700/50 p-2"><b>{focus}m</b><p className="text-[10px] text-parchment-300/50">Focus</p></div><div className="rounded bg-ink-700/50 p-2"><b>{tracked}m</b><p className="text-[10px] text-parchment-300/50">Tracked</p></div><div className="rounded bg-ink-700/50 p-2"><b>{tasks}</b><p className="text-[10px] text-parchment-300/50">Tasks</p></div><div className="rounded bg-ink-700/50 p-2"><b>{workouts}</b><p className="text-[10px] text-parchment-300/50">Workouts</p></div><div className="rounded bg-ink-700/50 p-2"><b>{insight.value}</b><p className="text-[10px] text-parchment-300/50">Tracked value</p></div>
    </div>
    {insight.total === 0 ? <p className="text-xs text-parchment-300/50 mt-4">No activity recorded in this range yet.</p> : <div className={`grid ${range === 30 ? "grid-cols-10" : "grid-cols-7"} gap-1 mt-4`}>{insight.days.map((day) => <div key={day.date} className="text-center"><div className="h-20 bg-ink-700/60 rounded flex items-end overflow-hidden"><div className="w-full bg-brass-500" style={{ height: Math.max(4, Math.round((day.minutes / maxMinutes) * 100)) + "%" }} /></div><p className="text-[8px] text-parchment-300/50 mt-1">{day.date.slice(5)}</p></div>)}</div>}
  </div>;
}
function CustomCapability({ user, pageId, definition }) {
  const write = useActivityWriter();
  const fields = Array.isArray(definition?.fields) ? definition.fields : [];
  const [values, setValues] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  try {
    validateFieldSchema(fields);
  } catch (schemaError) {
    return <p role="alert" className={card}>{definition?.name} — {schemaError.message}</p>;
  }
  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setError("");
    try {
      const normalized = normalizeFieldValues(fields, values);
      if (Object.values(normalized).every(isEmptyFieldValue)) {
        setError("Enter at least one value.");
        return;
      }
      setSaving(true);
      await write(user.uid, {
        pageId, capability: "custom:" + definition.id, type: "custom_record", title: definition.name,
        date: todayKey(new Date(), getConfiguredTimeZone()), status: "completed", metadata: { values: normalized },
      });
      setValues({});
    } catch (err) {
      setError(err.message || "Unable to save this record.");
    } finally {
      setSaving(false);
    }
  }
  return <div className={card}><p className="text-sm font-semibold">{definition?.name || "Custom capability"}</p><p className="text-xs text-parchment-300/50">{definition?.description || "Reusable user-defined records."}</p>{fields.length ? <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">{fields.map((f) => <label key={f.id} className="text-xs">{f.name}{f.required ? " *" : ""}<FieldInput disabled={saving} field={f} value={values[f.id]} onChange={value => setValues(v => ({ ...v, [f.id]: value }))}/></label>)}<div className="md:col-span-2">{error && <p role="alert" className="text-clay-300">{error}</p>}<Button type="submit" disabled={saving}>{saving ? "Saving…" : "Record"}</Button></div></form> : <p className="text-xs text-parchment-300/50 mt-3">Configure fields for this capability in Settings.</p>}</div>;
}

export default function PageCapabilityRuntime({ user, pageId, capabilities, capabilityConfig = {}, globalToolConfig = {}, userCapabilities = [], onlyCapability = null, viewKey = "default", pageOptions = null }) {
  const [items, setItems] = useState([]);
  const [readFailed, setReadFailed] = useState(false);
  const [subscribedPages, setSubscribedPages] = useState([]);
  const hasPageOptions = Array.isArray(pageOptions);
  const availablePages = hasPageOptions ? pageOptions : subscribedPages;

  const active = useMemo(() => (capabilities || []).filter((key) => !onlyCapability || key === onlyCapability), [capabilities, onlyCapability]);
  const toolConfigs = useMemo(() => Object.fromEntries(
    active
      .filter((key) => !key.startsWith("custom:") && getToolDefinition(key))
      .map((key) => [key, resolveToolViewConfig(key, viewKey, globalToolConfig[key], capabilityConfig[key])])
  ), [active, viewKey, globalToolConfig, capabilityConfig]);
  const needsAllRecords = Object.values(toolConfigs).some((config) => config.recordScope === "all");
  const needsPages = active.includes("tasks");
  useEffect(() => {
    if (!needsPages || hasPageOptions) return undefined;
    return subscribePages(user.uid, setSubscribedPages);
  }, [user.uid, needsPages, hasPageOptions]);
  useEffect(() => subscribeCapabilityActivity(
    user.uid,
    { pageId: needsAllRecords ? null : pageId, capabilities: active.includes("analytics") ? [] : active, limit: 0,
      onError: () => setReadFailed(true) },
    rows => { setReadFailed(false); setItems(rows); }
  ), [user, pageId, active, needsAllRecords]);
  const itemsFor = (key) => {
    if (toolConfigs[key]?.recordScope === "all") return items;
    if (needsAllRecords && pageId) {
      return items.filter((item) => item.pageId === pageId || item.pageIds?.includes(pageId));
    }
    return items;
  };
  const built = active.filter((key) => !key.startsWith("custom:"));
  const custom = active.filter((key) => key.startsWith("custom:"));
  const has = (key) => built.includes(key);
  const implemented = new Set(getPageRuntimeToolKeys());
  const unsupported = built.filter((key) => !implemented.has(key));
  if (!active.length) return null;
  if (readFailed) return <p role="alert">Unable to load activity. <button className="underline" onClick={() => window.location.reload()}>Retry</button></p>;
  return <section className="space-y-4">
    {has("tasks") && <Tasks user={user} pageId={pageId} items={itemsFor("tasks")} config={toolConfigs.tasks} availablePages={availablePages}/>}
    {has("focus") && <Focus user={user} pageId={pageId} items={itemsFor("focus")} config={toolConfigs.focus}/>}
    {has("timeTracking") && <Timer user={user} pageId={pageId} items={itemsFor("timeTracking")}/>}
    {has("habits") && <Habits user={user} pageId={pageId} items={itemsFor("habits")} config={toolConfigs.habits}/>}
    
    {has("goals") && <Goals user={user} pageId={pageId} items={itemsFor("goals")}/>}
    {has("workout") && <Workout user={user} pageId={pageId} items={itemsFor("workout")}/>}
    {has("measurements") && <Measurements user={user} pageId={pageId} items={itemsFor("measurements")}/>}
    
    
    {has("analytics") && <Analytics items={itemsFor("analytics")}/>}
    {unsupported.length > 0 && <div className={card}><p className="text-sm font-semibold">Capability preserved</p><p className="text-xs text-parchment-300/60 mt-1">This capability is retained for compatibility, but its Page runtime is not implemented yet.</p><div className="flex flex-wrap gap-2 mt-3">{unsupported.map((key) => <span key={key} className="px-2 py-1 rounded bg-ink-700 text-xs text-parchment-300">{key}</span>)}</div></div>}
    {custom.map((key) => <CustomCapability key={key} user={user} pageId={pageId} definition={userCapabilities.find((capability) => "custom:" + capability.id === key)}/>)}
  </section>;
}
