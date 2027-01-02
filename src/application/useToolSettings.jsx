import { useEffect, useState } from "react";
import { subscribeToolSettings } from "../data/toolSettings.js";

export function useToolSettings(uid) {
  const [snapshot, setSnapshot] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let active = true;
    const stop = subscribeToolSettings(uid, settings => {
      if (active) setSnapshot({ uid, attempt, settings });
    }, error => {
      if (active) setSnapshot({ uid, attempt, error: error.message || "Unable to load tool settings." });
    });
    return () => { active = false; stop(); };
  }, [uid, attempt]);
  const current = snapshot?.uid === uid && snapshot?.attempt === attempt ? snapshot : null;
  const status = current?.error
    ? <div role="alert">{current.error} <button type="button" className="underline p-2" onClick={() => setAttempt(n => n + 1)}>Retry settings</button></div>
    : <p role="status" className="p-4 text-sm">Loading tool settings…</p>;
  return { settings: current?.settings, status };
}
