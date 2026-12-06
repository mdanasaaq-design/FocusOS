import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight, Database, FolderTree, Palette, Settings2 } from "lucide-react";
import { useAuth } from "../lib/auth";
import { subscribeAllNodes, updateNode, reparentNode } from "../data/nodes";
import { getNodeFieldValues, setNodeFieldValues } from "../data/nodeValues";
import { childrenOf, descendantsOf } from "../domain/nodeTree";
import { calculateLeafProgress } from "../domain/progress";
import { todayKey as getTodayKey } from "../lib/dates";
import { getMissingRequiredFields } from "../data/nodeValidation";
import { CAPABILITIES, normalizeCapabilityKeys } from "../modules/capabilities";
import { subscribeUserCapabilities, userCapabilityKey } from "../data/userCapabilities";
import NodeCapabilityDataEditor from "../components/NodeCapabilityDataEditor";
import NodeFieldBuilder from "../components/NodeFieldBuilder";
import { subscribeNodeActivity } from "../data/nodeActivity";

function todayKey() { return getTodayKey(new Date()); }

function FieldInput({ field, value, onChange }) {
  const common = "w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500";
  if (field.type === "checkbox") return <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-brass-500" /> {field.name}</label>;
  if (field.type === "select") return <select value={value ?? ""} onChange={(event) => onChange(event.target.value)} className={common}><option value="">Select an option</option>{(field.options || []).map((option) => <option key={option} value={option}>{option}</option>)}</select>;
  if (field.type === "tags") return <input value={Array.isArray(value) ? value.join(", ") : value ?? ""} onChange={(event) => onChange(event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))} placeholder="tag1, tag2, tag3" className={common} />;
  if (field.type === "file") return <p className="text-xs text-parchment-300/60 border border-dashed border-ink-600 rounded-lg px-3 py-3">File storage will be connected in a later step.</p>;
  const inputType = field.type === "number" || field.type === "percentage" ? "number" : ["date", "time", "url"].includes(field.type) ? field.type : "text";
  return <input type={inputType} value={value ?? ""} onChange={(event) => onChange(event.target.value)} className={common} />;
}

function CapabilityBadge({ label }) {
  return <span className="inline-flex items-center rounded-full border border-ink-600 bg-ink-800 px-2.5 py-1 text-[11px] text-parchment-300">{label}</span>;
}

