import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { setConfig, subscribeConfig } from "../lib/data";
import { applyPreferencesToDocument, DEFAULT_PREFERENCES, normalizePreferences } from "../lib/preferences";

const PreferenceContext = createContext(null);

function PreferenceStatus({ status, error, onRetry }) {
  if (status === "error") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-ink-950 px-6 py-10 text-parchment-100">
        <section className="w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-6" role="alert">
          <p className="text-xs uppercase tracking-wider text-clay-400">Preferences unavailable</p>
          <h1 className="mt-2 text-xl font-semibold">FocusOS could not load your settings.</h1>
          <p className="mt-3 text-sm leading-6 text-parchment-300">
            Your saved settings have not been replaced. Check your connection and retry.
          </p>
          {error && <p className="mt-2 text-xs text-parchment-300/70">{error}</p>}
          <button type="button" onClick={onRetry} className="mt-5 rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-ink-950">
            Retry
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-ink-950 text-parchment-300" role="status" aria-live="polite">
      <span className="text-sm">Loading your settings…</span>
    </main>
  );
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
    const unsubscribe = subscribeConfig(
      uid,
      (config) => {
        if (!active) return;
        const preferences = normalizePreferences(config?.preferences);
        applyPreferencesToDocument(preferences);
        setSnapshot({
          uid,
          status: "ready",
          config: config || null,
          preferences,
          error: null,
        });
      },
      (error) => {
        if (!active) return;
        setSnapshot({
          uid,
          status: "error",
          config: null,
          preferences: DEFAULT_PREFERENCES,
          error: error?.message || "Unable to read saved preferences.",
        });
      }
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, [uid, retryKey]);

  const current = uid && snapshot?.uid === uid
    ? snapshot
    : { uid, status: uid ? "loading" : "idle", config: null, preferences: DEFAULT_PREFERENCES, error: null };

  useEffect(() => {
    if (current.status === "ready") applyPreferencesToDocument(current.preferences);
  }, [current.status, current.preferences]);

  if (!uid) {
    return <PreferenceContext.Provider value={{ status: "idle", config: null, preferences: DEFAULT_PREFERENCES, error: null, saveConfig: async () => { throw new Error("An authenticated account is required to save settings."); } }}>{children}</PreferenceContext.Provider>;
  }

  async function saveConfig(patch) {
    if (!uid) throw new Error("An authenticated account is required to save settings.");
    await setConfig(uid, patch);
    const hasPreferencePatch = Object.hasOwn(patch, "preferences");
    const nextPreferences = hasPreferencePatch ? normalizePreferences(patch.preferences) : current.preferences;
    if (hasPreferencePatch) applyPreferencesToDocument(nextPreferences);
    setSnapshot((previous) => previous?.uid === uid
      ? {
          ...previous,
          config: { ...(previous.config || {}), ...patch },
          ...(hasPreferencePatch ? { preferences: nextPreferences } : {}),
        }
      : previous);
  }

  if (current.status !== "ready") {
    return <PreferenceStatus status={current.status} error={current.error} onRetry={() => {
      setSnapshot(null);
      setRetryKey((value) => value + 1);
    }} />;
  }

  return (
    <PreferenceContext.Provider value={{ ...current, saveConfig }}>
      {children}
    </PreferenceContext.Provider>
  );
}
