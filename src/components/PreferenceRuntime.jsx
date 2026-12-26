import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "../lib/auth";
import { setConfig, subscribeConfig } from "../lib/data";
import { applyPreferencesToDocument, DEFAULT_PREFERENCES, normalizePreferences } from "../lib/preferences";
const PreferenceContext = createContext(null);
export function usePreferences() {
  const context = useContext(PreferenceContext);
  if (!context) throw new Error("usePreferences must be used inside PreferenceRuntime.");
  return context;
}
export default function PreferenceRuntime({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const uidRef = useRef(uid);
  uidRef.current = uid;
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
    if (uidRef.current !== uid) return;
    const hasPreferencePatch = Object.hasOwn(patch, "preferences");
    const nextPreferences = hasPreferencePatch ? normalizePreferences(patch.preferences) : current.preferences;
    if (hasPreferencePatch) applyPreferencesToDocument(nextPreferences);
    setSnapshot((previous) => previous?.uid === uid ? { ...previous, config: { ...(previous.config || {}), ...patch }, ...(hasPreferencePatch ? { preferences: nextPreferences } : {}) } : previous);
  }
  return <PreferenceContext.Provider value={{ ...current, saveConfig, retry }}>{children}</PreferenceContext.Provider>;
}