export default function NodeDetail() {
  const { nodeId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nodes, setNodes] = useState([]);
  const [nodesLoading, setNodesLoading] = useState(true);
  const [nodesLoadError, setNodesLoadError] = useState("");
  const [capabilitiesLoadError, setCapabilitiesLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [activityError, setActivityError] = useState("");
  const [customCapabilities, setCustomCapabilities] = useState([]);
  const [dateKey, setDateKey] = useState(todayKey);
  const [values, setValues] = useState({});
  const [loadingValues, setLoadingValues] = useState(true);
  const [valuesLoadError, setValuesLoadError] = useState("");
  const [valuesRetryKey, setValuesRetryKey] = useState(0);
  const [savingValues, setSavingValues] = useState(false);
  const [message, setMessage] = useState("");
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [identity, setIdentity] = useState({ name: "", description: "", icon: "◆", color: "#428475" });
  const [capabilityDraft, setCapabilityDraft] = useState([]);
  const [capabilityConfigDraft, setCapabilityConfigDraft] = useState({});
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [editingSchema, setEditingSchema] = useState(false);
  const [schemaMessage, setSchemaMessage] = useState("");
  const [schemaDraft, setSchemaDraft] = useState({ fields: [], tracking: { type: "derived", target: null, unit: null, period: "daily" } });
  const [activity, setActivity] = useState([]);
  const [parentDraft, setParentDraft] = useState("");
  const [movingNode, setMovingNode] = useState(false);
  const [moveMessage, setMoveMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    return subscribeAllNodes(user.uid, (items) => { setNodes(items); setNodesLoading(false); setNodesLoadError(""); }, { onError: (error) => { setNodesLoading(false); setNodesLoadError(error.message || "Unable to load Nodes. Check your connection and try again."); } });
  }, [user, reloadKey]);

  useEffect(() => {
    if (!user) return;
    return subscribeUserCapabilities(user.uid, (items) => { setCustomCapabilities(items); setCapabilitiesLoadError(""); }, { onError: (error) => setCapabilitiesLoadError(error.message || "Unable to load capability definitions.") });
  }, [user, reloadKey]);

  useEffect(() => {
    if (!user || !nodeId) return;
    return subscribeNodeActivity(user.uid, nodeId, (items) => { setActivity(items); setActivityError(""); }, 30, (error) => setActivityError(error.message || "Unable to load Node activity history."));
  }, [user, nodeId, reloadKey]);

  const loadError = nodesLoadError || capabilitiesLoadError;
  const node = useMemo(() => nodes.find((item) => item.id === nodeId) || null, [nodes, nodeId]);
  const children = useMemo(() => node ? childrenOf(nodes, node.id) : [], [nodes, node]);
  const parent = useMemo(() => node?.parentId ? nodes.find((item) => item.id === node.parentId) : null, [nodes, node]);
  const availableParents = useMemo(() => {
    if (!node) return [];
    const descendantIds = new Set(descendantsOf(nodes, node.id).map((item) => item.id));
    return nodes.filter((item) => item.id !== node.id
      && !descendantIds.has(item.id)
      && item.moduleKey === node.moduleKey
      && !item.archived
      && !item.trashedAt);
  }, [nodes, node]);

  useEffect(() => {
    if (!node) return;
    setIdentity({ name: node.name || "", description: node.description || "", icon: node.icon || "◆", color: node.color || "#428475" });
    setCapabilityDraft(normalizeCapabilityKeys(node.capabilities));
    setCapabilityConfigDraft(node.capabilityConfig && typeof node.capabilityConfig === "object" ? node.capabilityConfig : {});
    setParentDraft(node.parentId || "");
    setSchemaDraft({ fields: Array.isArray(node.fields) ? node.fields : [], tracking: { type: "derived", target: null, unit: null, period: "daily", ...(node.tracking || {}) }, presentation: { showInNavigation: false, showOnDashboard: false, navigationOrder: 0, dashboardOrder: 0, collapsedByDefault: false, ...(node.presentation || {}) } });
  }, [node]);

  useEffect(() => {
    if (!user || !nodeId) return;
    let active = true;
    setLoadingValues(true);
    setValuesLoadError("");
    setMessage("");
    setValues({});
    const failNextRead = import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true"
      && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_VALUE_READ__ === true;
    if (failNextRead) window.__FOCUSOS_E2E_FAIL_NEXT_NODE_VALUE_READ__ = false;
    const read = failNextRead
      ? Promise.reject(new Error("Simulated Node data read failure."))
      : getNodeFieldValues(user.uid, nodeId, dateKey);
    read
      .then((nextValues) => { if (active) setValues(nextValues); })
      .catch((error) => { if (active) setValuesLoadError(error.message || "Unable to load saved data."); })
      .finally(() => { if (active) setLoadingValues(false); });
    return () => { active = false; };
  }, [user, nodeId, dateKey, valuesRetryKey]);

  const capabilityLabels = useMemo(() => {
    const customMap = new Map(customCapabilities.map((capability) => [userCapabilityKey(capability.id), capability.name]));
    return normalizeCapabilityKeys(node?.capabilities).map((key) => {
      const builtIn = CAPABILITIES.find((capability) => capability.key === key);
      return { key, label: builtIn?.label || customMap.get(key) || key.replace(/^custom:/, "Custom ") };
    });
  }, [node, customCapabilities]);

  function retryNodeData() {
    setNodesLoadError("");
    setCapabilitiesLoadError("");
    setNodesLoading(true);
    setReloadKey((key) => key + 1);
  }

  function retryNodeValues() {
    setValuesLoadError("");
    setLoadingValues(true);
    setValuesRetryKey((key) => key + 1);
  }

  function retryNodeActivity() {
    setActivityError("");
    setReloadKey((key) => key + 1);
  }

  async function saveValues() {
    const missing = getMissingRequiredFields(node.fields, values);
    if (missing.length) { setMessage(`Complete required fields: ${missing.map((field) => field.name).join(", ")}.`); return; }
    setSavingValues(true); setMessage("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_FIELD_SAVE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_FIELD_SAVE__ = false;
        throw new Error("Simulated Node field save failure.");
      }
      await setNodeFieldValues(user.uid, node.id, values, dateKey);
      setMessage("Node data saved ✓");
    } catch (error) { setMessage(error.message || "Unable to save node data."); }
    finally { setSavingValues(false); }
  }

  async function saveSchema() {
    setSavingIdentity(true); setSchemaMessage("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_SCHEMA_SAVE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_SCHEMA_SAVE__ = false;
        throw new Error("PERMISSION_DENIED: simulated Node schema save failure.");
      }
      await updateNode(user.uid, node.id, { fields: schemaDraft.fields, tracking: schemaDraft.tracking, presentation: schemaDraft.presentation });
      setSchemaMessage("Node schema saved ✓");
    }
    catch (error) { setSchemaMessage(error.message || "Unable to save Node schema."); }
    finally { setSavingIdentity(false); }
  }

  async function moveNode() {
    if (!user || !node || movingNode || parentDraft === (node.parentId || "")) return;
    setMovingNode(true);
    setMoveMessage("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_REPARENT__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_REPARENT__ = false;
        throw new Error("PERMISSION_DENIED: simulated Node reparent failure.");
      }
      await reparentNode(user.uid, node.id, parentDraft || null);
      setMoveMessage("Node moved successfully.");
    } catch (error) {
      setMoveMessage(error.message || "Unable to move this Node. Your hierarchy has not been changed.");
    } finally {
      setMovingNode(false);
    }
  }

  async function saveIdentity() {
    if (!identity.name.trim()) return;
    setSavingIdentity(true); setMessage("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_IDENTITY_SAVE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_IDENTITY_SAVE__ = false;
        throw new Error("PERMISSION_DENIED: simulated Node identity save failure.");
      }
      await updateNode(user.uid, node.id, { ...identity, capabilities: capabilityDraft, capabilityConfig: capabilityConfigDraft });
      setEditingIdentity(false); setMessage("Node identity saved ✓");
    } catch (error) { setMessage(error.message || "Unable to save node identity."); }
    finally { setSavingIdentity(false); }
  }

  if (!node) {
    return <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-5xl"><Link to="/pages" className="inline-flex items-center gap-2 text-sm text-brass-400 hover:text-brass-300"><ArrowLeft size={15} /> Back to Pages</Link>{loadError && <div role="alert" className="mt-4 rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300 flex flex-wrap items-center justify-between gap-3"><span>{loadError}</span><button type="button" onClick={retryNodeData} className="rounded border border-clay-500/40 px-3 py-1.5 text-xs font-semibold">Retry loading Node data</button></div>}<section className="card p-8 mt-5 text-center">{nodesLoading ? <p role="status" className="text-sm text-parchment-300/60">Loading Node…</p> : <><FolderTree size={30} className="mx-auto text-parchment-300/40 mb-3" /><h2 className="font-semibold">Node not found</h2><p className="text-sm text-parchment-300/60 mt-1">It may have been archived or removed.</p></>}</section></div>;
  }

  const trackingType = node.tracking?.type || "derived";
  const progressPercent = trackingType === "derived" ? null : (() => { try { return calculateLeafProgress(node.tracking, values.__progress); } catch { return 0; } })();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto space-y-5">
      {loadError && <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300 flex flex-wrap items-center justify-between gap-3"><span>{loadError}</span><button type="button" onClick={retryNodeData} className="rounded border border-clay-500/40 px-3 py-1.5 text-xs font-semibold">Retry loading Node data</button></div>}
      <div className="flex items-center gap-2 text-xs text-parchment-300/60"><Link to="/pages" className="hover:text-parchment-100">Pages</Link>{parent && <><ChevronRight size={12} /><span>{parent.name}</span></>}<ChevronRight size={12} /><span className="text-parchment-100">{node.name}</span></div>

      <header className="card p-6 border border-ink-700">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="h-14 w-14 rounded-2xl bg-ink-800 border border-ink-600 flex items-center justify-center text-2xl" style={{ color: node.color || "#428475" }}>{node.icon || "◆"}</div>
            <div className="min-w-0"><p className="text-xs text-brass-500 uppercase tracking-wider">Node</p><h1 className="text-2xl font-display font-semibold truncate">{node.name}</h1>{node.description && <p className="text-sm text-parchment-300/65 mt-1 max-w-2xl">{node.description}</p>}<div className="flex flex-wrap gap-2 mt-3">{capabilityLabels.map((capability) => <CapabilityBadge key={capability.key} label={capability.label} />)}{capabilityLabels.length === 0 && <span className="text-xs text-parchment-300/50">No capabilities attached yet.</span>}</div></div>
          </div>
          <div className="flex items-center gap-2"><button type="button" onClick={() => setEditingIdentity((current) => !current)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-600 hover:bg-ink-800 text-sm"><Palette size={14} /> Identity</button><button type="button" onClick={() => setEditingSchema((current) => !current)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-600 hover:bg-ink-800 text-sm">Configure schema</button><button type="button" onClick={() => navigate(node.pageId ? `/pages?edit=${node.pageId}` : "/pages")} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-600 hover:bg-ink-800 text-sm"><Settings2 size={14} /> Configure source Page</button></div>
        </div>

        {editingSchema && <div className="mt-5 pt-5 border-t border-ink-700 space-y-4">
          <div><h2 className="font-semibold">Node schema</h2><p className="text-xs text-parchment-300/60 mt-1">Define the fields and progress rule this Node uses. Existing dated values and activity remain attached to this Node.</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs text-parchment-300">Progress tracking<select aria-label="Progress tracking" value={schemaDraft.tracking.type} onChange={(event) => setSchemaDraft((current) => ({ ...current, tracking: { ...current.tracking, type: event.target.value } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">{["checkbox", "count", "duration", "target", "percentage", "manual", "derived"].map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></label>
            {["count", "duration", "target"].includes(schemaDraft.tracking.type) && <label className="text-xs text-parchment-300">Progress target<input aria-label="Progress target" type="number" min="1" value={schemaDraft.tracking.target ?? ""} onChange={(event) => setSchemaDraft((current) => ({ ...current, tracking: { ...current.tracking, target: event.target.value === "" ? null : Number(event.target.value) } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>}
            {["count", "duration", "target"].includes(schemaDraft.tracking.type) && <label className="text-xs text-parchment-300">Progress unit<input aria-label="Progress unit" value={schemaDraft.tracking.unit || ""} onChange={(event) => setSchemaDraft((current) => ({ ...current, tracking: { ...current.tracking, unit: event.target.value } }))} placeholder="e.g. pages, minutes" className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>}
          </div>
          <div><h3 className="text-sm font-semibold mb-2">Custom data fields</h3><NodeFieldBuilder fields={schemaDraft.fields} onChange={(fields) => setSchemaDraft((current) => ({ ...current, fields }))} /></div>
          <div className="border-t border-ink-700 pt-4 space-y-3">
            <h3 className="text-sm font-semibold">Node presentation</h3>
            <p className="text-xs text-parchment-300/60">These settings control Node visibility only; they do not change the Page hierarchy or Page navigation.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-xs text-parchment-300"><input type="checkbox" checked={schemaDraft.presentation.showInNavigation} onChange={(event) => setSchemaDraft((current) => ({ ...current, presentation: { ...current.presentation, showInNavigation: event.target.checked } }))} /> Show in navigation</label>
              <label className="flex items-center gap-2 text-xs text-parchment-300"><input type="checkbox" checked={schemaDraft.presentation.showOnDashboard} onChange={(event) => setSchemaDraft((current) => ({ ...current, presentation: { ...current.presentation, showOnDashboard: event.target.checked } }))} /> Show on Dashboard</label>
              <label className="flex items-center gap-2 text-xs text-parchment-300"><input type="checkbox" checked={schemaDraft.presentation.collapsedByDefault} onChange={(event) => setSchemaDraft((current) => ({ ...current, presentation: { ...current.presentation, collapsedByDefault: event.target.checked } }))} /> Collapse children by default</label>
              <label className="text-xs text-parchment-300">Navigation order<input aria-label="Node navigation order" type="number" min="0" value={schemaDraft.presentation.navigationOrder} onChange={(event) => setSchemaDraft((current) => ({ ...current, presentation: { ...current.presentation, navigationOrder: Math.max(0, Number(event.target.value) || 0) } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>
              <label className="text-xs text-parchment-300">Dashboard order<input aria-label="Node Dashboard order" type="number" min="0" value={schemaDraft.presentation.dashboardOrder} onChange={(event) => setSchemaDraft((current) => ({ ...current, presentation: { ...current.presentation, dashboardOrder: Math.max(0, Number(event.target.value) || 0) } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3"><p role="status" className={schemaMessage.includes("✓") ? "text-sm text-emerald-400" : "text-sm text-clay-400"}>{schemaMessage}</p><button type="button" onClick={saveSchema} disabled={savingIdentity} className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 disabled:opacity-50 text-ink-950 font-semibold text-sm">{savingIdentity ? "Saving…" : "Save Node schema"}</button></div>
        </div>}
        {editingIdentity && <div className="mt-5 pt-5 border-t border-ink-700 grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="text-xs text-parchment-300">Name<input value={identity.name} onChange={(event) => setIdentity((current) => ({ ...current, name: event.target.value }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500" /></label>
          <label className="text-xs text-parchment-300">Description<textarea value={identity.description} onChange={(event) => setIdentity((current) => ({ ...current, description: event.target.value }))} rows={2} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500 resize-y" /></label>
          <label className="text-xs text-parchment-300">Icon<input value={identity.icon} onChange={(event) => setIdentity((current) => ({ ...current, icon: event.target.value.slice(0, 4) }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm text-center outline-none focus:border-brass-500" /></label>
          <label className="text-xs text-parchment-300">Color<div className="mt-1 flex items-center gap-2"><input type="color" value={identity.color} onChange={(event) => setIdentity((current) => ({ ...current, color: event.target.value }))} className="h-10 w-14 bg-transparent border-0" /><input value={identity.color} onChange={(event) => setIdentity((current) => ({ ...current, color: event.target.value }))} className="flex-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500" /></div></label>
          <div className="md:col-span-2 border-t border-ink-700 pt-4">
            <p className="text-xs text-parchment-300 mb-2">Capabilities</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CAPABILITIES.map((capability) => (
                <label key={capability.key} className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-800/40 px-3 py-2 text-xs">
                  <input
                    type="checkbox"
                    checked={capabilityDraft.includes(capability.key)}
                    onChange={(event) => setCapabilityDraft((current) => event.target.checked ? [...new Set([...current, capability.key])] : current.filter((key) => key !== capability.key))}
                    className="h-4 w-4 accent-brass-500"
                  />
                  <span>{capability.label}</span>
                </label>
              ))}
              {customCapabilities.map((capability) => {
                const key = userCapabilityKey(capability.id);
                return (
                  <label key={key} className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-800/40 px-3 py-2 text-xs">
                    <input
                      type="checkbox"
                      checked={capabilityDraft.includes(key)}
                      onChange={(event) => setCapabilityDraft((current) => event.target.checked ? [...new Set([...current, key])] : current.filter((item) => item !== key))}
                      className="h-4 w-4 accent-brass-500"
                    />
                    <span>{capability.name}</span>
                  </label>
                );
              })}
            </div>
            {CAPABILITIES.filter((capability) => capabilityDraft.includes(capability.key) && capability.configFields?.length).map((capability) => <div key={capability.key} data-testid={`node-capability-config-${capability.key}`} className="mt-4 border-t border-ink-700 pt-4 space-y-3">
              <p className="text-xs font-semibold">{capability.label} configuration</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {capability.configFields.map((field) => <label key={field.id} className="text-xs text-parchment-300">{field.name}
                  {field.type === "select" ? <select aria-label={field.name} value={capabilityConfigDraft[capability.key]?.[field.id] ?? ""} onChange={(event) => setCapabilityConfigDraft((current) => ({ ...current, [capability.key]: { ...(current[capability.key] || {}), [field.id]: event.target.value } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">Use default</option>{(field.options || []).map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input aria-label={field.name} type={field.type === "number" ? "number" : "text"} value={capabilityConfigDraft[capability.key]?.[field.id] ?? ""} onChange={(event) => setCapabilityConfigDraft((current) => ({ ...current, [capability.key]: { ...(current[capability.key] || {}), [field.id]: field.type === "number" ? Number(event.target.value) : event.target.value } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />}
                </label>)}
              </div>
            </div>)}
          </div>
          <div className="md:col-span-2 flex justify-end"><button type="button" onClick={saveIdentity} disabled={savingIdentity} className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-ink-950 font-semibold text-sm">{savingIdentity ? "Saving…" : "Save identity"}</button></div>
        </div>}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5"><div><h2 className="font-semibold flex items-center gap-2"><Database size={16} className="text-brass-400" /> Node data</h2><p className="text-xs text-parchment-300/55 mt-1">Persistent values stored by this Node and date.</p></div><input type="date" value={dateKey} onChange={(event) => setDateKey(event.target.value)} aria-label="Value date" className="bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-xs outline-none" /></div>

          {loadingValues ? <p className="text-sm text-parchment-300/60">Loading saved data…</p> : valuesLoadError ? <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-3 py-2 text-xs text-clay-300 flex flex-wrap items-center justify-between gap-2"><span>{valuesLoadError}</span><button type="button" onClick={retryNodeValues} className="rounded border border-clay-500/40 px-2 py-1 font-semibold">Retry Node data</button></div> : (node.fields || []).length === 0 && trackingType === "derived" ? <div className="rounded-xl border border-dashed border-ink-600 p-6 text-center"><p className="text-sm">This Node has no custom fields yet.</p><p className="text-xs text-parchment-300/55 mt-1">Configure its schema to define fields or choose a leaf progress-tracking type.</p><p className="text-xs text-parchment-300/55 mt-2">Derived progress is the average of its active child Nodes.</p></div> : (
            <div className="space-y-4">
              {trackingType !== "derived" && <div className="rounded-lg border border-ink-700 bg-ink-800/40 p-3 space-y-2">
                <div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold text-parchment-200">Progress</p><p role="status" aria-label="Node progress percent" className="text-xs text-brass-400 tabular-nums">{Math.round(progressPercent || 0)}% complete</p></div>
                {trackingType === "checkbox"
                  ? <label className="flex items-center gap-2 text-xs text-parchment-300"><input aria-label="Node progress value" type="checkbox" checked={values.__progress === true} onChange={(event) => setValues((current) => ({ ...current, __progress: event.target.checked }))} /> Mark complete</label>
                  : <label className="block text-xs text-parchment-300">Progress value<input aria-label="Node progress value" type="number" min="0" max={["percentage", "manual"].includes(trackingType) ? 100 : undefined} step="any" value={values.__progress ?? ""} onChange={(event) => setValues((current) => ({ ...current, __progress: event.target.value === "" ? null : Number(event.target.value) }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />{node.tracking?.unit && <span className="block text-[11px] text-parchment-300/45 mt-1">Unit: {node.tracking.unit}</span>}</label>}
              </div>}
              {(node.fields || []).map((field) => <label key={field.id} className="block text-xs text-parchment-300">{field.name}{field.required ? " *" : ""}<FieldInput field={field} value={values[field.id]} onChange={(value) => setValues((current) => ({ ...current, [field.id]: value }))} />{field.unit && <span className="block text-[11px] text-parchment-300/45 mt-1">Unit: {field.unit}</span>}</label>)}
              <div className="flex items-center justify-between gap-3 pt-2"><p className={message.includes("✓") ? "text-sm text-emerald-400" : "text-sm text-clay-400"}>{message}</p><button type="button" onClick={saveValues} disabled={savingValues} className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-400 text-ink-950 font-semibold text-sm">{savingValues ? "Saving…" : "Save node data"}</button></div>
            </div>
          )}
          <NodeCapabilityDataEditor node={node} user={user} dateKey={dateKey} />
        </section>

        <aside className="space-y-5">
          <section className="card p-5"><h2 className="font-semibold">Child Nodes</h2><p className="text-xs text-parchment-300/55 mt-1">{children.length} child node{children.length === 1 ? "" : "s"}</p><div className="mt-4 space-y-1.5">{children.length === 0 ? <p className="text-xs text-parchment-300/50">No child Nodes yet.</p> : children.map((child) => <Link key={child.id} to={`/pages/node/${child.id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 bg-ink-800/50 hover:bg-ink-800"><span style={{ color: child.color || "#428475" }}>{child.icon || "◆"}</span><span className="text-sm truncate">{child.name}</span><ChevronRight size={13} className="ml-auto text-parchment-300/40" /></Link>)}</div></section>
<section className="card p-5"><h2 className="font-semibold">Activity history</h2><p className="text-xs text-parchment-300/55 mt-1">Recent changes to this Node are preserved here.</p>{activityError && <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-clay-300"><span>{activityError}</span><button type="button" onClick={retryNodeActivity} className="rounded border border-clay-500/40 px-2 py-1 font-semibold">Retry history</button></div>}<div className="mt-4 space-y-3">{activity.length === 0 && !activityError ? <p className="text-xs text-parchment-300/50">No activity recorded yet.</p> : activity.map((item) => { const stamp = item.createdAt?.toDate ? item.createdAt.toDate() : item.createdAt ? new Date(item.createdAt) : null; return <div key={item.id} className="border-l-2 border-ink-600 pl-3"><p className="text-sm">{item.message}</p><p className="text-[11px] text-parchment-300/45 mt-0.5">{stamp ? stamp.toLocaleString() : "Just now"}</p></div>; })}</div></section>
                    <section className="card p-5"><h2 className="font-semibold">Node structure</h2><div className="mt-3 space-y-2 text-xs text-parchment-300/70"><p><span className="text-parchment-200">Parent Node:</span> {parent?.name || "Root"}</p><p><span className="text-parchment-200">Child Nodes:</span> {children.length}</p><p><span className="text-parchment-200">Data fields:</span> {(node.fields || []).length}</p><p><span className="text-parchment-200">Capabilities:</span> {(node.capabilities || []).length}</p><p><span className="text-parchment-200">Status:</span> {node.archived ? "Archived" : "Active"}</p></div>
                      <div className="mt-4 border-t border-ink-700 pt-4 space-y-2">
                        <label className="block text-xs text-parchment-300" htmlFor="node-parent-select">Move Node to parent
                          <select id="node-parent-select" aria-label="Move Node to parent" value={parentDraft} onChange={(event) => { setParentDraft(event.target.value); setMoveMessage(""); }} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">
                            <option value="">Root level</option>
                            {availableParents.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
                          </select>
                        </label>
                        {moveMessage && <p role="status" className="text-xs text-clay-300">{moveMessage}</p>}
                        <button type="button" onClick={moveNode} disabled={movingNode || parentDraft === (node.parentId || "")} className="w-full px-3 py-2 rounded-lg border border-ink-600 text-xs font-semibold hover:bg-ink-800 disabled:opacity-40">{movingNode ? "Moving…" : "Move Node"}</button>
                      </div>
                    </section>
        </aside>
      </div>

      <div><Link to="/pages" className="inline-flex items-center gap-2 text-sm text-brass-400 hover:text-brass-300"><ArrowLeft size={15} /> Back to Pages</Link></div>
    </div>
  );
}
