import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { addCapabilityActivity, setCapabilityActivity, updateCapabilityActivity, softDeleteCapabilityActivity, subscribeCapabilityActivity } from "../data/capabilityActivity";
import { calculateHabitStreak, isHabitDue } from "../domain/habits.js";
import { todayKey, formatDate } from "../lib/dates";
import { createSchedule, createTarget, nextScheduledDate, summarizeInsights } from "../data/planning";
import { subscribePages } from "../data/pages";
import { subscribeNodes } from "../data/nodes";
import { getPageRuntimeToolKeys, getToolDefinition, resolveToolViewConfig } from "../tools/registry.js";

const card = "rounded-xl border border-ink-700 bg-ink-800/40 p-4";
const input = "w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500";
const getConfiguredTimeZone = () => document.documentElement.dataset.timeZone || "Asia/Kolkata";

const Button = ({ children, onClick, disabled = false, secondary = false, type = "button", ...props }) => (
  <button type={type} onClick={onClick} disabled={disabled} {...props} className={secondary ? "px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70" : "px-3 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70"}>{children}</button>
);

function Focus({ user, pageId, config, items }) {
  const [focus, setFocus] = useState(Number(config.focusMinutes) || 25);
  const [breakMin, setBreakMin] = useState(Number(config.breakMinutes) || 5);
  const [phase, setPhase] = useState("focus");
  const [left, setLeft] = useState((Number(config.focusMinutes) || 25) * 60);
  const [run, setRun] = useState(false);
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [sessionPending, setSessionPending] = useState(false);
  const [sessionSaving, setSessionSaving] = useState(false);
  const timer = useRef(null);
  const completionInProgress = useRef(false);
  const pendingSession = useRef(null);

  useEffect(() => {
    if (pendingSession.current) return;
    const nextFocus = Number(config.focusMinutes) || 25;
    const nextBreak = Number(config.breakMinutes) || 5;
    setFocus(nextFocus);
    setBreakMin(nextBreak);
    setPhase("focus");
    setRun(false);
    setLeft(nextFocus * 60);
  }, [config.focusMinutes, config.breakMinutes]);

  const validFocus = Number.isInteger(Number(focus)) && Number(focus) >= 1 && Number(focus) <= 240;
  const validBreak = Number.isInteger(Number(breakMin)) && Number(breakMin) >= 1 && Number(breakMin) <= 60;
  const completed = items.filter((item) => item.capability === "focus" && item.type === "focus_completed");

  const complete = useCallback(async () => {
    if (completionInProgress.current) return;
    completionInProgress.current = true;
    setSessionSaving(true);
    setRun(false);

    if (phase === "focus") {
      if (!pendingSession.current) {
        const randomId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        pendingSession.current = {
          id: `focus-${randomId}`,
          data: {
            pageId,
            capability: "focus",
            type: "focus_completed",
            title: label || "Focus session",
            date: todayKey(new Date(), getConfiguredTimeZone()),
            durationMinutes: Number(focus),
            status: "completed",
            metadata: { taskTitle: label || null },
          },
        };
      }

      setSessionPending(true);
      setError("");
      try {
        await setCapabilityActivity(user.uid, pendingSession.current.id, pendingSession.current.data);
        pendingSession.current = null;
        setSessionPending(false);
        setLabel("");
        setPhase("break");
        setLeft(Number(breakMin) * 60);
      } catch (err) {
        setError(err.message || "Unable to save the completed focus session. Retry saving before continuing.");
      } finally {
        completionInProgress.current = false;
        setSessionSaving(false);
      }
      return;
    }

    setPhase("focus");
    setLeft(Number(focus) * 60);
    completionInProgress.current = false;
    setSessionSaving(false);
  }, [breakMin, focus, label, pageId, phase, user.uid]);

  useEffect(() => {
    if (!run) return undefined;
    const tick = () => setLeft((value) => Math.max(0, value - 1));
    timer.current = setInterval(tick, 1000);
    return () => clearInterval(timer.current);
  }, [run]);

  useEffect(() => {
    if (run && left === 0) void complete();
  }, [run, left, complete]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return <div className={card}>
    <div className="flex justify-between">
      <div><p className="text-sm font-semibold">Focus Sessions</p><p className="text-xs text-parchment-300/50">{completed.reduce((s, x) => s + (x.durationMinutes || 0), 0)} min recorded.</p></div>
      <span className="text-xs text-brass-400">{completed.length} sessions</span>
    </div>
    {error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    {!run && phase === "focus" && !sessionPending && <div className="grid grid-cols-3 gap-2 mt-3">
      <label className="text-xs">Focus<input type="number" min="1" max="240" value={focus} onChange={(e) => { setFocus(e.target.value); if (!run) setLeft(Math.max(0, Number(e.target.value) || 0) * 60); }} className={input}/></label>
      <label className="text-xs">Break<input type="number" min="1" max="60" value={breakMin} onChange={(e) => setBreakMin(e.target.value)} className={input}/></label>
      <label className="text-xs">Task / context<input value={label} onChange={(e) => setLabel(e.target.value)} className={input}/></label>
    </div>}
    <div className="flex flex-wrap justify-center gap-1 mt-3">
      <span className="text-[10px] text-parchment-300/50 mr-1 self-center">Presets:</span>
      {[[25,5],[50,10],[90,15]].map(([f,b]) => <button key={`${f}-${b}`} type="button" disabled={run || sessionPending} onClick={() => { setFocus(f); setBreakMin(b); setLeft(f * 60); setPhase("focus"); setRun(false); }} className="px-2 py-1 rounded border border-ink-600 text-[10px] hover:bg-ink-700 disabled:opacity-40">{f}/{b}</button>)}
    </div>
    {!validFocus && !run && !sessionPending && <p role="alert" className="text-xs text-clay-300 mt-2">Focus duration must be between 1 and 240 whole minutes.</p>}
    {!validBreak && !run && !sessionPending && <p role="alert" className="text-xs text-clay-300 mt-2">Break duration must be between 1 and 60 whole minutes.</p>}
    <div className="text-5xl font-display text-center py-4 tabular-nums">{mm}:{ss}</div>
    <div className="flex justify-center gap-2">
      <Button onClick={() => sessionPending ? void complete() : setRun((v) => !v)} disabled={sessionPending ? sessionSaving : !run && phase === "focus" && (!validFocus || !validBreak)}>{sessionPending ? "Retry saving session" : run ? "Pause" : "Start"}</Button>
      <Button secondary disabled={sessionPending} onClick={() => { setRun(false); setPhase("focus"); setLeft(Number(focus) * 60); setError(""); }}>Reset</Button>
    </div>
  </div>;
}
function Tasks({ user, pageId, items, config = {}, availablePages = [] }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(todayKey(new Date(), getConfiguredTimeZone()));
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
  const [archivingId, setArchivingId] = useState(null);
  const [search, setSearch] = useState("");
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
      const searchMatches = !search.trim() || String(task.title || "").toLowerCase().includes(search.trim().toLowerCase());
      return statusMatches && priorityMatches && searchMatches;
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
  }, [tasks, config.statusFilter, config.priorityFilter, config.sortBy, config.sortDirection, search]);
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
  async function add(e) { e.preventDefault(); if (!title.trim() || saving) return; if (!priority) { setError("Choose a priority before adding the task."); return; } if (estimate && (!Number.isFinite(Number(estimate)) || Number(estimate) < 1)) { setError("Estimate must be at least one minute."); return; } setSaving(true); setError(""); try { const associatedPageIds = [...new Set(selectedPageIds)]; const primaryPageId = associatedPageIds.includes(pageId) ? pageId : associatedPageIds[0] || null; await addCapabilityActivity(user.uid, { pageId: primaryPageId, pageIds: associatedPageIds, capability: "tasks", type: "task", title: title.trim(), date: todayKey(new Date(), getConfiguredTimeZone()), dueDate: due, priority, status: "open", durationMinutes: null, metadata: { ...createSchedule({ recurrence: reminder, startDate: due, timezone: getConfiguredTimeZone() }), estimateMinutes: estimate ? Number(estimate) : null } }); setTitle(""); setPriority(""); setReminder("none"); setEstimate(""); } catch (err) { setError(err.message || "Unable to create task."); } finally { setSaving(false); } }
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
  async function archive(task) {
    if (archivingId || !window.confirm("Archive " + task.title + "? Its task record will be retained.")) return;
    setArchivingId(task.id);
    setError("");
    try {
      await softDeleteCapabilityActivity(user.uid, task.id);
      setEditDrafts((current) => { const next = { ...current }; delete next[task.id]; return next; });
      setAssociationDrafts((current) => { const next = { ...current }; delete next[task.id]; return next; });
    } catch (err) {
      setError(err.message || "Unable to archive Task.");
    } finally {
      setArchivingId(null);
    }
  }
  async function reopen(task) {
    if (savingStatusId) return;
    setSavingStatusId(task.id); setError("");
    try {
      await updateCapabilityActivity(user.uid, task.id, { status: "open", completedAt: null });
    } catch (err) {
      setError(err.message || "Unable to reopen Task.");
    } finally {
      setSavingStatusId(null);
    }
  }
  async function done(t) {
    if (savingStatusId) return;
    setSavingStatusId(t.id);
    setError("");
    let completed = false;
    try {
      await updateCapabilityActivity(user.uid, t.id, { status: "completed", completedAt: todayKey(new Date(), getConfiguredTimeZone()) });
      completed = true;
      if (t.metadata?.recurrence && t.metadata.recurrence !== "none") {
        const nextDate = nextScheduledDate(t.dueDate || todayKey(new Date(), getConfiguredTimeZone()), t.metadata.recurrence, getConfiguredTimeZone());
        await addCapabilityActivity(user.uid, {
          pageId: t.pageId ?? null,
          pageIds: Array.isArray(t.pageIds) ? t.pageIds : (t.pageId ? [t.pageId] : []),
          capability: "tasks",
          type: "task",
          title: t.title,
          date: todayKey(new Date(), getConfiguredTimeZone()),
          dueDate: nextDate,
          priority: t.priority,
          status: "open",
          durationMinutes: t.durationMinutes,
          metadata: { ...t.metadata, generatedFrom: t.id },
          scheduleId: t.id,
        });
      }
    } catch (err) {
      setError(completed
        ? `Task completed, but its next recurring task could not be created. Check the task list before retrying. ${err.message || ""}`.trim()
        : err.message || "Unable to complete Task.");
    } finally {
      setSavingStatusId(null);
    }
  }
  return <div className={card}><p className="text-sm font-semibold">Tasks</p><p className="text-xs text-parchment-300/50">{visibleTasks.length} {config.statusFilter === "completed" ? "completed" : config.statusFilter === "all" ? "tasks shown" : "open"} · deadline, priority and reminders.</p>{error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}<div className="mt-3"><input type="search" aria-label="Search tasks" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks" className={input}/></div><form onSubmit={add} className="grid grid-cols-1 md:grid-cols-5 gap-2 mt-3"><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task name" className={input}/><label className="text-[11px] text-parchment-300/60">Deadline<input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={input}/></label><label className="text-[11px] text-parchment-300/60">Priority<select required value={priority} onChange={(e) => setPriority(e.target.value)} className={input}><option value="">Choose priority</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><label className="text-[11px] text-parchment-300/60">Reminder<select value={reminder} onChange={(e) => setReminder(e.target.value)} className={input}><option value="none">No reminder</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label><label className="text-[11px] text-parchment-300/60">Estimate (minutes)<input type="number" min="1" step="1" value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="Optional" className={input}/></label><details className="md:col-span-5 rounded-lg border border-ink-700 px-3 py-2"><summary className="cursor-pointer text-xs text-parchment-300">Page associations ({selectedPageIds.length})</summary><div role="group" aria-label="Task Page associations" className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate task with ${page.name}`} checked={selectedPageIds.includes(page.id)} onChange={(event) => setSelectedPageIds((current) => event.target.checked ? [...new Set([...current, page.id])] : current.filter((id) => id !== page.id))} className="accent-brass-500"/>{page.name}</label>)}</div><p className="text-[10px] text-parchment-300/50 mt-2">A task can appear in multiple associated Pages. Showing all records in a view does not add an association. Unchecking every Page creates an unassociated task, which will not appear in associated-only views.</p></details><div className="md:col-span-5"><Button type="submit" disabled={saving}>{saving ? "Adding…" : "Add task"}</Button></div></form><div className="space-y-3 mt-4">{grouped.map(([group, groupTasks]) => <div key={group || "all"} className="space-y-1">{group && <p className="text-[10px] uppercase tracking-wider text-parchment-300/50">{config.groupBy === "dueDate" && group !== "No deadline" ? formatDate(group) : group}</p>}{groupTasks.map((t) => <div key={t.id} data-testid="task-record" data-record-id={t.id} className={`flex items-center gap-2 border-b border-ink-700 ${config.layout === "compact" ? "py-1" : "py-2"}`}>{t.status === "completed" ? <><span role="img" aria-label={`Completed task: ${t.title}`} className="h-4 w-4 shrink-0 text-brass-400">✓</span><button type="button" disabled={Boolean(savingStatusId)} onClick={() => reopen(t)} aria-label={`Reopen task: ${t.title}`} className="text-[10px] text-brass-400 disabled:opacity-40">{savingStatusId === t.id ? "Reopening…" : "Reopen"}</button></> : <button type="button" disabled={Boolean(savingStatusId)} onClick={() => done(t)} aria-label={savingStatusId === t.id ? `Completing task: ${t.title}` : `Complete task: ${t.title}`} className="h-4 w-4 shrink-0 rounded border border-ink-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70"/>}<span className={`flex-1 min-w-0 text-sm ${t.status === "completed" ? "line-through opacity-60" : ""}`}>{t.title}</span>{config.showDueDate !== false && <span className="text-[11px] text-parchment-300/50">{t.dueDate ? formatDate(t.dueDate) : "Today"}</span>}{config.showPriority !== false && <span className="text-[10px] uppercase text-brass-400">{t.priority}</span>}{t.metadata?.estimateMinutes > 0 && <span className="text-[10px] text-parchment-300/50">{t.metadata.estimateMinutes} min</span>}<details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Edit task</summary><div role="group" aria-label={`Edit task ${t.title}`} className="absolute right-0 z-20 mt-1 w-64 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2"><label className="block text-[10px] text-parchment-300/60">Title<input aria-label={`Task title for ${t.title}`} value={taskEditDraft(t).title} onChange={(event) => updateTaskDraft(t, "title", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Due date<input type="date" aria-label={`Due date for ${t.title}`} value={taskEditDraft(t).dueDate} onChange={(event) => updateTaskDraft(t, "dueDate", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Priority<select aria-label={`Priority for ${t.title}`} value={taskEditDraft(t).priority} onChange={(event) => updateTaskDraft(t, "priority", event.target.value)} className={input}><option value="">Unassigned</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><div className="flex gap-2"><Button type="button" disabled={savingEditId === t.id} onClick={() => saveTaskEdit(t)}>{savingEditId === t.id ? "Saving…" : savedEditId === t.id ? "Saved" : "Save task"}</Button><Button type="button" secondary onClick={() => setEditDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details><details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Page links ({taskPageIds(t).length})</summary><div role="group" aria-label={`Page links for ${t.title}`} className="absolute right-0 z-10 mt-1 w-56 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate ${t.title} with ${page.name}`} checked={taskPageIds(t).includes(page.id)} onChange={(event) => toggleTaskAssociation(t, page.id, event.target.checked)} className="accent-brass-500"/>{page.name}</label>)}<div className="flex gap-2 pt-1"><Button type="button" disabled={savingAssociationId === t.id} onClick={() => saveTaskAssociations(t)}>{savingAssociationId === t.id ? "Saving…" : savedAssociationId === t.id ? "Saved" : "Save links"}</Button><Button type="button" secondary onClick={() => setAssociationDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details><Button type="button" secondary aria-label={`Archive task: ${t.title}`} disabled={Boolean(archivingId) || savingStatusId === t.id} onClick={() => archive(t)}>{archivingId === t.id ? "Archiving…" : "Archive"}</Button></div>)}</div>)}</div></div>;
}

