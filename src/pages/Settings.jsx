import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "../lib/auth";
import { subscribeProfile, setProfile, subscribeConfig, setConfig } from "../lib/data";
import { subscribeUserCapabilities, addUserCapability } from "../data/userCapabilities";
import { subscribePages } from "../data/pages";
import { subscribeNodes } from "../data/nodes";
import { CAPABILITIES, USER_CAPABILITY_PREFIX } from "../modules/capabilities";
import { getDefaultDashboard, normalizeDashboard, normalizeDashboardLayouts } from "../modules/dashboard";
import NodeFieldBuilder from "../components/NodeFieldBuilder";
import DashboardBuilder from "../components/DashboardBuilder";

export default function Settings() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [adjustment, setAdjustment] = useState(0);
  const [dashboard, setDashboard] = useState(getDefaultDashboard);
  const [dashboardLayouts, setDashboardLayouts] = useState([getDefaultDashboard()]);
  const [activeDashboardId, setActiveDashboardId] = useState("dashboard");
  const [pages, setPages] = useState([]);
  const [nodes, setNodes] = useState([]);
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
    if (!user) return undefined;
    const unsubProfile = subscribeProfile(user.uid, (profile) => {
      if (profile) {
        setName(profile.name || "");
        setAdjustment(profile.hijriAdjustmentDays || 0);
      }
    });
    const unsubConfig = subscribeConfig(user.uid, (config) => {
      const layoutState = normalizeDashboardLayouts(config || {});
      setDashboardLayouts(layoutState.layouts);
      setActiveDashboardId(layoutState.activeDashboardId);
      setDashboard(layoutState.layouts.find((layout) => layout.id === layoutState.activeDashboardId) || layoutState.layouts[0]);
    });
    const unsubPages = subscribePages(user.uid, setPages);
    const unsubCapabilities = subscribeUserCapabilities(user.uid, setUserCapabilities);
    const unsubNodes = subscribeNodes(user.uid, "core", setNodes);
    return () => { unsubProfile(); unsubConfig(); unsubPages(); unsubCapabilities(); unsubNodes(); };
  }, [user]);

  async function handleSave(event) {
    event.preventDefault();
    setSaved(false);
    setSaveError("");
    try {
      await setProfile(user.uid, { name: name.trim(), hijriAdjustmentDays: Number(adjustment) });
      const normalizedDashboard = normalizeDashboard(dashboard);
      const nextLayouts = dashboardLayouts.map((layout) => layout.id === normalizedDashboard.id ? normalizedDashboard : layout);
      await setConfig(user.uid, {
        dashboard: normalizedDashboard,
        dashboardLayouts: nextLayouts,
        activeDashboardId,
      });
      setSaved(true);
    } catch (error) {
      setSaveError(error.message || "Unable to save settings.");
    }
  }

  async function createCapability() {
    setCapabilitySaving(true);
    setCapabilityError("");
    try {
      await addUserCapability(user.uid, { name: capabilityName, description: capabilityDescription, fields: capabilityFields });
      setCapabilityName("");
      setCapabilityDescription("");
      setCapabilityFields([]);
      setCapabilitySaved(true);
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

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <header>
        <h1 className="text-2xl font-display font-semibold">Dashboard & personal settings</h1>
        <p className="text-sm text-parchment-300/70 mt-1">Manage your profile, Dashboard layouts and reusable capabilities.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="card p-6 space-y-5">
          <div>
            <h2 className="font-semibold text-lg">Profile</h2>
            <p className="text-xs text-parchment-300/70 mt-1">These details belong to your account.</p>
          </div>
          <label className="focusos-field">
            <span className="focusos-field-label">Display name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your display name" className="focusos-input" />
          </label>
          <label className="focusos-field">
            <span className="focusos-field-label">Hijri date adjustment</span>
            <select value={adjustment} onChange={(event) => setAdjustment(Number(event.target.value))} className="focusos-input">
              <option value={-2}>-2 days</option><option value={-1}>-1 day</option><option value={0}>No adjustment</option><option value={1}>+1 day</option><option value={2}>+2 days</option>
            </select>
          </label>
        </section>

        <section className="card p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-lg">Dashboard</h2>
            <p className="text-xs text-parchment-300/70 mt-1">Dashboard is a fixed system area; its layout and widgets are configurable here.</p>
          </div>
          <div className="flex flex-wrap gap-2 items-end">
            <label className="focusos-field flex-1 min-w-[220px]">
              <span className="focusos-field-label">Layout</span>
              <select value={activeDashboardId} onChange={(event) => {
                const nextId = event.target.value;
                const next = dashboardLayouts.find((layout) => layout.id === nextId);
                if (next) { setActiveDashboardId(nextId); setDashboard(next); }
              }} className="focusos-input">
                {dashboardLayouts.map((layout) => <option key={layout.id} value={layout.id}>{layout.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => {
              const id = `dashboard-${Date.now()}`;
              const copy = normalizeDashboard({ ...dashboard, id, name: `${dashboard.name} Copy` });
              setDashboardLayouts((current) => [...current, copy]);
              setActiveDashboardId(id);
              setDashboard(copy);
            }} className="focusos-button focusos-button-secondary">Duplicate layout</button>
          </div>
          <DashboardBuilder dashboard={dashboard} onChange={setDashboard} nodes={nodes} pages={pages} trackers={pages.flatMap((page) => (page.config?.trackers || []).map((tracker) => ({ ...tracker, pageId: page.id, pageName: page.name })))} />
        </section>

        <section className="card p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-lg">Create a reusable capability</h2>
            <p className="text-xs text-parchment-300/70 mt-1">Define behavior that can be attached where it is needed.</p>
          </div>
          <label className="focusos-field">
            <span className="focusos-field-label">Capability name</span>
            <input value={capabilityName} onChange={(event) => setCapabilityName(event.target.value)} placeholder="Capability name" className="focusos-input" />
          </label>
          <label className="focusos-field">
            <span className="focusos-field-label">Description</span>
            <textarea value={capabilityDescription} onChange={(event) => setCapabilityDescription(event.target.value)} placeholder="What should this capability do?" rows={2} className="focusos-input focusos-textarea" />
          </label>
          <NodeFieldBuilder fields={capabilityFields} onChange={setCapabilityFields} />
          <button type="button" onClick={createCapability} disabled={capabilitySaving || !capabilityName.trim()} className="focusos-button focusos-button-primary">
            <Plus size={15}/>{capabilitySaved ? "Created" : capabilitySaving ? "Creating…" : "Create capability"}
          </button>
          {capabilityError && <p role="alert" className="text-sm text-clay-400">{capabilityError}</p>}
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="focusos-button focusos-button-primary">{saved ? "Saved" : "Save profile and Dashboard settings"}</button>
          {saveError && <p role="alert" className="text-sm text-clay-400">{saveError}</p>}
        </div>
      </form>
      <section className="sr-only" aria-label="Available capabilities">
        {allCapabilities.map((capability) => <span key={capability.key}>{capability.label}</span>)}
      </section>
    </div>
  );
}
