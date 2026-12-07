import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useAuth } from "../lib/auth";
import { subscribeConfig, subscribeCollection, createReminderId, createReminderIfMissing, updateReminder, deleteReminder } from "../lib/data";
import { subscribePages } from "../data/pages";
import { subscribeAllNodes } from "../data/nodes";
import { subscribeCapabilityActivity } from "../data/capabilityActivity";
import { getMonthGrid, getWeekdayLabels, isSameDay, todayKey } from "../lib/dates";
import { formatHijri } from "../lib/hijri";
import { occursOnDateKey, matchesCalendarFilters } from "../lib/reminders";

const emptyEvent = { title: "", description: "", date: todayKey(), time: "", repeat: "never", pageId: "", nodeId: "" };

function dayKey(date, timeZone) { return todayKey(date, timeZone); }

export default function CalendarPage() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState({});
  const [pages, setPages] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [events, setEvents] = useState([]);
  const [activity, setActivity] = useState([]);
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(new Date());
  const [pageFilter, setPageFilter] = useState("all");
  const [nodeFilter, setNodeFilter] = useState("all");
  const [form, setForm] = useState(emptyEvent);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const createAttemptRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const handleLoadError = (err) => {
      setLoadError(err.message || "Unable to load calendar data. Check your connection and try again.");
      setEventsLoading(false);
    };
    if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_READ__ === true) {
      window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_READ__ = false;
      handleLoadError(new Error("Simulated Calendar read failure."));
      return () => {};
    }
    const u1 = subscribeConfig(user.uid, (config) => setPreferences(config?.preferences || {}), handleLoadError);
    const u2 = subscribePages(user.uid, setPages, { onError: handleLoadError });
    const uNodes = subscribeAllNodes(user.uid, setNodes, { includeArchived: true, onError: handleLoadError });
    const u3 = subscribeCollection(user.uid, "reminders", (items) => { setEvents(items); setEventsLoading(false); }, undefined, handleLoadError);
    const u4 = subscribeCapabilityActivity(user.uid, { sinceDate: todayKey(new Date(Date.now() - 365 * 86400000), preferences?.timeZone || "Asia/Kolkata"), limit: 0, onError: handleLoadError }, setActivity);
    return () => { u1(); u2(); u3(); u4(); uNodes(); };
  }, [user, preferences?.timeZone, reloadKey]);

  const timeZone = preferences?.timeZone || "Asia/Kolkata";
  const calendarSystem = preferences?.calendar?.primary || "gregorian";
  const adjustment = Number(preferences?.hijriAdjustmentDays || 0);
  const activePages = useMemo(() => pages.filter((page) => !page.archived && !page.trashedAt), [pages]);
  const activeNodes = useMemo(() => nodes.filter((node) => !node.archived && !node.trashedAt), [nodes]);
  const calendarFilters = useMemo(() => ({ pageId: pageFilter, nodeId: nodeFilter }), [pageFilter, nodeFilter]);
  const visibleEvents = useMemo(() => events.filter((event) => matchesCalendarFilters(event, calendarFilters)), [events, calendarFilters]);
  const tasks = useMemo(() => activity.filter((item) => item.capability === "tasks" && item.type === "task" && item.status !== "completed" && matchesCalendarFilters(item, calendarFilters)), [activity, calendarFilters]);
  const weekStartsOn = preferences?.weekStartsOn ?? 0;
  const weekdays = useMemo(() => getWeekdayLabels(preferences?.locale || "en-IN", weekStartsOn), [preferences?.locale, weekStartsOn]);
  const cells = useMemo(() => getMonthGrid(cursor.getFullYear(), cursor.getMonth(), weekStartsOn), [cursor, weekStartsOn]);
  const selectedKey = dayKey(selected, timeZone);
  const selectedEvents = visibleEvents.filter((event) => occursOnDateKey(event, selectedKey));
  const selectedTasks = tasks.filter((task) => task.dueDate === selectedKey);

  function retryCalendarLoad() {
    setLoadError("");
    setEventsLoading(true);
    setReloadKey((key) => key + 1);
  }

  function goToday() { const now = new Date(); setCursor(now); setSelected(now); }
  function moveMonth(delta) { setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1)); }

  function openAdd(date = selected) { returnFocusRef.current = document.activeElement; createAttemptRef.current = null; setEditingId(null); setForm({ ...emptyEvent, date: dayKey(date, timeZone) }); setError(""); setFormOpen(true); }
  function openEdit(event) { returnFocusRef.current = document.activeElement; createAttemptRef.current = null; setEditingId(event.id); setForm({ title: event.title || "", description: event.description || "", date: event.date || selectedKey, time: event.time || "", repeat: event.repeat || "never", pageId: event.pageId || "", nodeId: event.nodeId || "" }); setError(""); setFormOpen(true); }

  useEffect(() => {
    if (!formOpen) return undefined;
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const getFocusable = () => [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')];
    const focusable = getFocusable();
    (dialog.querySelector('[data-autofocus="true"]') || focusable[0] || dialog).focus();
    function handleDialogKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setFormOpen(false);
        setError("");
        return;
      }
      if (event.key !== "Tab") return;
      const currentFocusable = getFocusable();
      if (!currentFocusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = currentFocusable[0];
      const last = currentFocusable[currentFocusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      returnFocusRef.current?.focus?.();
    };
  }, [formOpen]);

  async function save(event) {
    event.preventDefault();
    if (!user || !form.title.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await updateReminder(user.uid, editingId, form);
      } else {
        const payload = { ...form, type: "calendar_event" };
        const signature = JSON.stringify(payload);
        if (!createAttemptRef.current || createAttemptRef.current.signature !== signature) {
          createAttemptRef.current = { signature, id: createReminderId(user.uid) };
        }
        await createReminderIfMissing(user.uid, createAttemptRef.current.id, payload);
      }
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_SAVE_AFTER_WRITE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_SAVE_AFTER_WRITE__ = false;
        throw new Error("Simulated Calendar save response failure after persistence.");
      }
      if (!editingId) createAttemptRef.current = null;
      setFormOpen(false);
    } catch (err) {
      setError(err.message || "Unable to save this event. Your changes are still available to retry.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!user || !editingId || saving) return;
    if (!window.confirm("Delete this calendar event? This cannot be undone.")) return;
    setSaving(true);
    setError("");
    try {
      await deleteReminder(user.uid, editingId);
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_DELETE_AFTER_WRITE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_CALENDAR_DELETE_AFTER_WRITE__ = false;
        throw new Error("Simulated Calendar delete response failure after persistence.");
      }
      setFormOpen(false);
    } catch (err) {
      setError(err.message || "Unable to delete this event. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-display font-semibold">Calendar</h1>
          <p className="text-xs text-parchment-300/50 mt-1">Plan, schedule and manage events across your calendar.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto"><select aria-label="Filter calendar by Page" value={pageFilter} onChange={(event) => setPageFilter(event.target.value)} className="w-full sm:w-auto bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-xs"><option value="all">All Pages</option>{activePages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}</select><select aria-label="Filter calendar by Node" value={nodeFilter} onChange={(event) => setNodeFilter(event.target.value)} className="w-full sm:w-auto bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-xs"><option value="all">All Nodes</option>{activeNodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select><button type="button" onClick={() => openAdd()} className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-xs"><Plus size={14}/> Event</button></div>
      </header>

      {loadError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300"><span>{loadError}</span><button type="button" onClick={retryCalendarLoad} className="rounded-md border border-clay-500/40 px-3 py-1.5 text-xs font-semibold">Retry loading calendar</button></div>}
      {error && <p role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300">{error}</p>}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <section className="card p-2.5 sm:p-4 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <button type="button" onClick={() => moveMonth(-1)} className="p-2 rounded-lg border border-ink-600 hover:bg-ink-700" aria-label="Previous month"><ChevronLeft size={16}/></button>
              <button type="button" onClick={goToday} className="px-3 py-2 rounded-lg border border-ink-600 text-xs hover:bg-ink-700">Today</button>
              <button type="button" onClick={() => moveMonth(1)} className="p-2 rounded-lg border border-ink-600 hover:bg-ink-700" aria-label="Next month"><ChevronRight size={16}/></button>
            </div>
            <div>
              <h2 className="font-display font-semibold">{cursor.toLocaleDateString(preferences?.locale || "en-IN", { month: "long", year: "numeric" })}</h2>
              <p className="text-[11px] text-brass-400 mt-0.5">{calendarSystem === "hijri" ? formatHijri(cursor, adjustment, preferences?.calendar?.hijriMethod || "tabular") : `Hijri: ${formatHijri(cursor, adjustment, preferences?.calendar?.hijriMethod || "tabular")}`}</p>
            </div>
            <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-parchment-300/50"><span>{tasks.length} deadlines</span><span>{visibleEvents.length} events</span></div>
          </div>
          <div data-testid="calendar-weekday-header" className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1.5 sm:mb-2">{weekdays.map((day, index) => <div key={`${index}-${day}`} className="text-center text-[10px] text-parchment-300/50 py-1">{day}</div>)}</div>
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 md:gap-2 w-full">
            {cells.map((cell) => {
              const key = dayKey(cell.date, timeZone);
              const dayTasks = tasks.filter((task) => task.dueDate === key);
              const dayEvents = visibleEvents.filter((event) => occursOnDateKey(event, key));
              const isToday = isSameDay(cell.date, new Date());
              const isSelected = isSameDay(cell.date, selected);
              return <button key={cell.key} data-date-key={key} type="button" onClick={() => setSelected(cell.date)} className={`min-h-[4.5rem] sm:min-h-24 lg:min-h-28 rounded-md sm:rounded-lg p-1 sm:p-2 text-left border transition-colors ${isSelected ? "border-brass-500 bg-brass-500/10" : isToday ? "border-brass-500/50 bg-brass-500/5" : "border-ink-700 bg-ink-800/30 hover:bg-ink-800"} ${cell.inMonth ? "" : "opacity-35"}`}>
                <div className="flex justify-between"><span data-testid="calendar-day-number" className={`text-[10px] sm:text-xs font-semibold ${isToday ? "text-brass-400" : "text-parchment-100"}`}>{cell.date.getDate()}</span>{dayTasks.length + dayEvents.length > 0 && <span className="text-[8px] sm:text-[9px] text-parchment-300/50">{dayTasks.length + dayEvents.length}</span>}</div>
                <div className="space-y-0.5 sm:space-y-1 mt-1 sm:mt-2">
                  {dayTasks.slice(0, 2).map((task) => <div key={task.id} className="rounded bg-clay-500/15 border border-clay-500/20 px-1 py-0.5 sm:px-1.5 sm:py-1 text-[8px] sm:text-[9px] truncate text-clay-300">Deadline · {task.title}</div>)}
                  {dayEvents.slice(0, 2).map((event) => <div key={event.id} onClick={(e) => { e.stopPropagation(); openEdit(event); }} className="rounded bg-brass-500/15 border border-brass-500/20 px-1 py-0.5 sm:px-1.5 sm:py-1 text-[8px] sm:text-[9px] truncate text-brass-300">{event.time ? `${event.time} · ` : ""}{event.title}</div>)}
                  {dayTasks.length + dayEvents.length > 4 && <p className="text-[8px] sm:text-[9px] text-parchment-300/40">+{dayTasks.length + dayEvents.length - 4} more</p>}
                </div>
              </button>;
            })}
          </div>
        </section>

        <aside className="card p-5 xl:sticky xl:top-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div><p className="text-xs text-brass-400 uppercase tracking-wider">Selected day</p><h2 className="text-lg font-display font-semibold mt-1">{selected.toLocaleDateString(preferences?.locale || "en-IN", { weekday: "long", day: "numeric", month: "long" })}</h2></div>
            <button type="button" onClick={() => openAdd(selected)} className="p-2 rounded-lg border border-ink-600 hover:bg-ink-800" aria-label="Add event"><Plus size={15}/></button>
          </div>
          <div className="space-y-4">
            <div><p className="text-[10px] uppercase tracking-wider text-parchment-300/40 mb-2">Deadlines</p>{selectedTasks.length ? selectedTasks.map((task) => <div key={task.id} className="rounded-lg bg-clay-500/10 border border-clay-500/20 p-3 mb-2"><p className="text-sm">{task.title}</p><p className="text-[10px] text-parchment-300/50 mt-1">{task.priority || "No priority"}</p></div>) : <p className="text-xs text-parchment-300/40">No open deadlines.</p>}</div>
            <div><p className="text-[10px] uppercase tracking-wider text-parchment-300/40 mb-2">Events</p>{eventsLoading ? <p role="status" className="text-xs text-parchment-300/50">Loading events…</p> : selectedEvents.length ? selectedEvents.map((event) => <button key={event.id} type="button" onClick={() => openEdit(event)} className="w-full text-left rounded-lg bg-ink-800 p-3 mb-2 hover:bg-ink-700"><p className="text-sm">{event.title}</p><p className="text-[10px] text-parchment-300/50 mt-1">{event.time || "All day"}{event.repeat && event.repeat !== "never" ? ` · ${event.repeat}` : ""}{event.pageId ? ` · Page: ${activePages.find((page) => page.id === event.pageId)?.name || "Linked Page"}` : ""}{event.nodeId ? ` · Node: ${nodes.find((node) => node.id === event.nodeId)?.name || "Linked Node"}` : ""}</p></button>) : <p className="text-xs text-parchment-300/40">No events.</p>}</div>
          </div>
        </aside>
      </div>

      {formOpen && <div ref={dialogRef} tabIndex={-1} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="calendar-event-dialog-title">
        <form onSubmit={save} className="w-full max-w-md card p-5 space-y-4">
          <div className="flex items-center justify-between"><h2 id="calendar-event-dialog-title" className="font-semibold">{editingId ? "Edit event" : "Add event"}</h2><button type="button" onClick={() => { setFormOpen(false); setError(""); }} className="p-1 rounded hover:bg-ink-700" aria-label="Close"><X size={16}/></button></div>
          {error && <p role="alert" className="text-xs text-clay-300">{error}</p>}
          <input required data-autofocus="true" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Event name" placeholder="Event name" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} aria-label="Event description" placeholder="Description (optional)" rows="3" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/>
          <div className="grid grid-cols-2 gap-2"><label className="text-[11px] text-parchment-300/60">Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full mt-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/></label><label className="text-[11px] text-parchment-300/60">Time<input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full mt-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/></label></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2"><label className="text-[11px] text-parchment-300/60">Repeat<select value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value })} className="w-full mt-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="never">One time</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label><label className="text-[11px] text-parchment-300/60">Page<select value={form.pageId} onChange={(e) => setForm({ ...form, pageId: e.target.value })} className="w-full mt-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">General</option>{activePages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}</select></label><label className="text-[11px] text-parchment-300/60">Node<select aria-label="Node" value={form.nodeId} onChange={(e) => setForm({ ...form, nodeId: e.target.value })} className="w-full mt-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">No Node</option>{activeNodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></label></div>
          <div className="flex justify-between gap-2"><div>{editingId && <button type="button" onClick={remove} disabled={saving} className="px-3 py-2 rounded-lg border border-clay-500/30 text-clay-300 text-xs disabled:opacity-50">Delete</button>}</div><div className="flex gap-2"><button type="button" onClick={() => setFormOpen(false)} className="px-3 py-2 rounded-lg border border-ink-600 text-xs">Cancel</button><button type="submit" disabled={saving || !form.title.trim()} className="px-3 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-xs disabled:opacity-50">{saving ? "Saving…" : "Save event"}</button></div></div>
        </form>
      </div>}
    </div>
  );
}
