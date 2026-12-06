import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, RotateCcw } from "lucide-react";
import SystemPreferences from "../components/SystemPreferences";
import { useAuth } from "../lib/auth";
import { subscribePages, purgeExpiredTrash, restorePage, permanentlyDeletePage, trashExpiresAt } from "../data/pages";
import { getLegacyCounts, migrateExerciseAndWeight, migrateHabits, migratePomodoro, migrateStudyWork, migrateTasks } from "../data/legacyMigration";
import { exportFocusOSData } from "../data/export";
import { inspectFocusOSBackup, restoreFocusOSData } from "../data/restore";

export default function SettingsHub() {
  const { user } = useAuth();
  const [pages, setPages] = useState([]);
  const [trashPages, setTrashPages] = useState([]);
  const [target, setTarget] = useState("");
  const [counts, setCounts] = useState(null);
  const [message, setMessage] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [now] = useState(() => Date.now());
  const [exporting, setExporting] = useState(false);
  const [backupPayload, setBackupPayload] = useState(null);
  const [backupPreview, setBackupPreview] = useState(null);
  const [backupFileName, setBackupFileName] = useState("");
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  const [readErrors, setReadErrors] = useState({ pages: "", trash: "", legacy: "", cleanup: "" });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setPages([]);
    setTrashPages([]);
    setCounts(null);
    setTarget("");
    setBackupPayload(null);
    setBackupPreview(null);
    setBackupFileName("");
    setRestoreError("");
    setMessage("");
    setError("");
    setReadErrors({ pages: "", trash: "", legacy: "", cleanup: "" });
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;
    const unsub = subscribePages(user.uid, (items) => {
      setPages(items);
      setReadErrors((current) => ({ ...current, pages: "" }));
    }, { onError: (err) => setReadErrors((current) => ({ ...current, pages: err.message || "Unable to load Pages." })) });
    const unsubTrash = subscribePages(user.uid, (items) => {
      setTrashPages(items.filter((page) => page.trashedAt));
      setReadErrors((current) => ({ ...current, trash: "" }));
    }, { includeArchived: true, onError: (err) => setReadErrors((current) => ({ ...current, trash: err.message || "Unable to load Trash." })) });
    purgeExpiredTrash(user.uid).then(() => {
      if (active) setReadErrors((current) => ({ ...current, cleanup: "" }));
    }).catch((err) => {
      if (active) setReadErrors((current) => ({ ...current, cleanup: err.message || "Unable to clean up expired Trash." }));
    });
    getLegacyCounts(user.uid).then((result) => {
      if (!active) return;
      setCounts(result);
      setReadErrors((current) => ({ ...current, legacy: "" }));
    }).catch((err) => {
      if (active) setReadErrors((current) => ({ ...current, legacy: err.message || "Unable to inspect legacy data." }));
    });
    return () => { active = false; unsub(); unsubTrash(); };
  }, [user?.uid, retryKey]);

  function retrySettingsReads() {
    setReadErrors({ pages: "", trash: "", legacy: "", cleanup: "" });
    setRetryKey((key) => key + 1);
  }

  async function handleBackupFileChange(event) {
    const file = event.target.files?.[0];
    setBackupPayload(null);
    setBackupPreview(null);
    setBackupFileName("");
    setRestoreError("");
    setMessage("");
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      const preview = inspectFocusOSBackup(payload);
      setBackupPayload(payload);
      setBackupPreview(preview);
      setBackupFileName(file.name);
    } catch (error) {
      setRestoreError(error.message || "Unable to read this FocusOS backup.");
    }
  }

  async function handleRestoreBackup() {
    if (!backupPayload || restoring) return;
    const confirmed = window.confirm(
      "Restore missing records from this backup? Existing records will never be overwritten or deleted. Continue?"
    );
    if (!confirmed) return;
    setRestoring(true);
    setRestoreError("");
    setMessage("");
    try {
      const result = await restoreFocusOSData(user.uid, backupPayload);
      setMessage(`Backup restore complete: ${result.restored} added, ${result.skipped} existing records skipped.`);
    } catch (error) {
      setRestoreError(error.message || "Unable to restore this FocusOS backup. You can safely retry the same file.");
    } finally {
      setRestoring(false);
    }
  }

  async function runMigration(kind) {
    if (kind !== "study" && !target) return;
    setRunning(true);
    setMessage("");
    try {
      const result = kind === "study"
        ? await migrateStudyWork(user.uid)
        : kind === "pomodoro"
        ? await migratePomodoro(user.uid, target)
        : kind === "tasks"
          ? await migrateTasks(user.uid, target)
          : kind === "habits"
            ? await migrateHabits(user.uid, target)
            : await migrateExerciseAndWeight(user.uid, target);
      setMessage(result.skipped
        ? kind === "study" ? "Study/Work data was already imported; no duplicate Nodes were created." : "Already migrated to this Page; no duplicate records were created."
        : kind === "study" ? `Imported ${result.count} Study/Work Nodes.` : `Imported ${result.count} records.`);
      setError("");
    } catch (error) {
      setError(error.message || "Migration failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <header>
        <h2 className="text-2xl font-display font-semibold">System Settings</h2>
        <p className="text-sm text-parchment-300/70 mt-1">Configure FocusOS, build Pages, and safely bring forward existing data.</p>
      </header>
      {Object.values(readErrors).some(Boolean) && <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300 flex items-center justify-between gap-3"><span>{Object.values(readErrors).filter(Boolean).join(" ")}</span><button type="button" onClick={retrySettingsReads} className="shrink-0 underline underline-offset-2">Retry Settings data</button></div>}
      <SystemPreferences />
      <section className="card p-6 space-y-3">
        <div><h3 className="font-semibold text-lg">Dashboard & Page configuration</h3><p className="text-sm text-parchment-300/70 mt-1">Customize dashboard layouts, Pages, fields and capabilities from Settings.</p></div>
        <Link to="/settings/configuration" className="inline-flex w-fit border border-ink-600 hover:bg-ink-800 rounded-lg px-4 py-2 text-sm">Open configuration</Link>
      </section>
      <section className="card p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="font-semibold text-lg">Trash</h3><p className="text-xs text-parchment-300/60 mt-1">Pages stay here for 30 days before permanent deletion. Cleanup runs when Settings is opened.</p></div>
          <Trash2 size={18} className="text-clay-400 shrink-0" />
        </div>
        {trashPages.length === 0 ? <p className="text-sm text-parchment-300/60">Trash is empty.</p> : <div className="space-y-2">{trashPages.map((page) => {
          const expiry = trashExpiresAt(page);
          const days = expiry ? Math.max(0, Math.ceil((expiry.getTime() - now) / 86400000)) : 30;
          return <div key={page.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-ink-700 bg-ink-800/40 px-3 py-3">
            <div className="min-w-0"><p className="text-sm font-medium truncate">{page.icon || "◆"} {page.name}</p><p className="text-[11px] text-parchment-300/50 mt-1">{days} day{days === 1 ? "" : "s"} until permanent deletion</p></div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={async () => { setError(""); try { await restorePage(user.uid, page.id); setMessage("Page restored."); } catch (error) { setError(error.message || "Unable to restore Page."); } }} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-ink-600 text-xs text-brass-400 hover:bg-ink-700"><RotateCcw size={13}/> Restore</button>
              <button type="button" onClick={async () => { if (!window.confirm("Permanently delete this Page, its sub-pages, and their Page history now?")) return; setError(""); try { await permanentlyDeletePage(user.uid, page.id); setMessage("Page permanently deleted."); } catch (error) { setError(error.message || "Unable to permanently delete Page."); } }} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-clay-500/40 text-xs text-clay-400 hover:bg-clay-500/10"><Trash2 size={13}/> Delete now</button>
            </div>
          </div>;
        })}</div>}
      </section>
      <section className="card p-6 space-y-4">
        <div><h3 className="font-semibold text-lg">Data ownership</h3><p className="text-sm text-parchment-300/70 mt-1">Download a portable JSON backup of your Pages, activity, Nodes and configuration.</p></div>
        <button type="button" disabled={exporting} onClick={async () => { setExporting(true); setError(""); try { await exportFocusOSData(user.uid); setMessage("Backup downloaded ✓"); } catch (error) { setError(error.message || "Unable to export FocusOS data."); } finally { setExporting(false); } }} className="inline-flex w-fit bg-ink-700 hover:bg-ink-600 disabled:opacity-40 rounded-lg px-4 py-2 text-sm">{exporting ? "Preparing backup…" : "Download JSON backup"}</button>
        <div className="border-t border-ink-700 pt-4 space-y-3">
          <div>
            <h4 className="font-medium text-sm">Restore from JSON backup</h4>
            <p className="text-xs text-parchment-300/70 mt-1">
              Version 3 is the complete current JSON backup format. It includes your profile, preferences, global Tool defaults, all supported collections, and nested Node values and activity. Restore is additive: only missing record IDs are added, existing documents are skipped, and nothing is overwritten or deleted. If a restore is interrupted, select the same file again to resume safely. Version 2 is legacy and may omit compatibility collections or global Tool defaults; review its preview warning before restoring.
            </p>
          </div>
          <label className="block text-sm text-parchment-200 space-y-2">
            <span>Select FocusOS JSON backup</span>
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Select FocusOS JSON backup"
              disabled={restoring}
              onChange={handleBackupFileChange}
              className="block w-full text-xs text-parchment-300 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-700 file:px-3 file:py-2 file:text-parchment-100"
            />
          </label>
          {restoreError && <p role="alert" className="text-sm text-clay-300">{restoreError}</p>}
          {backupPreview && (
            <div className="rounded-lg border border-ink-700 bg-ink-800/40 p-3 space-y-2">
              <p className="text-xs font-medium text-parchment-100">{backupFileName}</p>
              <p className="text-xs text-parchment-300">
                {backupPreview.totalRecords} record{backupPreview.totalRecords === 1 ? "" : "s"} detected in version {backupPreview.version} backup.
              </p>
              {backupPreview.warning && <p role="status" className="text-xs text-clay-300">{backupPreview.warning}</p>}
              <p className="text-[11px] text-parchment-300/70">
                {Object.entries(backupPreview.collectionCounts).filter(([, count]) => count > 0).map(([name, count]) => `${name}: ${count}`).join(" · ") || "No collection records"}
                {backupPreview.nodeValues + backupPreview.nodeActivity > 0 ? ` · Node values: ${backupPreview.nodeValues} · Node activity: ${backupPreview.nodeActivity}` : ""}
                {backupPreview.documentCount > 0 ? ` · Profile/config documents: ${backupPreview.documentCount}` : ""}
              </p>
              <button
                type="button"
                disabled={restoring}
                onClick={handleRestoreBackup}
                className="inline-flex w-fit bg-brass-500 hover:bg-brass-400 disabled:opacity-40 rounded-lg px-4 py-2 text-sm font-semibold text-ink-950"
              >
                {restoring ? "Restoring missing records…" : "Restore missing records"}
              </button>
            </div>
          )}
        </div>
      </section>
      <section className="card p-6 space-y-4">
        <div><h3 className="font-semibold text-lg">Legacy data migration</h3><p className="text-xs text-parchment-300/60 mt-1">Imports are explicit, additive and non-destructive. Existing specialist records are never deleted or overwritten.</p></div>
        <select aria-label="Migration destination Page" value={target} onChange={(e) => setTarget(e.target.value)} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">
          <option value="">Choose destination Page…</option>
          {pages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}
        </select>
        {counts && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 text-xs"><div className="rounded bg-ink-700/50 p-3">Focus<br/><b>{counts.pomodoro}</b></div><div className="rounded bg-ink-700/50 p-3">Tasks<br/><b>{counts.tasks}</b></div><div className="rounded bg-ink-700/50 p-3">Habits<br/><b>{counts.habits}</b></div><div className="rounded bg-ink-700/50 p-3">Workouts<br/><b>{counts.exercise}</b></div><div className="rounded bg-ink-700/50 p-3">Weights<br/><b>{counts.weights}</b></div><div className="rounded bg-ink-700/50 p-3">Study / Work<br/><b>{counts.study}</b></div></div>}
        <p className="text-xs text-parchment-300/50">Study / Work imports legacy programs, subjects and content into the generic Study Node tree. Source records are retained; unresolved parent references are preserved and imported safely at the root.</p><div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <button disabled={!target || running} onClick={() => runMigration("pomodoro")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Import Focus Sessions</button>
          <button disabled={!target || running} onClick={() => runMigration("tasks")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Import Tasks</button>
          <button disabled={!target || running} onClick={() => runMigration("habits")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Import Habits</button>
          <button disabled={!target || running} onClick={() => runMigration("fitness")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Import Workouts + Measurements</button>
          <button disabled={!counts?.study || running} onClick={() => runMigration("study")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Import Study / Work hierarchy</button>
        </div>
        {message && <p className="text-sm text-brass-400">{message}</p>}
        {error && <p role="alert" className="text-sm text-clay-300">{error}</p>}
      </section>
    </div>
  );
}
