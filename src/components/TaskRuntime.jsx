import { useTaskDraft } from "../application/useTaskDraft.js";
import { Button } from "./ToolControls.jsx";
import { card, input, getConfiguredTimeZone } from "../application/toolRuntime.js";
import { useState, useMemo } from "react";
import { useToday } from "../lib/useToday.js";
import { usePreferences } from "./PreferenceRuntime.jsx";
import { createActivityOnce, createCapabilityActivityId, setTaskCompletion, saveTaskRevision, taskRevision } from "../data/capabilityActivity.js";
import { createSchedule } from "../data/planning.js";
import { todayKey, formatDate } from "../lib/dates.js";

export default function Tasks(props) {
  return <TaskEditor key={JSON.stringify([props.user.uid, props.pageId, props.placementId])} {...props} />;
}

function TaskEditor({ user, pageId, placementId, items, config = {}, availablePages = [] }) {
  const recovery = useTaskDraft(user.uid, pageId, placementId);
  const { title, due: chosenDue, priority, reminder, estimate, pageIds: selectedPageIds } = recovery.fields;
  const setTitle = recovery.field("title");
  const setDue = recovery.field("due");
  const setPriority = recovery.field("priority");
  const setReminder = recovery.field("reminder");
  const setEstimate = recovery.field("estimate");
  const setSelectedPageIds = recovery.field("pageIds");
  const today = useToday(usePreferences().timeZone);
  const due = chosenDue ?? today;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [associationDrafts, setAssociationDrafts] = useState({});
  const [savingAssociationId, setSavingAssociationId] = useState(null);
  const [savedAssociationId, setSavedAssociationId] = useState(null);
  const [editDrafts, setEditDrafts] = useState({});
  const [savingEditId, setSavingEditId] = useState(null);
  const [savedEditId, setSavedEditId] = useState(null);
  const [savingStatusId, setSavingStatusId] = useState(null);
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
  async function add(e) {
    e.preventDefault();
    if (!title.trim() || saving) return;
    if (!priority) { setError("Choose a priority before adding the task."); return; }
    if (estimate && (!Number.isFinite(Number(estimate)) || Number(estimate) < 1)) {
      setError("Estimate must be at least one minute.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const zone = getConfiguredTimeZone();
      const attempt = recovery.pending ?? {
        id: createCapabilityActivityId(user.uid), date: todayKey(new Date(), zone), zone,
      };
      const associated = [...new Set(selectedPageIds)];
      const primary = associated.includes(pageId) ? pageId : associated[0] || null;
      recovery.change({ ...recovery.fields, due }, attempt);
      if (navigator.onLine === false) throw new Error("Offline. Reconnect and retry to confirm this task.");
      await createActivityOnce(user.uid, attempt.id, {
        pageId: primary, pageIds: associated, capability: "tasks", type: "task",
        title: title.trim(), date: attempt.date, dueDate: due, priority,
        status: "open", durationMinutes: null,
        metadata: {
          ...createSchedule({ recurrence: reminder, startDate: due, timezone: attempt.zone }),
          estimateMinutes: estimate ? Number(estimate) : null,
        },
      });
      recovery.discard();
    } catch (err) {
      setError(err.message || "Unable to create task.");
    } finally {
      setSaving(false);
    }
  }
  function taskPageIds(task) {
    return associationDrafts[task.id]?.ids ?? (Array.isArray(task.pageIds) ? task.pageIds : (task.pageId ? [task.pageId] : []));
  }
  function toggleTaskAssociation(task, associatedPageId, checked) {
    setSavedAssociationId(null);
    setAssociationDrafts((current) => {
      const ids = current[task.id]?.ids ?? (Array.isArray(task.pageIds) ? task.pageIds : (task.pageId ? [task.pageId] : []));
      const nextIds = checked ? [...new Set([...ids, associatedPageId])] : ids.filter((id) => id !== associatedPageId);
      return { ...current, [task.id]: { ids: nextIds, base: current[task.id]?.base ?? taskRevision(task, "links") } };
    });
  }
  async function saveTaskAssociations(task) {
    const pageIds = taskPageIds(task);
    const primaryPageId = pageIds.includes(task.pageId) ? task.pageId : pageIds[0] || null;
    setSavingAssociationId(task.id); setError("");
    try {
      await saveTaskRevision(user.uid, task.id, "links", associationDrafts[task.id]?.base ?? task,
        { pageId: primaryPageId, pageIds });
      setSavedAssociationId(task.id);
      setAssociationDrafts(current => {
        if (current[task.id] !== associationDrafts[task.id]) return current;
        const next = { ...current };
        delete next[task.id];
        return next;
      });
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
      [task.id]: { ...(current[task.id] ?? { base: taskRevision(task, "details"), title: task.title || "", dueDate: task.dueDate || "", priority: task.priority || "" }), [field]: value },
    }));
  }
  async function saveTaskEdit(task) {
    const draft = taskEditDraft(task);
    if (!draft.title.trim()) { setError("Task title is required."); return; }
    setSavingEditId(task.id); setSavedEditId(null); setError("");
    try {
      await saveTaskRevision(user.uid, task.id, "details", draft.base ?? task, draft);
      setEditDrafts(current => {
        if (current[task.id] !== draft) return current;
        const next = { ...current };
        delete next[task.id];
        return next;
      });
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
  return <div className={card}><p className="text-sm font-semibold">Tasks</p><p className="text-xs text-parchment-300/50">{visibleTasks.length} {config.statusFilter === "completed" ? "completed" : config.statusFilter === "all" ? "tasks shown" : "open"} · deadline, priority and reminders.</p>{error && <p role="alert" className="text-xs text-clay-300 mt-2">{error}</p>}
    {recovery.available && <details className="text-xs my-3">
      <summary className="cursor-pointer">Device recovery</summary>
      <p className="mt-2">On a private device you can keep unfinished new tasks in this browser. Drafts are readable by anyone with browser access and cleared when you sign out.</p>
      <button type="button" className="underline py-2" disabled={saving} onClick={() => {
        if (!recovery.trusted || window.confirm("Clear all saved new-task drafts for this account on this device?")) recovery.toggle();
      }}>{recovery.trusted ? "Clear drafts and disable recovery" : "Keep new task drafts on this device"}</button>
    </details>}
    {recovery.warning && <p role="alert" className="text-xs text-clay-300">{recovery.warning}</p>}
    {recovery.pending && !saving && <p role="status" className="text-xs">
      Save unconfirmed. Retry with the same ID before editing.
      <button type="button" className="underline p-2" onClick={() => {
        if (window.confirm("Discard this attempt? Check the task list before creating another copy.")) {
          recovery.discard();
          setError("");
        }
      }}>Discard attempt</button>
    </p>}
    <form onSubmit={add} className="grid grid-cols-1 md:grid-cols-5 gap-2 mt-3">
      <fieldset disabled={saving || Boolean(recovery.pending)} className="contents"><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task name" className={input}/><label className="text-[11px] text-parchment-300/60">Deadline<input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={input}/></label><label className="text-[11px] text-parchment-300/60">Priority<select required value={priority} onChange={(e) => setPriority(e.target.value)} className={input}><option value="">Choose priority</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><label className="text-[11px] text-parchment-300/60">Repeat<select value={reminder} onChange={(e) => setReminder(e.target.value)} className={input}><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label><label className="text-[11px] text-parchment-300/60">Estimate (minutes)<input type="number" min="1" step="1" value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="Optional" className={input}/></label><details className="md:col-span-5 rounded-lg border border-ink-700 px-3 py-2"><summary className="cursor-pointer text-xs text-parchment-300">Page associations ({selectedPageIds.length})</summary><div role="group" aria-label="Task Page associations" className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate task with ${page.name}`} checked={selectedPageIds.includes(page.id)} onChange={(event) => setSelectedPageIds((current) => event.target.checked ? [...new Set([...current, page.id])] : current.filter((id) => id !== page.id))} className="accent-brass-500"/>{page.name}</label>)}</div><p className="text-[10px] text-parchment-300/50 mt-2">A task can appear in multiple associated Pages. Showing all records in a view does not add an association. Unchecking every Page creates an unassociated task, which will not appear in associated-only views.</p></details></fieldset>
      <div className="md:col-span-5"><Button type="submit" disabled={saving}>{saving ? "Adding…" : recovery.pending ? "Retry save" : "Add task"}</Button></div></form><div className="space-y-3 mt-4">{grouped.map(([group, groupTasks]) => <div key={group || "all"} className="space-y-1">{group && <p className="text-[10px] uppercase tracking-wider text-parchment-300/50">{config.groupBy === "dueDate" && group !== "No deadline" ? formatDate(group) : group}</p>}{groupTasks.map((t) => <div key={t.id} data-testid="task-record" data-record-id={t.id} className={`flex items-center gap-2 border-b border-ink-700 ${config.layout === "compact" ? "py-1" : "py-2"}`}>{t.status === "completed" ? <><span role="img" aria-label={`Completed task: ${t.title}`} className="h-4 w-4 shrink-0 text-brass-400">✓</span><button type="button" disabled={Boolean(savingStatusId)} onClick={() => changeTaskStatus(t, false)} aria-label={`Reopen task: ${t.title}`} className="text-[10px] text-brass-400 disabled:opacity-40">{savingStatusId === t.id ? "Reopening…" : "Reopen"}</button></> : <button type="button" disabled={Boolean(savingStatusId)} onClick={() => changeTaskStatus(t, true)} aria-label={savingStatusId === t.id ? `Completing task: ${t.title}` : `Complete task: ${t.title}`} className="h-4 w-4 shrink-0 rounded border border-ink-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70"/>}<span className={`flex-1 min-w-0 text-sm ${t.status === "completed" ? "line-through opacity-60" : ""}`}>{t.title}</span>{config.showDueDate !== false && <span className="text-[11px] text-parchment-300/50">{t.dueDate ? formatDate(t.dueDate) : "Today"}</span>}{config.showPriority !== false && <span className="text-[10px] uppercase text-brass-400">{t.priority}</span>}{t.metadata?.estimateMinutes > 0 && <span className="text-[10px] text-parchment-300/50">{t.metadata.estimateMinutes} min</span>}<details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Edit task</summary><div role="group" aria-label={`Edit task ${t.title}`} className="absolute right-0 z-20 mt-1 w-64 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2"><label className="block text-[10px] text-parchment-300/60">Title<input aria-label={`Task title for ${t.title}`} value={taskEditDraft(t).title} onChange={(event) => updateTaskDraft(t, "title", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Due date<input type="date" aria-label={`Due date for ${t.title}`} value={taskEditDraft(t).dueDate} onChange={(event) => updateTaskDraft(t, "dueDate", event.target.value)} className={input}/></label><label className="block text-[10px] text-parchment-300/60">Priority<select aria-label={`Priority for ${t.title}`} value={taskEditDraft(t).priority} onChange={(event) => updateTaskDraft(t, "priority", event.target.value)} className={input}><option value="">Unassigned</option><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label><div className="flex gap-2"><Button type="button" disabled={savingEditId === t.id} onClick={() => saveTaskEdit(t)}>{savingEditId === t.id ? "Saving…" : savedEditId === t.id ? "Saved" : "Save task"}</Button><Button type="button" secondary onClick={() => setEditDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details><details className="relative"><summary className="cursor-pointer text-[10px] text-parchment-300/50">Page links ({taskPageIds(t).length})</summary><div role="group" aria-label={`Page links for ${t.title}`} className="absolute right-0 z-10 mt-1 w-56 rounded-lg border border-ink-600 bg-ink-900 p-3 shadow-xl space-y-2">{availablePages.map((page) => <label key={page.id} className="flex items-center gap-2 text-xs"><input type="checkbox" aria-label={`Associate ${t.title} with ${page.name}`} checked={taskPageIds(t).includes(page.id)} onChange={(event) => toggleTaskAssociation(t, page.id, event.target.checked)} className="accent-brass-500"/>{page.name}</label>)}<div className="flex gap-2 pt-1"><Button type="button" disabled={savingAssociationId === t.id} onClick={() => saveTaskAssociations(t)}>{savingAssociationId === t.id ? "Saving…" : savedAssociationId === t.id ? "Saved" : "Save links"}</Button><Button type="button" secondary onClick={() => setAssociationDrafts((current) => { const next = { ...current }; delete next[t.id]; return next; })}>Cancel</Button></div></div></details></div>)}</div>)}</div></div>;
}