function Timer({ user, pageId, items }) {
  const [run, setRun] = useState(false), [started, setStarted] = useState(null), [elapsed, setElapsed] = useState(0), [title, setTitle] = useState(""), [manual, setManual] = useState("");
  useEffect(() => { if (!run) return undefined; const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000); return () => clearInterval(id); }, [run, started]);
  async function stop() { await save(Math.max(1, Math.round(elapsed / 60)), started); setRun(false); setElapsed(0); setStarted(null); setTitle(""); }
  async function save(minutes, startedAt = null) { await addCapabilityActivity(user.uid, { pageId, capability: "timeTracking", type: "time_entry", title: title || "Time entry", date: todayKey(new Date(), getConfiguredTimeZone()), durationMinutes: Number(minutes), status: "completed", metadata: { startedAt, source: startedAt ? "timer" : "manual" } }); setManual(""); }
  const total = items.filter((i) => i.capability === "timeTracking").reduce((s, i) => s + (i.durationMinutes || 0), 0);
  return <div className={card}><div className="flex justify-between"><div><p className="text-sm font-semibold">Timer</p><p className="text-xs text-parchment-300/50">{total} minutes recorded.</p></div><span className="text-2xl tabular-nums">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}</span></div><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Activity" className={input}/><div className="flex gap-2 mt-2"><Button onClick={() => run ? stop() : (setStarted(Date.now()), setRun(true))}>{run ? "Stop & save" : "Start timer"}</Button><input type="number" min="1" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Manual min" className={input}/><Button secondary disabled={!manual} onClick={() => save(manual)}>Add manual</Button></div></div>;
}

