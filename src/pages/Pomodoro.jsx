import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { useAuth } from "../lib/auth";
import { addPomodoroSession, createPomodoroSessionId, subscribePomodoroSessions } from "../lib/data";
import { timerKey, recoverTimer, storeTimer, claimTimerCompletion, secondsUntil, validDurations, resetTimerCompletion } from "../application/focusTimer.js";
import { subscribeNodes } from "../data/nodes";
import { todayKey } from "../lib/dates";

const PRESETS = [
  { id: "25-5", label: "25 / 5", focus: 25, break: 5 },
  { id: "50-10", label: "50 / 10", focus: 50, break: 10 },
  { id: "custom", label: "Custom", focus: null, break: null },
];

export default function Pomodoro() {
  const { user } = useAuth();
  const storageKey = timerKey(user.uid, null, null, "pomodoro");
  const [saved] = useState(() => recoverTimer(storageKey, "pomodoro"));
  const [notice, setNotice] = useState(saved ? "Session recovered. Resume or reset." : "");
  const [coreNodes, setCoreNodes] = useState([]);
  const [legacyStudyNodes, setLegacyStudyNodes] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [presetId, setPresetId] = useState(saved ? "custom" : "25-5");
  const [customFocus, setCustomFocus] = useState(saved?.focus ?? 25);
  const [customBreak, setCustomBreak] = useState(saved?.rest ?? 5);
  const [linkedNodeId, setLinkedNodeId] = useState(saved?.label ?? "");

  const [phase, setPhase] = useState(saved?.phase ?? "focus"); // focus | break
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(saved?.left ?? 25 * 60);
  const intervalRef = useRef(null);
  const deadline = useRef(0);
  const completionGuardRef = useRef(false);
  const sessionIdRef = useRef(saved?.id ?? null);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    const unsubscribeCore = subscribeNodes(user.uid, "core", setCoreNodes);
    const unsubscribeLegacyStudy = subscribeNodes(user.uid, "study", setLegacyStudyNodes);
    const u2 = subscribePomodoroSessions(user.uid, setSessions);
    return () => { unsubscribeCore(); unsubscribeLegacyStudy(); u2(); };
  }, [user]);

  const preset = PRESETS.find((p) => p.id === presetId);
  const focusMin = presetId === "custom" ? Number(customFocus) || 0 : preset.focus;
  const breakMin = presetId === "custom" ? Number(customBreak) || 0 : preset.break;

  useEffect(() => {
    if (!running && !sessionIdRef.current) {
      setRemaining((phase === "focus" ? focusMin : breakMin) * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusMin, breakMin, phase]);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return undefined;
    }
    intervalRef.current = setInterval(() => {
      setRemaining(secondsUntil(deadline.current));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  useEffect(() => {
    if (saved) storeTimer(storageKey, { ...saved, deadline: 0 });
  }, [saved, storageKey]);

  const handlePhaseComplete = useCallback(async () => {
    setRunning(false);
    if (phase === "focus") {
      setError("");
      setCompleting(true);
      const sessionId = sessionIdRef.current || createPomodoroSessionId(user.uid);
      sessionIdRef.current = sessionId;
      try {
        await addPomodoroSession(user.uid, {
          sessionId,
          date: todayKey(),
          durationMinutes: focusMin,
          linkedNodeId: linkedNodeId || null,
        });
        sessionIdRef.current = null;
      } catch (err) {
        setError(err.message || "Unable to save focus session. Start again to retry safely.");
        resetTimerCompletion(completionGuardRef);
        return;
      } finally {
        setCompleting(false);
      }
      setPhase("break");
      setRemaining(breakMin * 60);
    } else {
      sessionIdRef.current = null;
      setPhase("focus");
      setRemaining(focusMin * 60);
    }
    storeTimer(storageKey, null);
  }, [breakMin, focusMin, linkedNodeId, phase, user.uid, storageKey]);

  useEffect(() => {
    if (!running || remaining !== 0 || !claimTimerCompletion(completionGuardRef)) return;
    void handlePhaseComplete();
  }, [handlePhaseComplete, remaining, running]);

  function toggleRunning() {
    if (!running) {
      if (!validDurations(Number(focusMin), Number(breakMin))) {
        setError("Enter whole minutes. Focus supports 1–240 and breaks support 1–120.");
        return;
      }
      setError("");
      deadline.current = Date.now() + remaining * 1000;
      if (remaining > 0) resetTimerCompletion(completionGuardRef);
      if (!sessionIdRef.current) {
        sessionIdRef.current = createPomodoroSessionId(user.uid);
      }
    }
    const left = running ? secondsUntil(deadline.current) : remaining;
    if (running) setRemaining(left);
    const stored = storeTimer(storageKey, { id: sessionIdRef.current, started: Date.now(),
      phase, count: 0, label: linkedNodeId, left, focus: focusMin, rest: breakMin, deadline: running ? 0 : deadline.current });
    setNotice(stored ? "" : "Storage unavailable. Keep this view open.");
    setRunning((current) => !current);
  }

  function reset() {
    if (completing) return;
    storeTimer(storageKey, null);
    setNotice("");
    resetTimerCompletion(completionGuardRef);
    sessionIdRef.current = null;
    setError("");
    setRunning(false);
    setPhase("focus");
    setRemaining(focusMin * 60);
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  const today = todayKey();
  const todayMinutes = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

  const studyNodes = [...coreNodes, ...legacyStudyNodes.filter((legacy) => !coreNodes.some((core) => core.id === legacy.id))];
  const currentLabel = studyNodes.find((x) => x.id === linkedNodeId)?.name || null;

  return (
    <div className="p-8 space-y-6">
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300">{error}</p>}

      <header>
        <h2 className="text-2xl font-display font-semibold">Pomodoro</h2>
        <p className="text-xs text-parchment-300 mt-1">
          Today: <span className="text-brass-400 font-semibold">{todayMinutes} min</span> focused
        </p>
      </header>

      <div className="card p-8 flex flex-col items-center max-w-md mx-auto">
        <div className="flex gap-1 bg-ink-700 rounded-lg p-1 mb-6">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              disabled={running || completing}
              onClick={() => { reset(); setPresetId(p.id); setPhase("focus"); setRunning(false); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-40 ${
                presetId === p.id ? "bg-brass-500 text-ink-950" : "text-parchment-300 hover:text-parchment-100"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {presetId === "custom" && !running && !completing && (
          <div className="flex items-center gap-3 mb-6 text-xs text-parchment-300">
            <label className="flex items-center gap-1.5">
              Focus
              <input type="number" min="1" value={customFocus} onChange={(e) => { reset(); setCustomFocus(e.target.value); }} className="w-14 bg-ink-700 border border-ink-600 rounded-md px-2 py-1 text-center outline-none" />
              min
            </label>
            <label className="flex items-center gap-1.5">
              Break
              <input type="number" min="1" value={customBreak} onChange={(e) => { reset(); setCustomBreak(e.target.value); }} className="w-14 bg-ink-700 border border-ink-600 rounded-md px-2 py-1 text-center outline-none" />
              min
            </label>
          </div>
        )}

        <p className={`text-xs uppercase tracking-widest mb-2 ${phase === "focus" ? "text-brass-400" : "text-teal-400"}`}>
          {phase === "focus" ? "Focus" : "Break"}
        </p>
        <div className="text-6xl font-display font-semibold tabular-nums mb-6">
          {mm}:{ss}
        </div>

        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={toggleRunning}
            disabled={completing}
            className="flex items-center gap-2 bg-brass-500 hover:bg-brass-400 text-ink-950 font-semibold rounded-lg px-5 py-2.5 text-sm"
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? "Pause" : "Start"}
          </button>
          <button
            onClick={reset}
            disabled={completing}
            className="flex items-center gap-2 border border-ink-600 hover:border-parchment-300 text-parchment-300 rounded-lg px-4 py-2.5 text-sm"
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>

        {!running && (
          <div className="w-full space-y-2">
            <p className="text-[11px] text-parchment-300">What are you working on? (optional)</p>
            <div className="flex gap-2">
              <select value={linkedNodeId} onChange={(e) => setLinkedNodeId(e.target.value)} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-2 py-1.5 text-xs outline-none">
                <option value="">General</option>
                {studyNodes.filter((node) => !node.archived).map((node) => <option key={node.id} value={node.id}>{node.path?.length ? "↳ " : ""}{node.name}</option>)}
              </select>
            </div>
          </div>
        )}
        {running && currentLabel && (
          <p className="text-xs text-parchment-300">Working on: <span className="text-brass-400">{currentLabel}</span></p>
        )}
      </div>
    </div>
  );
}
