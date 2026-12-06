import { useEffect, useMemo, useRef, useState } from "react";

import { Plus, Archive, Save } from "lucide-react";
import { useAuth } from "../lib/auth";
import { subscribeProfile, setProfile, subscribeConfig, setConfig } from "../lib/data";
import { subscribeUserCapabilities, addUserCapability } from "../data/userCapabilities";
import { subscribePages, addPage, updatePage, archivePage, normalizePageConfig } from "../data/pages";
import { subscribeNodes } from "../data/nodes";
import { CAPABILITIES, USER_CAPABILITY_PREFIX } from "../modules/capabilities";
import { getDefaultDashboard, normalizeDashboard, normalizeDashboardLayouts } from "../modules/dashboard";
import { normalizePreferences } from "../lib/preferences";
import { LANGUAGE_OPTIONS } from "../lib/i18n";
import NodeFieldBuilder from "../components/NodeFieldBuilder";
import DashboardBuilder from "../components/DashboardBuilder";

export default function Settings() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [adjustment, setAdjustment] = useState(0);
  const [language, setLanguage] = useState("en");
  const [locale, setLocale] = useState("en-IN");
  const [preferences, setPreferences] = useState(normalizePreferences());
  const [dashboard, setDashboard] = useState(getDefaultDashboard);
  const [dashboardLayouts, setDashboardLayouts] = useState([getDefaultDashboard()]);
  const [activeDashboardId, setActiveDashboardId] = useState("dashboard");
  const [dashboardConfigLoaded, setDashboardConfigLoaded] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [readErrors, setReadErrors] = useState({});
  const [reloadKey, setReloadKey] = useState(0);
  const dashboardDirtyRef = useRef(false);
  const profileDirtyRef = useRef(false);
  const preferencesDirtyRef = useRef(false);
  const pageDraftDirtyRef = useRef(false);
  const pagesLoadedRef = useRef(false);
  const activeUserIdRef = useRef(null);
  const loadedPageIdRef = useRef(null);
  const expectedDashboardIdRef = useRef(null);

  const [pages, setPages] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState("");
  const [pageName, setPageName] = useState("");
  const [newPageName, setNewPageName] = useState("");
  const [pageDescription, setPageDescription] = useState("");
  const [pageIcon, setPageIcon] = useState("◆");
  const [pageColor, setPageColor] = useState("#428475");
  const [pageConfig, setPageConfig] = useState(normalizePageConfig());
  const [pageSaving, setPageSaving] = useState(false);
  const [pageSaved, setPageSaved] = useState(false);
  const [pageError, setPageError] = useState("");

  const [userCapabilities, setUserCapabilities] = useState([]);
  const [capabilityName, setCapabilityName] = useState("");
  const [capabilityDescription, setCapabilityDescription] = useState("");
  const [capabilityFields, setCapabilityFields] = useState([]);
  const [capabilitySaving, setCapabilitySaving] = useState(false);
  const [capabilitySaved, setCapabilitySaved] = useState(false);
  const [capabilityError, setCapabilityError] = useState("");

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!user) return;
    if (activeUserIdRef.current !== user.uid) {
      activeUserIdRef.current = user.uid;
      dashboardDirtyRef.current = false;
      profileDirtyRef.current = false;
      preferencesDirtyRef.current = false;
      pageDraftDirtyRef.current = false;
      pagesLoadedRef.current = false;
      loadedPageIdRef.current = null;
      expectedDashboardIdRef.current = null;
      setName("");
      setAdjustment(0);
      setLanguage("en");
      setLocale("en-IN");
      setPreferences(normalizePreferences());
      setPages([]);
      setNodes([]);
      setUserCapabilities([]);
      setSelectedPageId("");
      setDashboard(getDefaultDashboard());
      setDashboardLayouts([getDefaultDashboard()]);
      setActiveDashboardId("dashboard");
      setProfileLoaded(false);
    }
    setDashboardConfigLoaded(false);
    setReadErrors({});
    const reportError = (key) => (error) => setReadErrors((current) => ({
      ...current,
      [key]: error?.message || `Unable to load ${key} data. Check your connection and retry.`,
    }));
    const clearError = (key) => setReadErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    const unsubProfile = subscribeProfile(user.uid, (profile) => {
      clearError("profile");
      setProfileLoaded(true);
      if (profile && !profileDirtyRef.current) {
        setName(profile.name || "");
        setAdjustment(profile.hijriAdjustmentDays || 0);
      }
    }, reportError("profile"));
    const unsubConfig = subscribeConfig(user.uid, (config) => {
      clearError("config");
      const layoutState = normalizeDashboardLayouts(config || {});
      const matchesSavedLayout = !expectedDashboardIdRef.current || layoutState.activeDashboardId === expectedDashboardIdRef.current;
      if (!dashboardDirtyRef.current && matchesSavedLayout) {
        if (expectedDashboardIdRef.current === layoutState.activeDashboardId) expectedDashboardIdRef.current = null;
        setDashboardLayouts(layoutState.layouts);
        setActiveDashboardId(layoutState.activeDashboardId);
        setDashboard(layoutState.layouts.find((layout) => layout.id === layoutState.activeDashboardId) || layoutState.layouts[0]);
      }
      if (!preferencesDirtyRef.current) {
        const prefs = normalizePreferences(config?.preferences);
        setPreferences(prefs);
        setLanguage(prefs.language);
        setLocale(prefs.locale);
      }
      setDashboardConfigLoaded(true);
    }, reportError("config"));
    const unsubPages = subscribePages(user.uid, (nextPages) => {
      clearError("pages");
      pagesLoadedRef.current = true;
      setPages(nextPages);
    }, { onError: reportError("pages") });
    const unsubCapabilities = subscribeUserCapabilities(user.uid, (items) => {
      clearError("capabilities");
      setUserCapabilities(items);
    }, { onError: reportError("capabilities") });
    const unsubNodes = subscribeNodes(user.uid, "core", (items) => {
      clearError("nodes");
      setNodes(items);
    }, { onError: reportError("nodes") });
    return () => { unsubProfile(); unsubConfig(); unsubPages(); unsubCapabilities(); unsubNodes(); };
  }, [user, reloadKey]);

  useEffect(() => {
    if (!selectedPageId && pages[0]) setSelectedPageId(pages[0].id);
  }, [pages, selectedPageId]);

  const detectedLanguage = typeof navigator !== "undefined" ? (navigator.language || "en").split("-")[0] : "en";
  const supportedDetectedLanguage = LANGUAGE_OPTIONS.some(([key]) => key === detectedLanguage) ? detectedLanguage : "en";
  const detectedLocale = typeof navigator !== "undefined" ? (navigator.language || "en-IN") : "en-IN";
  const detectedTimeZone = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Asia/Kolkata";

  const selectedPage = useMemo(() => pages.find((page) => page.id === selectedPageId) || null, [pages, selectedPageId]);

  function updatePreferences(updater) {
    if (dashboardConfigLoaded) preferencesDirtyRef.current = true;
    setPreferences(updater);
  }

  function retrySettingsReads() {
    setReadErrors({});
    setDashboardConfigLoaded(false);
    setProfileLoaded(false);
    setReloadKey((key) => key + 1);
  }

  useEffect(() => {
    if (!selectedPage) return;
    if (loadedPageIdRef.current !== selectedPageId) {
      loadedPageIdRef.current = selectedPageId;
      pageDraftDirtyRef.current = false;
    }
    if (pageDraftDirtyRef.current) return;
    setPageName(selectedPage.name || "");
    setPageDescription(selectedPage.description || "");
    setPageIcon(selectedPage.icon || "◆");
    setPageColor(selectedPage.color || "#428475");
    setPageConfig(normalizePageConfig(selectedPage.config));
    setPageSaved(false);
    setPageError("");
  }, [selectedPageId, selectedPage]);

  async function createNewPage(event) {
    event.preventDefault();
    setPageError("");
    try {
      const ref = await addPage(user.uid, { name: newPageName });
      setSelectedPageId(ref.id);
      setNewPageName("");
    } catch (error) {
      setPageError(error.message || "Unable to create Page.");
    }
  }

  async function savePage() {
    if (!selectedPage || readErrors.pages) return;
    setPageSaving(true);
    setPageSaved(false);
    setPageError("");
    try {
      const updatedPage = {
        name: pageName.trim(),
        description: pageDescription.trim(),
        icon: pageIcon,
        color: pageColor,
        config: normalizePageConfig(pageConfig),
      };
      await updatePage(user.uid, selectedPage.id, updatedPage);
      setPages((current) => current.map((page) => page.id === selectedPage.id ? { ...page, ...updatedPage } : page));
      pageDraftDirtyRef.current = false;
      setPageSaved(true);
      setTimeout(() => setPageSaved(false), 2000);
    } catch (error) {
      setPageError(error.message || "Unable to save Page.");
    } finally {
      setPageSaving(false);
    }
  }

  function createDashboardLayout() {
    dashboardDirtyRef.current = true;
    const id = `dashboard-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const layout = normalizeDashboard({ ...getDefaultDashboard(), id, name: `Dashboard ${dashboardLayouts.length + 1}` });
    setDashboardLayouts((current) => [...current, layout]);
    setActiveDashboardId(id);
    setDashboard(layout);
  }

  function deleteDashboardLayout() {
    if (dashboardLayouts.length <= 1) return;
    if (!window.confirm(`Delete the "${dashboard.name}" layout? This only removes its layout configuration.`)) return;
    dashboardDirtyRef.current = true;
    const remaining = dashboardLayouts.filter((layout) => layout.id !== activeDashboardId);
    const next = remaining[0];
    if (!next) return;
    setDashboardLayouts(remaining);
    setActiveDashboardId(next.id);
    setDashboard(next);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!dashboardConfigLoaded || !profileLoaded || readErrors.profile || readErrors.config) return;
    setSaved(false);
    setSaveError("");
    try {
      await setProfile(user.uid, { name: name.trim(), hijriAdjustmentDays: Number(adjustment) });
      const normalizedDashboard = normalizeDashboard({ ...dashboard, id: activeDashboardId || dashboard.id });
      const nextLayouts = dashboardLayouts.map((layout) => layout.id === normalizedDashboard.id ? normalizedDashboard : layout);
      if (!nextLayouts.some((layout) => layout.id === normalizedDashboard.id)) {
        nextLayouts.push(normalizedDashboard);
      }
      await setConfig(user.uid, {
        dashboard: normalizedDashboard,
        dashboardLayouts: nextLayouts,
        activeDashboardId: normalizedDashboard.id,
        preferences: normalizePreferences({ ...preferences, language, locale }),
      });
      expectedDashboardIdRef.current = normalizedDashboard.id;
      dashboardDirtyRef.current = false;
      profileDirtyRef.current = false;
      preferencesDirtyRef.current = false;
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      setSaveError(error.message || "Unable to save settings.");
    }
  }

  async function createCapability(event) {
    event.preventDefault();
    if (readErrors.capabilities) return;
    setCapabilitySaving(true);
    setCapabilityError("");
    try {
      await addUserCapability(user.uid, { name: capabilityName, description: capabilityDescription, fields: capabilityFields });
      setCapabilityName("");
      setCapabilityDescription("");
      setCapabilityFields([]);
      setCapabilitySaved(true);
      setTimeout(() => setCapabilitySaved(false), 2000);
    } catch (error) {
      setCapabilityError(error.message || "Unable to create capability.");
    } finally {
      setCapabilitySaving(false);
    }
  }

  const allCapabilities = [
    ...CAPABILITIES.map((item) => ({ key: item.key, label: item.label, description: item.description })),
    ...userCapabilities.map((item) => ({ key: `${USER_CAPABILITY_PREFIX}${item.id}`, label: item.name, description: item.description || "User-created capability." })),
  ];

  function togglePageCapability(key) {
    if (pagesLoadedRef.current) pageDraftDirtyRef.current = true;
    setPageConfig((current) => ({
      ...current,
      capabilities: current.capabilities.includes(key)
        ? current.capabilities.filter((item) => item !== key)
        : [...current.capabilities, key],
    }));
  }

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <header>
        <h2 className="text-2xl font-display font-semibold">Settings</h2>
        <p className="text-sm text-parchment-300/70 mt-1">Configure the system and build the Pages you want to use.</p>
      </header>

      {Object.keys(readErrors).length > 0 && <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300"><p className="font-semibold">Some Settings data could not be loaded.</p><ul className="mt-1 list-disc pl-5">{Object.entries(readErrors).map(([key, message]) => <li key={key}>{key}: {message}</li>)}</ul><button type="button" onClick={retrySettingsReads} className="mt-3 rounded-md border border-clay-500/40 px-3 py-1.5 text-xs font-semibold">Retry loading Settings</button></div>}
      <form onSubmit={handleSave} className="space-y-6">
        <section className="card p-6 space-y-5">
          <div><h3 className="font-semibold text-lg">Personal preferences</h3><p className="text-xs text-parchment-300/70 mt-1">These preferences belong only to your account.</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><label className="block text-xs text-parchment-300 mb-1">Language<select value={language} onChange={(e) => { if (dashboardConfigLoaded) preferencesDirtyRef.current = true; setLanguage(e.target.value); }} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">{LANGUAGE_OPTIONS.map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select><span className="block text-[11px] text-parchment-300/50 mt-1">Non-English options are partial: navigation labels are translated, while most feature copy remains English. Unsupported device languages use English.</span></label><label className="block text-xs text-parchment-300 mb-1">Regional format<select value={locale} onChange={(e) => { if (dashboardConfigLoaded) preferencesDirtyRef.current = true; setLocale(e.target.value); }} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="en-IN">India · English</option><option value="en-US">United States · English</option><option value="en-GB">United Kingdom · English</option><option value="ur-PK">Pakistan · Urdu</option><option value="ar-SA">Saudi Arabia · Arabic</option><option value="hi-IN">India · Hindi</option><option value="te-IN">India · Telugu</option><option value="bn-BD">Bangladesh · Bengali</option></select></label></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><label className="block text-xs text-parchment-300 mb-1">Time zone<select value={preferences.timeZone} onChange={(e) => updatePreferences((current) => ({ ...current, timeZone: e.target.value }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value={detectedTimeZone}>Device · {detectedTimeZone}</option><option value="Asia/Kolkata">Asia/Kolkata · India</option><option value="Asia/Dubai">Asia/Dubai · UAE</option><option value="Asia/Riyadh">Asia/Riyadh · Saudi Arabia</option><option value="Europe/London">Europe/London · UK</option><option value="America/New_York">America/New_York · US Eastern</option><option value="America/Los_Angeles">America/Los_Angeles · US Pacific</option><option value="Asia/Tokyo">Asia/Tokyo · Japan</option><option value="Australia/Sydney">Australia/Sydney · Australia</option></select><span className="block text-[11px] text-parchment-300/50 mt-1">Uses the device time zone by default; you can override it.</span></label><div className="rounded-lg border border-ink-700 bg-ink-800/30 px-3 py-3 text-xs text-parchment-300/70 flex items-center justify-between gap-3"><span>Detected device<br/><span className="text-[11px] text-parchment-300/40">{detectedLanguage} · {detectedLocale} · {detectedTimeZone}</span></span><button type="button" onClick={() => { setLanguage(supportedDetectedLanguage); setLocale(detectedLocale); updatePreferences((current) => ({ ...current, timeZone: detectedTimeZone })); }} className="px-3 py-2 rounded-lg border border-ink-600 text-xs">Use device</button></div></div><div><label className="block text-xs text-parchment-300 mb-1">Display name</label><input value={name} onChange={(event) => { if (dashboardConfigLoaded) profileDirtyRef.current = true; setName(event.target.value); }} placeholder="Enter your display name" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500" /></div>
          <div><label className="block text-xs text-parchment-300 mb-1">Hijri date adjustment</label><select value={adjustment} onChange={(event) => { if (dashboardConfigLoaded) profileDirtyRef.current = true; setAdjustment(event.target.value); }} className="bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none"><option value={-2}>-2 days</option><option value={-1}>-1 day</option><option value={0}>No adjustment</option><option value={1}>+1 day</option><option value={2}>+2 days</option></select></div>
        </section>

        <section className="card p-6 space-y-5">
          <div><h3 className="font-semibold text-lg">Display & greeting</h3><p className="text-xs text-parchment-300/70 mt-1">Control how the Dashboard presents time and your greeting.</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-xs text-parchment-300">Clock style<select value={preferences.clock.style || "digital"} onChange={(e)=>updatePreferences((cur)=>({...cur,clock:{...cur.clock,style:e.target.value}}))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="digital">Digital</option><option value="analog">Analog</option><option value="minimal">Minimal</option><option value="flip">Flip-style</option><option value="binary">Binary-style</option></select></label><label className="block text-xs text-parchment-300">Time format<select value={preferences.timeFormat} onChange={(event) => updatePreferences((current) => ({ ...current, timeFormat: event.target.value }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="24h">24-hour · 01:24:45</option><option value="12h">12-hour · 01:24:45 PM</option></select></label><label className="block text-xs text-parchment-300">First day of week<select aria-label="First day of week" value={preferences.weekStartsOn} onChange={(event) => updatePreferences((current) => ({ ...current, weekStartsOn: Number(event.target.value) }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((day, index) => <option key={day} value={index}>{day}</option>)}</select><span className="block text-[11px] text-parchment-300/50 mt-1">Controls the weekday order in Calendar.</span></label>
            <label className="flex items-center justify-between gap-4 rounded-lg border border-ink-700 bg-ink-800/30 px-3 py-3 text-sm"><span><span className="block">Show seconds</span><span className="block text-[11px] text-parchment-300/50">Keep the live clock precise to the second.</span></span><input type="checkbox" checked={preferences.clock.showSeconds === true} onChange={(event) => updatePreferences((current) => ({ ...current, clock: { ...current.clock, showSeconds: event.target.checked } }))} className="h-4 w-4 accent-brass-500" /></label>
          </div>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-ink-700 bg-ink-800/30 px-3 py-3 text-sm"><span><span className="block">Show greeting</span><span className="block text-[11px] text-parchment-300/50">Keep the greeting at the top of the Dashboard.</span></span><input type="checkbox" checked={preferences.greeting.enabled !== false} onChange={(event) => updatePreferences((current) => ({ ...current, greeting: { ...current.greeting, enabled: event.target.checked } }))} className="h-4 w-4 accent-brass-500" /></label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-xs text-parchment-300">Greeting prefix<input value={preferences.greeting.prefixText} onChange={(event) => updatePreferences((current) => ({ ...current, greeting: { ...current.greeting, prefixText: event.target.value, prefixEnabled: event.target.value.trim().length > 0 } }))} placeholder="Assalamualaikum warahmatullahi wabarakatuhu" className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /><span className="block text-[11px] text-parchment-300/50 mt-1">Leave empty to hide the prefix.</span></label>
            <label className="block text-xs text-parchment-300">Greeting name<select value={preferences.greeting.includeName ? "yes" : "no"} onChange={(event) => updatePreferences((current) => ({ ...current, greeting: { ...current.greeting, includeName: event.target.value === "yes" } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="yes">Include display name</option><option value="no">Do not include name</option></select></label>
          </div>
        </section>

        <section className="card p-6 space-y-4">
          <div><h3 className="font-semibold text-lg">Pages</h3><p className="text-xs text-parchment-300/70 mt-1">Pages are user-created areas of FocusOS. A new Page starts empty; you decide exactly what it contains.</p></div>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3">
            <input value={newPageName} onChange={(event) => setNewPageName(event.target.value)} aria-label="New Page name" placeholder="New Page name" className="bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />
            <select value={pageIcon} onChange={(event) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageIcon(event.target.value); }} className="w-20 bg-ink-700 border border-ink-600 rounded-lg px-2 py-2 text-center text-lg" aria-label="Page icon">{["◆","⌂","✓","◷","★","♡","☀","✦","✧","●","○","◇","△","⬟","⬢","☁","⚡","☕","📚","💼","🏠","🎯","💪","📝","📅","💡","🔧","🎨","🎵","💰","🌱","🚀","🧠","❤️","⭐","🔥","🏆","🎓","🕌","🌙","🎮"].map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select>
            <button type="button" onClick={createNewPage} disabled={!newPageName.trim()} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm"><Plus size={15}/> Create Page</button>
          </div>

          {pages.length === 0 ? (
            <div className="border border-dashed border-ink-600 rounded-xl p-6 text-center text-sm text-parchment-300/60">No user Pages yet. Create one above.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5">
              <div className="space-y-1">
                {pages.map((page) => <button key={page.id} type="button" onClick={() => setSelectedPageId(page.id)} className={`w-full text-left px-3 py-2 rounded-lg text-sm ${selectedPageId === page.id ? "bg-brass-500/15 text-brass-400" : "text-parchment-300 hover:bg-ink-800"}`}><span className="mr-2" style={{color: page.color}}>{page.icon}</span>{page.name}</button>)}
              </div>

              {selectedPage && (
                <div className="space-y-5 border-l border-ink-700 pl-5">
                  <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-3">
                    <input aria-label="Page icon symbol" value={pageIcon} onChange={(event) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageIcon(event.target.value.slice(0,4)); }} className="w-20 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-center" />
                    <input aria-label="Page name" value={pageName} onChange={(event) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageName(event.target.value); }} className="bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />
                    <input type="color" aria-label="Page color" value={pageColor} onChange={(event) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageColor(event.target.value); }} className="h-10 w-14 bg-transparent border-0" />
                  </div>
                  <textarea value={pageDescription} onChange={(event) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageDescription(event.target.value); }} rows={2} aria-label="Page description" placeholder="Optional Page description" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />

                  <div className="border-t border-ink-700 pt-5 space-y-4">
                    <div><p className="text-sm font-semibold">What should this Page contain?</p><p className="text-xs text-parchment-300/55 mt-1">Nothing appears unless you enable it here.</p></div>
                    <NodeFieldBuilder fields={pageConfig.fields} onChange={(fields) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageConfig((current) => ({ ...current, fields })); }} />
                    <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Show child content</span><span className="block text-[11px] text-parchment-300/50">Allow this Page to contain child items.</span></span><input type="checkbox" checked={pageConfig.showChildren === true} onChange={(e) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageConfig((current) => ({ ...current, showChildren: e.target.checked })); }} className="h-4 w-4 accent-brass-500"/></label>
                  </div>

                  <div className="border-t border-ink-700 pt-5 space-y-3">
                    <div><p className="text-sm font-semibold">Capabilities</p><p className="text-xs text-parchment-300/55 mt-1">Attach only the behaviors you want this Page to have.</p></div>
                    {allCapabilities.map((capability) => <label key={capability.key} className="flex items-center justify-between gap-4 border-b border-ink-700/60 pb-3 last:border-0"><div><p className="text-sm">{capability.label}</p><p className="text-[11px] text-parchment-300/50">{capability.description}</p></div><input type="checkbox" checked={pageConfig.capabilities.includes(capability.key)} onChange={() => togglePageCapability(capability.key)} className="h-4 w-4 accent-brass-500"/></label>)}
                  </div>

                  <div className="border-t border-ink-700 pt-5 space-y-4">
                    <div><p className="text-sm font-semibold">Visibility & navigation</p><p className="text-xs text-parchment-300/55 mt-1">Control where this Page appears. Pinning a Page to the Dashboard also promotes it to primary navigation.</p></div>
                    <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Primary navigation</span><span className="block text-[11px] text-parchment-300/50">Show alongside Dashboard, Pages and Calendar. Dashboard pinning enables this automatically.</span></span><input type="checkbox" checked={pageConfig.showInNavigation === true} disabled={pageConfig.showOnDashboard === true} onChange={(e) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageConfig((current) => ({ ...current, showInNavigation: e.target.checked, navigationPromotedByDashboard: false })); }} className="h-4 w-4 accent-brass-500"/></label>
                    <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Pin to Dashboard</span><span className="block text-[11px] text-parchment-300/50">Pinning adds this Page to Dashboard and primary navigation. Unpinning removes the automatic navigation promotion.</span></span><input type="checkbox" checked={pageConfig.showOnDashboard === true} onChange={(e) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageConfig((current) => {
                      const enabled = e.target.checked;
                      const wasVisible = current.showInNavigation === true;
                      return { ...current, showOnDashboard: enabled, showInNavigation: enabled ? true : (current.navigationPromotedByDashboard ? false : wasVisible), navigationPromotedByDashboard: enabled ? !wasVisible : false };
                    }); }} className="h-4 w-4 accent-brass-500"/></label>
                    <label className="text-xs text-parchment-300 block">Sidebar order<input type="number" min="0" value={pageConfig.navigationOrder} onChange={(e) => { if (pagesLoadedRef.current) pageDraftDirtyRef.current = true; setPageConfig((current) => ({ ...current, navigationOrder: Math.max(0, Number(e.target.value) || 0) })); }} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/></label>
                  </div>

                  <div className="flex items-center gap-3">
                    <button type="button" onClick={savePage} disabled={pageSaving || Boolean(readErrors.pages)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm disabled:opacity-40"><Save size={15}/>{pageSaving ? "Saving…" : pageSaved ? "Saved ✓" : "Save Page"}</button>
                    <button type="button" onClick={() => archivePage(user.uid, selectedPage.id, true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-ink-600 text-sm text-clay-400"><Archive size={15}/> Archive</button>
                  </div>
                  {pageError && <p className="text-sm text-red-400">{pageError}</p>}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card p-6 space-y-4">
          <div><h3 className="font-semibold text-lg">Dashboard</h3><p className="text-xs text-parchment-300/70 mt-1">Dashboard is fixed, but its contents are completely configurable.</p></div>
          {dashboardConfigLoaded ? <><div className="flex flex-wrap gap-2 items-end">
            <label className="text-xs text-parchment-300 flex-1 min-w-[220px]">Layout<select aria-label="Dashboard layout" value={activeDashboardId} onChange={(event) => { const nextId = event.target.value; const next = dashboardLayouts.find((layout) => layout.id === nextId); if (next) { dashboardDirtyRef.current = true; setActiveDashboardId(nextId); setDashboard(next); } }} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">{dashboardLayouts.map((layout) => <option key={layout.id} value={layout.id}>{layout.name}</option>)}</select></label>
            <button type="button" onClick={createDashboardLayout} className="px-3 py-2 rounded-lg bg-ink-700 border border-ink-600 text-xs">New layout</button>
            <button type="button" onClick={() => { const id = `dashboard-${Date.now()}`; const copy = normalizeDashboard({ ...dashboard, id, name: `${dashboard.name} Copy` }); dashboardDirtyRef.current = true; setDashboardLayouts((current) => [...current, copy]); setActiveDashboardId(id); setDashboard(copy); }} className="px-3 py-2 rounded-lg bg-ink-700 border border-ink-600 text-xs">Duplicate layout</button>
            <button type="button" onClick={deleteDashboardLayout} disabled={dashboardLayouts.length <= 1} className="px-3 py-2 rounded-lg border border-clay-500/30 text-clay-300 text-xs disabled:opacity-40">Delete layout</button>
          </div>
          <DashboardBuilder dashboard={dashboard} onChange={(next) => { dashboardDirtyRef.current = true; setDashboard(next); }} nodes={nodes} pages={pages} trackers={pages.flatMap((page) => (page.config?.trackers || []).map((tracker) => ({ ...tracker, pageId: page.id, pageName: page.name })))} /></> : <p role="status" className="text-xs text-parchment-300/50">Loading dashboard configuration…</p>}
        </section>

        <section className="card p-6 space-y-5">
          <div><h3 className="font-semibold text-lg">Create your own capability</h3><p className="text-xs text-parchment-300/70 mt-1">Build reusable behavior without hard-coding a product category.</p></div>
          <input value={capabilityName} onChange={(event) => setCapabilityName(event.target.value)} aria-label="Capability name" placeholder="Capability name" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />
          <textarea value={capabilityDescription} onChange={(event) => setCapabilityDescription(event.target.value)} aria-label="Capability description" placeholder="What should this capability do?" rows={2} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />
          <NodeFieldBuilder fields={capabilityFields} onChange={setCapabilityFields} />
          <button type="button" onClick={createCapability} disabled={capabilitySaving || Boolean(readErrors.capabilities) || !capabilityName.trim()} className="bg-brass-500 text-ink-950 font-semibold rounded-lg px-4 py-2 text-sm">{capabilitySaved ? "Created ✓" : capabilitySaving ? "Creating…" : "Create capability"}</button>
          {capabilityError && <p className="text-sm text-red-400">{capabilityError}</p>}
        </section>

        <button type="submit" disabled={!dashboardConfigLoaded || !profileLoaded || Boolean(readErrors.profile || readErrors.config)} className="bg-brass-500 hover:bg-brass-400 text-ink-950 font-semibold rounded-lg px-4 py-2 text-sm disabled:opacity-40">{saved ? "Saved ✓" : "Save personal settings"}</button>
        {saveError && <p className="text-sm text-red-400">{saveError}</p>}
      </form>
    </div>
  );
}