function Habits({ user, pageId, items, config }) {
  const [name, setName] = useState("");
  const [cadence, setCadence] = useState(config.period || "daily");
  const [reminderTime, setReminderTime] = useState(config.reminderTime || "");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingCheckinId, setSavingCheckinId] = useState(null);
  const [archivingId, setArchivingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setCadence(config.period || "daily");
    setReminderTime(config.reminderTime || "");
  }, [config.period, config.reminderTime]);

  const habits = items.filter((item) => item.capability === "habits" && item.type === "habit");
  const checkins = items.filter((item) => item.capability === "habits" && item.type === "habit_checkin");
  const today = todayKey(new Date(), getConfiguredTimeZone());

  function lastCheckinDate(habitId) {
    return checkins.filter((item) => item.metadata?.habitId === habitId).map((item) => item.date).filter(Boolean).sort().at(-1) || null;
  }

  function due(habit) {
    return isHabitDue(lastCheckinDate(habit.id), today, habit.metadata?.cadence || "daily");
  }

  function streak(habitId) {
    const habit = habits.find((item) => item.id === habitId);
    const dates = checkins.filter((item) => item.metadata?.habitId === habitId).map((item) => item.date);
    return calculateHabitStreak(dates, today, habit?.metadata?.cadence || "daily");
  }

  function resetForm() {
    setName("");
    setCadence(config.period || "daily");
    setReminderTime(config.reminderTime || "");
    setEditingId(null);
  }

  function editHabit(habit) {
    setEditingId(habit.id);
    setName(habit.title || "");
    setCadence(habit.metadata?.cadence || "daily");
    setReminderTime(habit.metadata?.reminderTime || "");
    setError("");
  }

  async function saveHabit(event) {
    event.preventDefault();
    if (!name.trim() || !reminderTime || saving) return;
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        const existing = habits.find((habit) => habit.id === editingId);
        await updateCapabilityActivity(user.uid, editingId, {
          title: name.trim(),
          status: "active",
          metadata: { ...(existing?.metadata || {}), cadence, reminderTime },
        });
      } else {
        await addCapabilityActivity(user.uid, {
          pageId,
          capability: "habits",
          type: "habit",
          title: name.trim(),
          date: today,
          status: "active",
          metadata: { cadence, reminderTime },
        });
      }
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save this habit. Your changes are still available to retry.");
    } finally {
      setSaving(false);
    }
  }

  async function checkIn(habit) {
    if (!due(habit) || savingCheckinId) return;
    setSavingCheckinId(habit.id);
    setError("");
    try {
      const associatedPageIds = Array.isArray(habit.pageIds) ? habit.pageIds : (habit.pageId ? [habit.pageId] : []);
      await addCapabilityActivity(user.uid, {
        pageId: habit.pageId || null,
        pageIds: associatedPageIds,
        capability: "habits",
        type: "habit_checkin",
        title: habit.title,
        date: today,
        status: "completed",
        metadata: { habitId: habit.id, cadence: habit.metadata?.cadence || "daily" },
      });
    } catch (err) {
      setError(err.message || "Unable to save this habit check-in. Please retry.");
    } finally {
      setSavingCheckinId(null);
    }
  }

  async function archiveHabit(habit) {
    if (archivingId || !window.confirm("Archive " + habit.title + "? Its check-in history will be preserved.")) return;
    setArchivingId(habit.id);
    setError("");
    try {
      await softDeleteCapabilityActivity(user.uid, habit.id);
      if (editingId === habit.id) resetForm();
    } catch (err) {
      setError(err.message || "Unable to archive this habit.");
    } finally {
      setArchivingId(null);
    }
  }

  const recentCheckins = [...checkins].sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).slice(0, 10);

  return <div className={card}>
    <p className="text-sm font-semibold">Habits</p>
    <p className="text-xs text-parchment-300/50">Create habits, set a cadence and reminder, record check-ins and review preserved history.</p>
    {error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    <form onSubmit={saveHabit} className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto_auto] gap-2 mt-3">
      <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Habit name" className={input}/>
      <select aria-label="Habit cadence" value={cadence} onChange={(event) => setCadence(event.target.value)} className={input}>
        <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
      </select>
      <input type="time" required value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} className={input} aria-label="Reminder time"/>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving || !name.trim() || !reminderTime}>{saving ? "Saving…" : editingId ? "Save changes" : "Add habit"}</Button>
        {editingId && <Button type="button" secondary onClick={resetForm} disabled={saving}>Cancel</Button>}
      </div>
    </form>
    <div className="space-y-2 mt-4">
      {habits.length === 0 ? <p className="text-xs text-parchment-300/50">No habits yet. Add your first habit above.</p> : habits.map((habit) => {
        const isDue = due(habit);
        return <div key={habit.id} role="group" aria-label={"Habit " + habit.title} className="flex flex-wrap items-center gap-2 border-b border-ink-700 pb-2">
          <Button type="button" secondary disabled={!isDue || savingCheckinId === habit.id || Boolean(savingCheckinId)} onClick={() => checkIn(habit)}>{savingCheckinId === habit.id ? "Saving…" : isDue ? "Check in" : "Up to date"}</Button>
          <span className="flex-1 min-w-[100px] text-sm">{habit.title}</span>
          <span className="text-[10px] text-parchment-300/50">{habit.metadata?.cadence || "daily"} · {habit.metadata?.reminderTime || "No reminder"}</span>
          <span className="text-xs text-brass-400">{streak(habit.id)} {habit.metadata?.cadence === "monthly" ? "months" : "streak"}</span>
          <Button type="button" secondary onClick={() => editHabit(habit)} disabled={saving || Boolean(archivingId)}>Edit</Button>
          <Button type="button" secondary onClick={() => archiveHabit(habit)} disabled={Boolean(archivingId) || saving}>{archivingId === habit.id ? "Archiving…" : "Archive"}</Button>
        </div>;
      })}
    </div>
    <section aria-label="Habit check-in history" className="mt-4 border-t border-ink-700 pt-3">
      <p className="text-xs font-semibold text-parchment-200">Recent check-ins</p>
      {recentCheckins.length === 0 ? <p className="text-xs text-parchment-300/50 mt-2">No check-ins recorded yet.</p> : <ul className="mt-2 space-y-1">{recentCheckins.map((entry) => <li key={entry.id} className="flex justify-between gap-3 text-xs"><span>{entry.title}</span><span className="text-parchment-300/50">{entry.date ? formatDate(entry.date) : "Date unavailable"}</span></li>)}</ul>}
    </section>
  </div>;
}
function Goals({ user, pageId, items }) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("");
  const [period, setPeriod] = useState("open");
  const [progress, setProgress] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingProgressId, setSavingProgressId] = useState(null);
  const [statusId, setStatusId] = useState(null);
  const [archivingId, setArchivingId] = useState(null);
  const [error, setError] = useState("");

  const goals = items.filter((item) => item.capability === "goals" && item.type === "goal");
  const updates = items.filter((item) => item.capability === "goals" && item.type === "goal_progress");

  function current(goal) {
    return updates.filter((update) => update.metadata?.goalId === goal.id).reduce((sum, update) => sum + Number(update.value || 0), 0);
  }

  function resetForm() {
    setTitle("");
    setTarget("");
    setUnit("");
    setPeriod("open");
    setEditingId(null);
  }

  function editGoal(goal) {
    setEditingId(goal.id);
    setTitle(goal.title || "");
    setTarget(String(goal.value ?? ""));
    setUnit(goal.unit || "");
    setPeriod(goal.metadata?.period || "open");
    setError("");
  }

  async function saveGoal(event) {
    event.preventDefault();
    const targetValue = Number(target);
    if (!title.trim() || !Number.isFinite(targetValue) || targetValue <= 0 || saving) return;
    setSaving(true);
    setError("");
    try {
      const targetDefinition = createTarget({ title: title.trim(), target: targetValue, unit, period, type: "value" });
      if (editingId) {
        const existing = goals.find((goal) => goal.id === editingId);
        await updateCapabilityActivity(user.uid, editingId, {
          title: title.trim(),
          value: targetValue,
          unit,
          metadata: { ...(existing?.metadata || {}), period, target: targetDefinition },
        });
      } else {
        await addCapabilityActivity(user.uid, {
          pageId,
          capability: "goals",
          type: "goal",
          title: title.trim(),
          date: todayKey(new Date(), getConfiguredTimeZone()),
          status: "active",
          value: targetValue,
          unit,
          metadata: { period, target: targetDefinition },
        });
      }
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save this goal. Your changes are still available to retry.");
    } finally {
      setSaving(false);
    }
  }

  async function logProgress(goal) {
    const value = Number(progress[goal.id]);
    if (!Number.isFinite(value) || value <= 0 || savingProgressId) return;
    setSavingProgressId(goal.id);
    setError("");
    try {
      await addCapabilityActivity(user.uid, {
        pageId: goal.pageId || null,
        pageIds: Array.isArray(goal.pageIds) ? goal.pageIds : (goal.pageId ? [goal.pageId] : []),
        capability: "goals",
        type: "goal_progress",
        title: goal.title,
        date: todayKey(new Date(), getConfiguredTimeZone()),
        status: "completed",
        value,
        unit: goal.unit,
        metadata: { goalId: goal.id },
        targetId: goal.id,
      });
      setProgress((currentProgress) => ({ ...currentProgress, [goal.id]: "" }));
    } catch (err) {
      setError(err.message || "Unable to save goal progress. Please retry.");
    } finally {
      setSavingProgressId(null);
    }
  }

  async function toggleGoalStatus(goal) {
    if (statusId) return;
    const nextStatus = goal.status === "completed" ? "active" : "completed";
    setStatusId(goal.id);
    setError("");
    try {
      await updateCapabilityActivity(user.uid, goal.id, {
        status: nextStatus,
        completedAt: nextStatus === "completed" ? todayKey(new Date(), getConfiguredTimeZone()) : null,
      });
    } catch (err) {
      setError(err.message || "Unable to update goal status.");
    } finally {
      setStatusId(null);
    }
  }

  async function archiveGoal(goal) {
    if (archivingId || !window.confirm("Archive " + goal.title + "? Its progress history will be preserved.")) return;
    setArchivingId(goal.id);
    setError("");
    try {
      await softDeleteCapabilityActivity(user.uid, goal.id);
      if (editingId === goal.id) resetForm();
    } catch (err) {
      setError(err.message || "Unable to archive this goal.");
    } finally {
      setArchivingId(null);
    }
  }

  const recentProgress = [...updates].sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).slice(0, 10);

  return <div className={card}>
    <p className="text-sm font-semibold">Goals</p>
    <p className="text-xs text-parchment-300/50 mt-1">Set measurable targets, record progress, change status and preserve progress history.</p>
    {error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    <form onSubmit={saveGoal} className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-3">
      <input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Goal" className={input}/>
      <input required type="number" min="0.01" step="any" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="Target" className={input}/>
      <input value={unit} onChange={(event) => setUnit(event.target.value)} placeholder="Unit" className={input}/>
      <select aria-label="Goal period" value={period} onChange={(event) => setPeriod(event.target.value)} className={input}>
        <option value="open">Open</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
      </select>
      <div className="md:col-span-4 flex gap-2">
        <Button type="submit" disabled={saving || !title.trim() || !Number.isFinite(Number(target)) || Number(target) <= 0}>{saving ? "Saving…" : editingId ? "Save changes" : "Add goal"}</Button>
        {editingId && <Button type="button" secondary disabled={saving} onClick={resetForm}>Cancel</Button>}
      </div>
    </form>
    <div className="mt-4 space-y-3">
      {goals.length === 0 ? <p className="text-xs text-parchment-300/50">No goals yet. Add a measurable target above.</p> : goals.map((goal) => {
        const currentValue = current(goal);
        const targetValue = Math.max(0, Number(goal.value) || 0);
        const percentage = targetValue > 0 ? Math.min(100, Math.round((currentValue / targetValue) * 100)) : 0;
        return <div key={goal.id} role="group" aria-label={"Goal " + goal.title} className="border-b border-ink-700 pb-3">
          <div className="flex flex-wrap justify-between items-center gap-2 text-sm">
            <span>{goal.title}</span>
            <span>{currentValue} / {goal.value} {goal.unit}</span>
          </div>
          <div className="h-2 bg-ink-700 rounded mt-2" role="progressbar" aria-label={goal.title + " progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
            <div className="h-full bg-brass-500 rounded" style={{ width: percentage + "%" }}/>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-[10px] text-parchment-300/50">{goal.status === "completed" ? "Completed" : currentValue >= targetValue ? "Target reached" : "Active"} · {percentage}%</span>
            <Button type="button" secondary disabled={statusId === goal.id} onClick={() => toggleGoalStatus(goal)}>{statusId === goal.id ? "Saving…" : goal.status === "completed" ? "Reopen" : "Complete"}</Button>
            <Button type="button" secondary disabled={saving || Boolean(archivingId)} onClick={() => editGoal(goal)}>Edit</Button>
            <Button type="button" secondary disabled={Boolean(archivingId) || saving} onClick={() => archiveGoal(goal)}>{archivingId === goal.id ? "Archiving…" : "Archive"}</Button>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); void logProgress(goal); }} className="flex gap-2 mt-2">
            <input type="number" min="0.01" step="any" required value={progress[goal.id] || ""} onChange={(event) => setProgress((currentProgress) => ({ ...currentProgress, [goal.id]: event.target.value }))} placeholder="Add progress" aria-label={"Progress for " + goal.title} className={input}/>
            <Button type="submit" disabled={savingProgressId === goal.id || !Number.isFinite(Number(progress[goal.id])) || Number(progress[goal.id]) <= 0}>{savingProgressId === goal.id ? "Saving…" : "Log"}</Button>
          </form>
        </div>;
      })}
    </div>
    <section aria-label="Goal progress history" className="mt-4 border-t border-ink-700 pt-3">
      <p className="text-xs font-semibold text-parchment-200">Recent progress</p>
      {recentProgress.length === 0 ? <p className="text-xs text-parchment-300/50 mt-2">No progress entries recorded yet.</p> : <ul className="mt-2 space-y-1">{recentProgress.map((entry) => <li key={entry.id} className="flex justify-between gap-3 text-xs"><span>{entry.title}</span><span className="text-parchment-300/50">{entry.value} {entry.unit || ""} · {entry.date ? formatDate(entry.date) : "Date unavailable"}</span></li>)}</ul>}
    </section>
  </div>;
}
function Workout({ user, pageId, items }) {
  const [exercise, setExercise] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [load, setLoad] = useState("");
  const [loadUnit, setLoadUnit] = useState("kg");
  const [duration, setDuration] = useState("");
  const [date, setDate] = useState(todayKey(new Date(), getConfiguredTimeZone()));
  const [nodeId, setNodeId] = useState("");
  const [goalId, setGoalId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [archivingId, setArchivingId] = useState(null);
  const [error, setError] = useState("");
  const [nodes, setNodes] = useState([]);
  const [goalItems, setGoalItems] = useState([]);

  useEffect(() => subscribeCapabilityActivity(user.uid, { capabilities: ["goals"], limit: 0 }, setGoalItems), [user.uid]);
  useEffect(() => subscribeNodes(user.uid, "core", setNodes, {
    onError: (err) => setError(err.message || "Unable to load Nodes for workout association."),
  }), [user.uid]);

  const logs = items.filter((item) => item.capability === "workout" && item.type === "workout").sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const goals = goalItems.filter((item) => item.type === "goal");
  const activeNodes = nodes.filter((node) => !node.archived && !node.trashedAt);
  const sessions = new Set(logs.slice(0, 20).map((entry) => entry.date)).size;
  const volumeByUnit = logs.slice(0, 20).reduce((totals, entry) => {
    const unit = entry.metadata?.loadUnit || "kg";
    totals[unit] = (totals[unit] || 0) + Number(entry.metadata?.sets || 0) * Number(entry.metadata?.reps || 0) * Number(entry.metadata?.load || 0);
    return totals;
  }, {});

  function resetForm() {
    setExercise("");
    setSets("");
    setReps("");
    setLoad("");
    setLoadUnit("kg");
    setDuration("");
    setDate(todayKey(new Date(), getConfiguredTimeZone()));
    setNodeId("");
    setGoalId("");
    setEditingId(null);
  }

  function editWorkout(entry) {
    setEditingId(entry.id);
    setExercise(entry.title || "");
    setSets(entry.metadata?.sets == null ? "" : String(entry.metadata.sets));
    setReps(entry.metadata?.reps == null ? "" : String(entry.metadata.reps));
    setLoad(entry.metadata?.load == null ? "" : String(entry.metadata.load));
    setLoadUnit(entry.metadata?.loadUnit || "kg");
    setDuration(entry.durationMinutes == null ? "" : String(entry.durationMinutes));
    setDate(entry.date || todayKey(new Date(), getConfiguredTimeZone()));
    setNodeId(entry.nodeId || "");
    setGoalId(entry.metadata?.goalId || "");
    setError("");
  }

  async function saveWorkout(event) {
    event.preventDefault();
    if (!exercise.trim() || !date || saving) return;
    const numericFields = [["Sets", sets], ["Reps", reps], ["Load", load], ["Duration", duration]];
    const invalid = numericFields.find(([, raw]) => raw !== "" && (!Number.isFinite(Number(raw)) || Number(raw) <= 0));
    if (invalid) { setError(invalid[0] + " must be a positive number when provided."); return; }
    setSaving(true);
    setError("");
    const metadata = {
      sets: sets === "" ? null : Number(sets),
      reps: reps === "" ? null : Number(reps),
      load: load === "" ? null : Number(load),
      loadUnit: load === "" ? null : loadUnit,
      goalId: goalId || null,
    };
    try {
      const payload = {
        title: exercise.trim(),
        date,
        durationMinutes: duration === "" ? null : Number(duration),
        nodeId: nodeId || null,
        metadata,
      };
      if (editingId) await updateCapabilityActivity(user.uid, editingId, payload);
      else await addCapabilityActivity(user.uid, { ...payload, pageId, capability: "workout", type: "workout", status: "completed" });
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save this workout. Your changes are still available to retry.");
    } finally {
      setSaving(false);
    }
  }

  async function archiveWorkout(entry) {
    if (archivingId || !window.confirm("Archive this workout entry? The stored record will be retained.")) return;
    setArchivingId(entry.id);
    setError("");
    try {
      await softDeleteCapabilityActivity(user.uid, entry.id);
      if (editingId === entry.id) resetForm();
    } catch (err) {
      setError(err.message || "Unable to archive this workout entry.");
    } finally {
      setArchivingId(null);
    }
  }

  return <div className={card}>
    <p className="text-sm font-semibold">Workouts</p>
    <p className="text-xs text-parchment-300/50 mt-1">Log dated sessions, associate them with Nodes or Goals, and retain a searchable training history.</p>
    {error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    <div className="grid grid-cols-2 gap-2 mt-3">
      <div className="rounded bg-ink-700/50 p-2"><b>{sessions}</b><p className="text-[10px] text-parchment-300/50">Recent sessions</p></div>
      <div className="rounded bg-ink-700/50 p-2"><b>{Object.entries(volumeByUnit).map(([unit, value]) => Math.round(value) + " " + unit).join(" · ") || "—"}</b><p className="text-[10px] text-parchment-300/50">Recent volume (last 20 logs)</p></div>
    </div>
    <form onSubmit={saveWorkout} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-3">
      <input required value={exercise} onChange={(event) => setExercise(event.target.value)} placeholder="Exercise" className={input}/>
      <input type="date" required aria-label="Workout date" value={date} onChange={(event) => setDate(event.target.value)} className={input}/>
      <input type="number" min="0.01" step="any" value={sets} onChange={(event) => setSets(event.target.value)} placeholder="Sets" className={input}/>
      <input type="number" min="0.01" step="any" value={reps} onChange={(event) => setReps(event.target.value)} placeholder="Reps" className={input}/>
      <input type="number" min="0.01" step="any" value={load} onChange={(event) => setLoad(event.target.value)} placeholder="Load" className={input}/>
      <select aria-label="Load unit" value={loadUnit} onChange={(event) => setLoadUnit(event.target.value)} className={input}><option value="kg">kg</option><option value="lb">lb</option></select>
      <input type="number" min="0.01" step="any" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Minutes" className={input}/>
      <select aria-label="Workout Node" value={nodeId} onChange={(event) => setNodeId(event.target.value)} className={input}><option value="">No Node</option>{activeNodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select>
      <select aria-label="Workout Goal" value={goalId} onChange={(event) => setGoalId(event.target.value)} className={input}><option value="">No Goal</option>{goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}</select>
      <div className="sm:col-span-2 lg:col-span-4 flex gap-2"><Button type="submit" disabled={saving || !exercise.trim() || !date}>{saving ? "Saving…" : editingId ? "Save changes" : "Add workout"}</Button>{editingId && <Button type="button" secondary disabled={saving} onClick={resetForm}>Cancel</Button>}</div>
    </form>
    <div className="space-y-2 mt-4">
      {logs.length === 0 ? <p className="text-xs text-parchment-300/50">No workout entries recorded yet.</p> : logs.slice(0, 10).map((entry) => <div key={entry.id} role="group" aria-label={"Workout " + entry.title + " " + entry.date} className="flex flex-wrap gap-3 text-sm border-b border-ink-700 pb-2">
        <span className="flex-1 min-w-[100px]">{entry.title}</span>
        <span className="text-xs text-parchment-300/50">{entry.metadata?.sets || "—"}×{entry.metadata?.reps || "—"}{entry.metadata?.load ? " · " + entry.metadata.load + " " + (entry.metadata.loadUnit || "kg") : ""}{entry.durationMinutes ? " · " + entry.durationMinutes + "m" : ""}</span>
        <span className="text-xs text-parchment-300/40">{formatDate(entry.date)}</span>
        <Button type="button" secondary disabled={saving || Boolean(archivingId)} onClick={() => editWorkout(entry)}>Edit</Button>
        <Button type="button" secondary disabled={Boolean(archivingId) || saving} onClick={() => archiveWorkout(entry)}>{archivingId === entry.id ? "Archiving…" : "Archive"}</Button>
      </div>)}
    </div>
  </div>;
}

function Measurements({ user, pageId, items }) {
  const [name, setName] = useState("Weight");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("kg");
  const [date, setDate] = useState(todayKey(new Date(), getConfiguredTimeZone()));
  const [nodeId, setNodeId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [archivingId, setArchivingId] = useState(null);
  const [error, setError] = useState("");
  const [nodes, setNodes] = useState([]);

  useEffect(() => subscribeNodes(user.uid, "core", setNodes, {
    onError: (err) => setError(err.message || "Unable to load Nodes for measurement association."),
  }), [user.uid]);

  const logs = items.filter((item) => item.capability === "measurements" && item.type === "measurement").sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const activeNodes = nodes.filter((node) => !node.archived && !node.trashedAt);
  function resetForm() {
    setName("Weight");
    setValue("");
    setUnit("kg");
    setDate(todayKey(new Date(), getConfiguredTimeZone()));
    setNodeId("");
    setEditingId(null);
  }

  function editMeasurement(entry) {
    setEditingId(entry.id);
    setName(entry.title || "");
    setValue(String(entry.value ?? ""));
    setUnit(entry.unit || "");
    setDate(entry.date || todayKey(new Date(), getConfiguredTimeZone()));
    setNodeId(entry.nodeId || "");
    setError("");
  }

  async function saveMeasurement(event) {
    event.preventDefault();
    const numericValue = Number(value);
    if (!name.trim() || value === "" || !Number.isFinite(numericValue) || !date || saving) return;
    setSaving(true);
    setError("");
    try {
      const payload = { title: name.trim(), value: numericValue, unit: unit.trim(), date, nodeId: nodeId || null };
      if (editingId) await updateCapabilityActivity(user.uid, editingId, payload);
      else await addCapabilityActivity(user.uid, { ...payload, pageId, capability: "measurements", type: "measurement", status: "completed" });
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save this measurement. Your changes are still available to retry.");
    } finally {
      setSaving(false);
    }
  }

  async function archiveMeasurement(entry) {
    if (archivingId || !window.confirm("Archive this measurement? The stored record will be retained.")) return;
    setArchivingId(entry.id);
    setError("");
    try {
      await softDeleteCapabilityActivity(user.uid, entry.id);
      if (editingId === entry.id) resetForm();
    } catch (err) {
      setError(err.message || "Unable to archive this measurement.");
    } finally {
      setArchivingId(null);
    }
  }

  return <div className={card}>
    <p className="text-sm font-semibold">Measurements</p>
    <p className="text-xs text-parchment-300/50 mt-1">Record dated values with units and optional Node associations. Previous entries remain in history.</p>
    {error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    <form onSubmit={saveMeasurement} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-3">
      <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Measurement name" className={input}/>
      <input required type="number" step="any" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Value" className={input}/>
      <input value={unit} onChange={(event) => setUnit(event.target.value)} placeholder="Unit" className={input}/>
      <input required type="date" aria-label="Measurement date" value={date} onChange={(event) => setDate(event.target.value)} className={input}/>
      <select aria-label="Measurement Node" value={nodeId} onChange={(event) => setNodeId(event.target.value)} className={input}><option value="">No Node</option>{activeNodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select>
      <div className="sm:col-span-2 lg:col-span-5 flex gap-2"><Button type="submit" disabled={saving || !name.trim() || value === "" || !Number.isFinite(Number(value)) || !date}>{saving ? "Saving…" : editingId ? "Save changes" : "Log measurement"}</Button>{editingId && <Button type="button" secondary disabled={saving} onClick={resetForm}>Cancel</Button>}</div>
    </form>
    <div className="mt-4 space-y-2">
      {logs.length === 0 ? <p className="text-xs text-parchment-300/50">No measurements recorded yet.</p> : logs.slice(0, 12).map((entry) => {
        const previous = logs.find((candidate) => candidate.title === entry.title && candidate.id !== entry.id);
        const delta = previous ? Number(entry.value) - Number(previous.value) : null;
        return <div key={entry.id} role="group" aria-label={"Measurement " + entry.title + " " + entry.date} className="flex flex-wrap justify-between items-center gap-2 border-b border-ink-700 pb-2">
          <span className="text-sm flex-1 min-w-[100px]">{entry.title}</span>
          <span className="text-sm">{entry.value} {entry.unit}</span>
          <span className="text-xs text-parchment-300/50">{delta === null ? "First measurement" : (delta > 0 ? "+" : "") + delta + " " + (entry.unit || "") + " since previous"}</span>
          <span className="text-xs text-parchment-300/40">{formatDate(entry.date)}</span>
          <Button type="button" secondary disabled={saving || Boolean(archivingId)} onClick={() => editMeasurement(entry)}>Edit</Button>
          <Button type="button" secondary disabled={Boolean(archivingId) || saving} onClick={() => archiveMeasurement(entry)}>{archivingId === entry.id ? "Archiving…" : "Archive"}</Button>
        </div>;
      })}
    </div>
    <section aria-label="Measurement history" className="mt-4 border-t border-ink-700 pt-3">
      <p className="text-xs font-semibold text-parchment-200">Measurement history</p>
      <p className="text-xs text-parchment-300/50 mt-1">{logs.length} stored active entries; archived entries remain in Firestore.</p>
    </section>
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
  const fields = Array.isArray(definition?.fields) ? definition.fields : [];
  const [values, setValues] = useState({});
  async function save(e) { e.preventDefault(); if (!Object.values(values).some((v) => v !== "" && v !== undefined)) return; await addCapabilityActivity(user.uid, { pageId, capability: "custom:" + definition.id, type: "custom_record", title: definition.name, date: todayKey(new Date(), getConfiguredTimeZone()), status: "completed", metadata: { values } }); setValues({}); }
  return <div className={card}><p className="text-sm font-semibold">{definition?.name || "Custom capability"}</p><p className="text-xs text-parchment-300/50">{definition?.description || "Reusable user-defined records."}</p>{fields.length ? <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">{fields.map((f) => <label key={f.id} className="text-xs">{f.name}<input value={values[f.id] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))} className={input} placeholder={f.unit || ""}/></label>)}<div className="md:col-span-2"><Button type="submit">Record</Button></div></form> : <p className="text-xs text-parchment-300/50 mt-3">Configure fields for this capability in Settings.</p>}</div>;
}

export default function PageCapabilityRuntime({ user, pageId, capabilities, capabilityConfig = {}, globalToolConfig = {}, userCapabilities = [], onlyCapability = null, viewKey = "default", pageOptions = null }) {
  const [items, setItems] = useState([]);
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
    { pageId: needsAllRecords ? null : pageId, capabilities: active.includes("analytics") ? [] : active, limit: 0 },
    setItems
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
