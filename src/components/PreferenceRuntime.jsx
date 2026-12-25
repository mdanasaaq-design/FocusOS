import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { setConfig, subscribeConfig } from "../lib/data";
import { applyPreferencesToDocument, DEFAULT_PREFERENCES, normalizePreferences } from "../lib/preferences";
const PreferenceContext = createContext(null);
export function PreferenceStatus({ status, error, onRetry, onSignOut }) {
  if (status === "error") return <main className="min-h-screen flex items-center justify-center bg-ink-950 px-6 py-10 text-parchment-100"><section className="w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-6" role="alert"><p className="text-xs uppercase tracking-wider text-clay-400">Preferences unavailable</p><h1 className="mt-2 text-xl font-semibold">FocusOS could not load your settings.</h1><p className="mt-3 text-sm leading-6 text-parchment-300">Your saved settings have not been replaced. Check your connection and retry.</p>{error && <p className="mt-2 text-xs text-parchment-300/70">{error}</p>}<div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={onRetry} className="rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-ink-950">Retry</button><button type="button" onClick={() => onSignOut?.()} className="rounded-lg border border-ink-600 px-4 py-2 text-sm text-parchment-200 hover:bg-ink-800">Sign out</button></div></section></main>;
  return <main className="min-h-screen flex items-center justify-center bg-ink-950 text-parchment-300" role="status" aria-live="polite"><span className="text-sm">Loading your settings…</span></main>;
}
export function usePreferences() {
  const context = useContext(PreferenceContext);
  if (!context) throw new Error("usePreferences must be used inside PreferenceRuntime.");
  return context;
}
export default function PreferenceRuntime({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [snapshot, setSnapshot] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  useEffect(() => {
    if (!uid) return undefined;
    let active = true;
    const unsubscribe = subscribeConfig(uid, (config) => {
      if (!active) return;
      const preferences = normalizePreferences(config?.preferences);
      applyPreferencesToDocument(preferences);
      setSnapshot({ uid, status: "ready", config: config || null, preferences, error: null });
    }, (error) => {
      if (!active) return;
      setSnapshot({ uid, status: "error", config: null, preferences: DEFAULT_PREFERENCES, error: error?.message || "Unable to read saved preferences." });
    });
    return () => { active = false; unsubscribe(); };
  }, [uid, retryKey]);
  const current = uid && snapshot?.uid === uid ? snapshot : { uid, status: uid ? "loading" : "idle", config: null, preferences: DEFAULT_PREFERENCES, error: null };
  useEffect(() => {
    applyPreferencesToDocument(current.status === "ready" ? current.preferences : DEFAULT_PREFERENCES);
  }, [current.status, current.preferences]);
  useEffect(() => {
    if (!uid || !import.meta.env.VITE_FOCUSOS_E2E_TESTS) return undefined;
    const control = {
      uid,
      fail: (code = "permission-denied") => setSnapshot({
        uid,
        status: "error",
        config: null,
        preferences: DEFAULT_PREFERENCES,
        error: code,
      }),
    };
    window.__FOCUSOS_E2E_CONFIG__ = control;
    return () => {
      if (window.__FOCUSOS_E2E_CONFIG__ === control) delete window.__FOCUSOS_E2E_CONFIG__;
    };
  }, [uid]);

  const retry = () => { setSnapshot(null); setRetryKey((value) => value + 1); };
  async function saveConfig(patch) {
    if (!uid) throw new Error("An authenticated account is required to save settings.");
    await setConfig(uid, patch);
    const hasPreferencePatch = Object.hasOwn(patch, "preferences");
    const nextPreferences = hasPreferencePatch ? normalizePreferences(patch.preferences) : current.preferences;
    if (hasPreferencePatch) applyPreferencesToDocument(nextPreferences);
    setSnapshot((previous) => previous?.uid === uid ? { ...previous, config: { ...(previous.config || {}), ...patch }, ...(hasPreferencePatch ? { preferences: nextPreferences } : {}) } : previous);
  }
  return <PreferenceContext.Provider value={{ ...current, saveConfig, retry }}>{children}</PreferenceContext.Provider>;
}
