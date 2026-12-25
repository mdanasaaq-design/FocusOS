import { useState } from "react";
import { usePreferences } from "./PreferenceRuntime";
import { normalizePreferences } from "../lib/preferences";

const inputClass = "w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500";

function getAtPath(source, path) {
  return path.split(".").reduce((value, key) => value?.[key], source);
}

function setAtPath(target, path, value) {
  const keys = path.split(".");
  let current = target;
  for (const key of keys.slice(0, -1)) current = current[key];
  current[keys.at(-1)] = value;
}

function mergeDirtyDraft(saved, draft, dirtyPaths) {
  const next = JSON.parse(JSON.stringify(saved));
  dirtyPaths.forEach((path) => setAtPath(next, path, getAtPath(draft, path)));
  return next;
}

export default function SystemPreferences() {
  const { preferences: savedPreferences, saveConfig } = usePreferences();
  const [draft, setDraft] = useState(savedPreferences);
  const [dirtyPaths, setDirtyPaths] = useState(() => new Set());
  const preferences = dirtyPaths.size ? mergeDirtyDraft(savedPreferences, draft, dirtyPaths) : savedPreferences;
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  const update = (patch) => {
    setDraft({ ...preferences, ...patch });
    setDirtyPaths((current) => new Set([...current, ...Object.keys(patch)]));
    setSaved(false);
    setErrors({});
    setError("");
  };

  const updateNested = (key, patch) => {
    setDraft({ ...preferences, [key]: { ...preferences[key], ...patch } });
    setDirtyPaths((current) => new Set([...current, ...Object.keys(patch).map((field) => `${key}.${field}`)]));
    setSaved(false);
    setErrors({});
    setError("");
  };

  function validateDraft() {
    const nextErrors = {};
    try {
      if (typeof preferences.locale !== "string" || !preferences.locale.trim()) throw new Error();
      new Intl.DateTimeFormat(preferences.locale).format();
    } catch {
      nextErrors.locale = "Enter a valid locale, such as en-IN or en-US.";
    }
    try {
      if (typeof preferences.timeZone !== "string" || !preferences.timeZone.trim()) throw new Error();
      new Intl.DateTimeFormat("en-US", { timeZone: preferences.timeZone.trim() }).format();
    } catch {
      nextErrors.timeZone = "Enter a valid IANA time zone, such as Asia/Kolkata.";
    }
    if (preferences.greeting.mode === "custom" && !preferences.greeting.text.trim()) {
      nextErrors.greetingText = "Enter a custom greeting or choose a time-based greeting.";
    }
    if (preferences.greeting.mode === "time") {
      for (const key of ["morning", "afternoon", "evening", "night"]) {
        if (!preferences.greeting.timeMessages[key]?.trim()) {
          nextErrors[`greeting.${key}`] = "Enter a greeting or choose a different greeting mode.";
        }
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function save() {
    if (!dirtyPaths.size || saving || !validateDraft()) return;
    setSaving(true);
    setError("");
    try {
      await saveConfig({ preferences: normalizePreferences(preferences) });
      setDirtyPaths(new Set());
      setSaved(true);
    } catch (saveError) {
      setError(saveError.message || "Unable to save preferences.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="card p-6 space-y-6">
    <div><h2 className="font-semibold text-lg">Language & Region</h2><p className="text-xs text-parchment-300/70 mt-1">These settings control how FocusOS presents dates, times, language direction, greetings and accessibility.</p></div>
    <div className="grid md:grid-cols-2 gap-4">
      <label className="text-xs text-parchment-300">Application language<select value={preferences.language} onChange={(event) => update({ language: event.target.value })} className={`${inputClass} mt-1`}>
        <option value="en">English</option><option value="ur">Urdu — Partial translation</option><option value="hi">Hindi — Partial translation</option><option value="ar">Arabic — Partial translation</option><option value="te">Telugu — Partial translation</option><option value="bn">Bengali — Partial translation</option>
      </select><span className="block text-[11px] text-parchment-300/60 mt-1">English is fully supported. Other languages are partial; untranslated feature text falls back to English.</span></label>
      <label className="text-xs text-parchment-300">Regional format<input value={preferences.locale} onChange={(event) => update({ locale: event.target.value })} className={`${inputClass} mt-1`} placeholder="en-IN" aria-invalid={Boolean(errors.locale)} aria-describedby={errors.locale ? "locale-error" : undefined} />{errors.locale && <span id="locale-error" role="alert" className="block text-[11px] text-clay-400 mt-1">{errors.locale}</span>}</label>
      <label className="text-xs text-parchment-300">Time zone<input value={preferences.timeZone} onChange={(event) => update({ timeZone: event.target.value })} className={`${inputClass} mt-1`} placeholder="Asia/Kolkata" aria-invalid={Boolean(errors.timeZone)} aria-describedby={errors.timeZone ? "timezone-error" : undefined} />{errors.timeZone && <span id="timezone-error" role="alert" className="block text-[11px] text-clay-400 mt-1">{errors.timeZone}</span>}</label>
      <label className="text-xs text-parchment-300">Time format<select value={preferences.timeFormat} onChange={(event) => update({ timeFormat: event.target.value })} className={`${inputClass} mt-1`}><option value="12h">12-hour</option><option value="24h">24-hour</option></select></label>
      <label className="text-xs text-parchment-300">Date format<select value={preferences.dateFormat} onChange={(event) => update({ dateFormat: event.target.value })} className={`${inputClass} mt-1`}><option value="short">Short</option><option value="medium">Medium</option><option value="long">Long</option><option value="full">Full</option></select></label>
      <label className="text-xs text-parchment-300">Primary calendar<select value="gregorian" disabled className={`${inputClass} mt-1`}><option value="gregorian">Gregorian</option></select><span className="block text-[11px] text-parchment-300/60 mt-1">The first-release Calendar uses a Gregorian month grid. A primary Hijri option will return when a full Hijri grid is supported.</span></label>
      <label className="text-xs text-parchment-300">Hijri method<select value={preferences.calendar.hijriMethod} onChange={(event) => updateNested("calendar", { hijriMethod: event.target.value })} className={`${inputClass} mt-1`}><option value="tabular">Tabular (civil)</option><option value="ummalqura">Umm al-Qura</option></select></label>
      <label className="text-xs text-parchment-300">Secondary calendar<select value={preferences.calendar.secondary} onChange={(event) => updateNested("calendar", { secondary: event.target.value, showSecondary: event.target.value !== "none" })} className={`${inputClass} mt-1`}><option value="hijri">Hijri</option><option value="gregorian">Gregorian</option><option value="none">None</option></select></label>
      <label className="text-xs text-parchment-300">Week starts on<select value={preferences.weekStartsOn} onChange={(event) => update({ weekStartsOn: Number(event.target.value) })} className={`${inputClass} mt-1`}>{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((day, index) => <option key={day} value={index}>{day}</option>)}</select></label>
    </div>
    <div className="border-t border-ink-600 pt-5 space-y-4">
      <div><h3 className="font-medium">Greeting</h3><p className="text-xs text-parchment-300/60 mt-1">Choose a time-based greeting and optionally add a fixed greeting before it.</p></div>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={preferences.greeting.enabled} onChange={(event) => updateNested("greeting", { enabled: event.target.checked })} /> Enable greeting</label>
      <select aria-label="Greeting mode" value={preferences.greeting.mode} onChange={(event) => updateNested("greeting", { mode: event.target.value })} className={inputClass}><option value="time">Time-based greeting</option><option value="custom">Custom greeting</option></select>
      {preferences.greeting.mode === "custom" ? <><input aria-label="Custom greeting" value={preferences.greeting.text} onChange={(event) => updateNested("greeting", { text: event.target.value })} className={inputClass} placeholder="Hello…" />{errors.greetingText && <p role="alert" className="text-xs text-clay-400">{errors.greetingText}</p>}</> : <>
        <div className="grid md:grid-cols-2 gap-3">{Object.entries(preferences.greeting.timeMessages).map(([key, value]) => <label key={key} className="text-xs text-parchment-300 capitalize">{key}<input value={value} onChange={(event) => updateNested("greeting", { timeMessages: { ...preferences.greeting.timeMessages, [key]: event.target.value } })} className={`${inputClass} mt-1`} aria-invalid={Boolean(errors[`greeting.${key}`])} />{errors[`greeting.${key}`] && <span role="alert" className="block text-[11px] text-clay-400 mt-1">{errors[`greeting.${key}`]}</span>}</label>)}</div>
        <div className="rounded-xl border border-ink-600 bg-ink-800/40 p-4 space-y-3">
          <p className="text-xs font-medium">Fixed greeting</p>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={preferences.greeting.prefixEnabled} onChange={(event) => updateNested("greeting", { prefixEnabled: event.target.checked })} /> Show before time-based greeting</label>
          <input aria-label="Greeting prefix" value={preferences.greeting.prefixText} onChange={(event) => updateNested("greeting", { prefixText: event.target.value })} className={inputClass} placeholder="Assalamualaikum" />
        </div>
      </>}
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={preferences.greeting.includeName} onChange={(event) => updateNested("greeting", { includeName: event.target.checked })} /> Include display name</label>
    </div>
    <div className="border-t border-ink-600 pt-5 space-y-4">
      <div><h3 className="font-medium">Clock</h3><p className="text-xs text-parchment-300/60 mt-1">Control the Dashboard clock without changing the rest of your time settings.</p></div>
      <label className="text-xs text-parchment-300">Clock style<select value={preferences.clock.style} onChange={(event) => updateNested("clock", { style: event.target.value })} className={`${inputClass} mt-1`}><option value="digital">Digital</option><option value="analog">Analog</option><option value="minimal">Minimal</option><option value="flip">Flip-style</option><option value="binary">Binary-style</option></select></label>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={preferences.clock.enabled} onChange={(event) => updateNested("clock", { enabled: event.target.checked })} /> Show clock</label>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={preferences.clock.showSeconds} onChange={(event) => updateNested("clock", { showSeconds: event.target.checked })} /> Show seconds</label>
    </div>
    <div className="border-t border-ink-600 pt-5 space-y-4">
      <div><h3 className="font-medium">Accessibility</h3><p className="text-xs text-parchment-300/60 mt-1">These preferences apply system-wide.</p></div>
      <div className="grid md:grid-cols-2 gap-4"><label className="text-xs text-parchment-300">UI scale<select value={preferences.accessibility.scale} onChange={(event) => updateNested("accessibility", { scale: event.target.value })} className={`${inputClass} mt-1`}><option value="normal">Normal</option><option value="large">Large</option><option value="extra-large">Extra large</option></select></label><label className="text-xs text-parchment-300">Density<select value={preferences.accessibility.density} onChange={(event) => updateNested("accessibility", { density: event.target.value })} className={`${inputClass} mt-1`}><option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="spacious">Spacious</option></select></label></div>
      <div className="grid md:grid-cols-3 gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={preferences.accessibility.highContrast} onChange={(event) => updateNested("accessibility", { highContrast: event.target.checked })} /> High contrast</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={preferences.accessibility.reducedMotion} onChange={(event) => updateNested("accessibility", { reducedMotion: event.target.checked })} /> Reduced motion</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={preferences.accessibility.largeTargets} onChange={(event) => updateNested("accessibility", { largeTargets: event.target.checked })} /> Large targets</label></div>
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-ink-600 pt-5">
      <div aria-live="polite">{error ? <p role="alert" className="text-sm text-red-400">{error}</p> : <p className="text-sm text-emerald-400">{saved ? "Preferences saved." : dirtyPaths.size ? "Unsaved changes" : ""}</p>}</div>
      <button type="button" onClick={save} disabled={!dirtyPaths.size || saving} className="focusos-button focusos-button-primary">{saving ? "Saving…" : "Save preferences"}</button>
    </div>
  </section>;
}
