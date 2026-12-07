import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Plus, Save, Trash2, Copy, ArrowUp, ArrowDown, Home, CheckSquare, Clock3, Star, Heart, Sun, Sparkles, Circle, CircleDot, Diamond, Triangle, Cloud, Zap, Coffee, BookOpen, Briefcase, House, Target, Dumbbell, FileText, CalendarDays, Lightbulb, Wrench, Palette, Music, Wallet, Sprout, Rocket, Brain, BadgeCheck, Folder, ChevronDown, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { addPage, normalizePageConfig, subscribePages, updatePage, reparentPage, archivePage, trashPage, restorePage, permanentlyDeletePage } from "../data/pages";
import { subscribeUserCapabilities } from "../data/userCapabilities";
import { CAPABILITIES, USER_CAPABILITY_PREFIX } from "../modules/capabilities";
import { collectPageSubtreeIds } from "../domain/pageLifecycle.js";
import { TOOL_DEFINITIONS, createToolViewPlacement, getToolViewDefinition } from "../tools/registry.js";
import { subscribeToolSettings } from "../data/toolSettings.js";
import NodeFieldBuilder from "../components/NodeFieldBuilder.jsx";

const PAGE_ICONS = [
  ["home", Home], ["check", CheckSquare], ["clock", Clock3], ["star", Star], ["heart", Heart], ["sun", Sun],
  ["sparkles", Sparkles], ["circle", Circle], ["circle-dot", CircleDot], ["diamond", Diamond], ["triangle", Triangle],
  ["cloud", Cloud], ["zap", Zap], ["coffee", Coffee], ["book", BookOpen], ["briefcase", Briefcase], ["house", House],
  ["target", Target], ["fitness", Dumbbell], ["note", FileText], ["calendar", CalendarDays], ["idea", Lightbulb],
  ["tools", Wrench], ["palette", Palette], ["music", Music], ["wallet", Wallet], ["growth", Sprout], ["rocket", Rocket],
  ["brain", Brain], ["badge", BadgeCheck], ["folder", Folder],
];

const DEFAULT_DRAFT = {
  name: "",
  description: "",
  icon: "home",
  color: "#428475",
  config: normalizePageConfig(),
};

function pageHasChildren(pages, pageId) {
  return pages.some((page) => page.parentId === pageId && !page.archived && !page.trashedAt);
}

export default function Pages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedPageId = searchParams.get("edit") || "";
  const appliedRequestedPageId = useRef("");
  const pendingSelectedPageId = useRef("");
  const [pages, setPages] = useState([]);
  const [pagesLoading, setPagesLoading] = useState(true);
  const [pagesLoadError, setPagesLoadError] = useState("");
  const [archivedPages, setArchivedPages] = useState([]);
  const [userCapabilities, setUserCapabilities] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState("");
  const [draft, setDraft] = useState(DEFAULT_DRAFT);
  const [newPageName, setNewPageName] = useState("");
  const [newPageIcon, setNewPageIcon] = useState("home");
  const [newPageCapabilities, setNewPageCapabilities] = useState([]);
  const [childName, setChildName] = useState("");
  const [childIcon, setChildIcon] = useState("folder");
  const [childCapabilities, setChildCapabilities] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pageQuery, setPageQuery] = useState("");
  const [expanded, setExpanded] = useState({});
  const [toolToAdd, setToolToAdd] = useState("tasks");
  const [newParentId, setNewParentId] = useState("");
  const [globalToolSettings, setGlobalToolSettings] = useState({});
  const [relatedErrors, setRelatedErrors] = useState({ archivedPages: "", capabilities: "", toolSettings: "" });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setPages([]);
    setArchivedPages([]);
    setUserCapabilities([]);
    setGlobalToolSettings({});
    setSelectedPageId("");
    setDraft(DEFAULT_DRAFT);
    setNewPageName("");
    setNewPageCapabilities([]);
    setChildName("");
    setChildCapabilities([]);
    setPageQuery("");
    setExpanded({});
    setMessage("");
    setError("");
    setPagesLoadError("");
    setRelatedErrors({ archivedPages: "", capabilities: "", toolSettings: "" });
    pendingSelectedPageId.current = "";
    appliedRequestedPageId.current = "";
    setPagesLoading(Boolean(user?.uid));
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const handlePagesError = (err) => {
      setPagesLoading(false);
      setPagesLoadError(err.message || "Unable to load Pages. Check your connection and try again.");
    };
    const unsubPages = subscribePages(user.uid, (items) => { setPages(items); setPagesLoading(false); setPagesLoadError(""); }, { onError: handlePagesError });
    const unsubArchivedPages = subscribePages(user.uid, (items) => {
      setArchivedPages(items.filter((page) => page.archived));
      setRelatedErrors((current) => ({ ...current, archivedPages: "" }));
    }, { includeArchived: true, onError: (err) => setRelatedErrors((current) => ({ ...current, archivedPages: err.message || "Unable to load archived Pages." })) });
    const unsubCapabilities = subscribeUserCapabilities(user.uid, (items) => {
      setUserCapabilities(items);
      setRelatedErrors((current) => ({ ...current, capabilities: "" }));
    }, { onError: (err) => setRelatedErrors((current) => ({ ...current, capabilities: err.message || "Unable to load user capabilities." })) });
    const unsubToolSettings = subscribeToolSettings(user.uid, (settings) => {
      setGlobalToolSettings(settings);
      setRelatedErrors((current) => ({ ...current, toolSettings: "" }));
    }, (err) => setRelatedErrors((current) => ({ ...current, toolSettings: err.message || "Unable to load tool settings." })));
    return () => { unsubPages(); unsubArchivedPages(); unsubCapabilities(); unsubToolSettings(); };
  }, [user?.uid, retryKey]);

  function retryPageReads() {
    setPagesLoading(true);
    setPagesLoadError("");
    setRelatedErrors({ archivedPages: "", capabilities: "", toolSettings: "" });
    setRetryKey((key) => key + 1);
  }

  const activeArchivedPages = useMemo(() => {
    const archived = archivedPages.filter((page) => !page.trashedAt);
    const archivedIds = new Set(archived.map((page) => page.id));
    return archived.filter((page) => !page.parentId || !archivedIds.has(page.parentId));
  }, [archivedPages]);
  const trashedPages = useMemo(() => {
    const trashed = archivedPages.filter((page) => Boolean(page.trashedAt));
    const trashedIds = new Set(trashed.map((page) => page.id));
    return trashed.filter((page) => !page.parentId || !trashedIds.has(page.parentId));
  }, [archivedPages]);
  const visiblePageList = useMemo(() => pages.filter((page) => !page.trashedAt).sort((a, b) => (Number(a.config?.navigationOrder) || 0) - (Number(b.config?.navigationOrder) || 0) || a.name.localeCompare(b.name)), [pages]);
  const filteredPageList = useMemo(() => {
    const query = pageQuery.trim().toLowerCase();
    if (!query) return visiblePageList;
    const ids = new Set();
    const byId = new Map(visiblePageList.map((page) => [page.id, page]));
    visiblePageList.forEach((page) => {
      if (!page.name.toLowerCase().includes(query)) return;
      let current = page;
      while (current) {
        ids.add(current.id);
        current = current.parentId ? byId.get(current.parentId) : null;
      }
    });
    return visiblePageList.filter((page) => ids.has(page.id));
  }, [pageQuery, visiblePageList]);

  const selectedPage = useMemo(() => pages.find((page) => page.id === selectedPageId) || null, [pages, selectedPageId]);

  useEffect(() => { setChildCapabilities([]); }, [selectedPageId]);
  const childPages = useMemo(() => visiblePageList.filter((page) => page.parentId === selectedPageId), [visiblePageList, selectedPageId]);
  const selectedPageSubtreeIds = useMemo(
    () => new Set(selectedPage ? collectPageSubtreeIds(visiblePageList, selectedPage.id) : []),
    [visiblePageList, selectedPage]
  );
  const availableParents = useMemo(
    () => visiblePageList.filter((page) => page.id !== selectedPageId && !selectedPageSubtreeIds.has(page.id)),
    [visiblePageList, selectedPageId, selectedPageSubtreeIds]
  );

  const draftSignature = useMemo(() => JSON.stringify({
    name: draft.name.trim(), description: draft.description.trim(), icon: draft.icon, color: draft.color,
    config: normalizePageConfig(draft.config),
  }), [draft]);
  const selectedPageSignature = useMemo(() => selectedPage ? JSON.stringify({
    name: String(selectedPage.name || "").trim(), description: String(selectedPage.description || "").trim(),
    icon: selectedPage.icon || "home", color: selectedPage.color || "#428475", config: normalizePageConfig(selectedPage.config),
  }) : "", [selectedPage]);
  const isDirty = Boolean(selectedPage && draftSignature !== selectedPageSignature);

  useEffect(() => {
    if (!pages.length) { setSelectedPageId(""); return; }
    if (requestedPageId !== appliedRequestedPageId.current) {
      appliedRequestedPageId.current = requestedPageId;
      if (requestedPageId && pages.some((page) => page.id === requestedPageId)) {
        if (selectedPageId !== requestedPageId) setSelectedPageId(requestedPageId);
        return;
      }
    }
    if (pendingSelectedPageId.current) {
      if (!pages.some((page) => page.id === pendingSelectedPageId.current)) return;
      const pendingPageId = pendingSelectedPageId.current;
      pendingSelectedPageId.current = "";
      if (selectedPageId !== pendingPageId) setSelectedPageId(pendingPageId);
      return;
    }
    if (!selectedPageId || !pages.some((page) => page.id === selectedPageId)) setSelectedPageId(pages[0].id);
  }, [pages, selectedPageId, requestedPageId]);

  useEffect(() => {
    if (!selectedPage) return;
    setDraft({
      name: selectedPage.name || "", description: selectedPage.description || "", icon: selectedPage.icon || "home",
      color: selectedPage.color || "#428475", config: normalizePageConfig(selectedPage.config),
    });
    setNewParentId(selectedPage.parentId || "");
    setMessage("");
    setError("");
    setExpanded((current) => ({ ...current, [selectedPage.id]: true }));
  }, [selectedPage]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function addToolView() {
    const id = globalThis.crypto?.randomUUID?.() || `placement-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const placement = createToolViewPlacement({ id, toolKey: toolToAdd, viewKey: "default" });
      setDraft((current) => ({
        ...current,
        config: { ...current.config, toolViews: [...(current.config.toolViews || []), placement] },
      }));
    } catch (err) {
      setError(err.message || "Unable to add tool view.");
    }
  }

  function updateToolView(placementId, patch) {
    setDraft((current) => ({
      ...current,
      config: {
        ...current.config,
        toolViews: (current.config.toolViews || []).map((placement) => {
          if (placement.id !== placementId) return placement;
          const next = { ...placement, ...patch };
          return createToolViewPlacement(next);
        }),
      },
    }));
  }

  function removeToolView(placementId) {
    setDraft((current) => ({
      ...current,
      config: { ...current.config, toolViews: (current.config.toolViews || []).filter((placement) => placement.id !== placementId) },
    }));
  }

  function duplicateToolView(placementId) {
    setDraft((current) => {
      const placements = current.config.toolViews || [];
      const source = placements.find((placement) => placement.id === placementId);
      if (!source) return current;
      const id = globalThis.crypto?.randomUUID?.() || `placement-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const duplicate = createToolViewPlacement({ ...source, id, config: { ...source.config } });
      const index = placements.findIndex((placement) => placement.id === placementId);
      return {
        ...current,
        config: { ...current.config, toolViews: [...placements.slice(0, index + 1), duplicate, ...placements.slice(index + 1)] },
      };
    });
  }

  function moveToolView(placementId, direction) {
    setDraft((current) => {
      const placements = [...(current.config.toolViews || [])];
      const index = placements.findIndex((placement) => placement.id === placementId);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= placements.length) return current;
      [placements[index], placements[nextIndex]] = [placements[nextIndex], placements[index]];
      return { ...current, config: { ...current.config, toolViews: placements } };
    });
  }

  function toggleCapability(key) {
    setDraft((current) => {
      const capabilities = Array.isArray(current.config.capabilities) ? current.config.capabilities : [];
      return { ...current, config: { ...current.config, capabilities: capabilities.includes(key) ? capabilities.filter((item) => item !== key) : [...capabilities, key] } };
    });
  }

  const allCapabilities = [
    ...CAPABILITIES.map((item) => ({ key: item.key, label: item.label, description: item.description })),
    ...userCapabilities.map((item) => ({ key: `${USER_CAPABILITY_PREFIX}${item.id}`, label: item.name, description: item.description || "User-created capability." })),
  ];

  async function createNewPage(event) {
    event.preventDefault();
    if (!user || !newPageName.trim()) return;
    setSaving(true); setMessage(""); setError("");
    try {
      const ref = await addPage(user.uid, { name: newPageName.trim(), icon: newPageIcon, parentId: null, config: { capabilities: newPageCapabilities } });
      pendingSelectedPageId.current = ref.id;
      setNewPageName(""); setNewPageIcon("home"); setNewPageCapabilities([]); setSelectedPageId(ref.id); setMessage("Page created.");
    } catch (err) { setError(err.message || "Unable to create Page."); }
    finally { setSaving(false); }
  }

  async function createChildPage(event) {
    event.preventDefault();
    if (!user || !selectedPage || !childName.trim()) return;
    if (isDirty) {
      setError("Save or discard this Page's changes before creating a child Page.");
      return;
    }
    setSaving(true); setMessage(""); setError("");
    try {
      if (selectedPage.config?.showChildren !== true) {
        await updatePage(user.uid, selectedPage.id, { config: normalizePageConfig({ ...selectedPage.config, showChildren: true }) });
      }
      const ref = await addPage(user.uid, { name: childName.trim(), icon: childIcon, parentId: selectedPage.id, config: { capabilities: childCapabilities } });
      pendingSelectedPageId.current = ref.id;
      setChildName(""); setChildIcon("folder"); setChildCapabilities([]); setExpanded((current) => ({ ...current, [selectedPage.id]: true }));
      setSelectedPageId(ref.id); setMessage("Child Page created.");
    } catch (err) { setError(err.message || "Unable to create Child Page."); }
    finally { setSaving(false); }
  }

  async function savePage() {
    if (!user || !selectedPage) return;
    const fields = Array.isArray(draft.config.fields) ? draft.config.fields : [];
    const invalidField = fields.find((field) => (
      !String(field?.name || "").trim()
      || !String(field?.id || "").trim()
      || (field.type === "select" && (!Array.isArray(field.options) || field.options.length === 0))
    ));
    if (invalidField) {
      setError(invalidField.type === "select" && !invalidField.options?.length
        ? "Add at least one option to each Select field."
        : "Every custom field needs a name and a stable ID.");
      return;
    }
    if (new Set(fields.map((field) => field.id)).size !== fields.length) {
      setError("Custom field IDs must be unique. Remove and re-add the duplicated field.");
      return;
    }
    setSaving(true); setMessage(""); setError("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_PAGE_SAVE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_PAGE_SAVE__ = false;
        throw new Error("PERMISSION_DENIED: simulated Page save failure.");
      }
      await updatePage(user.uid, selectedPage.id, {
        name: draft.name.trim(), description: draft.description.trim(), icon: draft.icon, color: draft.color,
        config: normalizePageConfig(draft.config),
      });
      setMessage("Page saved ✓");
    } catch (err) { setError(err.message || "Unable to save Page."); }
    finally { setSaving(false); }
  }

  async function handleArchive() {
    if (!user || !selectedPage) return;
    setSaving(true); setError("");
    try { await archivePage(user.uid, selectedPage.id, !selectedPage.archived); setMessage(selectedPage.archived ? "Page restored." : "Page archived."); }
    catch (err) { setError(err.message || "Unable to update Page archive state."); }
    finally { setSaving(false); }
  }

  async function handleTrash() {
    if (!user || !selectedPage) return;
    if (!window.confirm(`Move “${selectedPage.name}” to Trash? Its child Pages and Page data will also be moved to Trash.`)) return;
    setSaving(true); setError("");
    try { await trashPage(user.uid, selectedPage.id); setMessage("Page and its child Pages moved to Trash."); }
    catch (err) { setError(err.message || "Unable to move Page to Trash."); }
    finally { setSaving(false); }
  }

  async function handleRestoreTrash(page) {
    if (!user || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await restorePage(user.uid, page.id);
      setMessage(`Restored ${page.name} and its child Pages.`);
    } catch (err) {
      setError(err.message || "Unable to restore Page from Trash.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePermanentDelete(page) {
    if (!user || saving) return;
    if (!window.confirm(`Permanently delete “${page.name}” and its child Pages? Underlying tasks, Nodes, and activity history will be preserved, but Page references will be detached. This cannot be undone.`)) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await permanentlyDeletePage(user.uid, page.id);
      setMessage(`Permanently deleted ${page.name}; underlying records were preserved.`);
    } catch (err) {
      setError(err.message || "Unable to permanently delete Page.");
    } finally {
      setSaving(false);
    }
  }

  async function handleMovePage() {
    if (!user || !selectedPage || saving) return;
    const nextParentId = newParentId || null;
    if ((selectedPage.parentId || null) === nextParentId) return;
    setSaving(true); setMessage(""); setError("");
    try {
      await reparentPage(user.uid, selectedPage.id, nextParentId);
      setMessage("Page moved. Its child Pages and records remain unchanged.");
    } catch (err) {
      setError(err.message || "Unable to move Page.");
    } finally {
      setSaving(false);
    }
  }

  function renderTree(parentId = null, level = 0) {
    return filteredPageList.filter((page) => (page.parentId || null) === parentId).map((page) => {
      const hasChildren = pageHasChildren(visiblePageList, page.id);
      const open = expanded[page.id] !== false;
      const Icon = PAGE_ICONS.find(([key]) => key === page.icon)?.[1] || FileText;
      return (
        <div key={page.id}>
          <div className="flex items-center gap-1">
            {hasChildren ? (
              <button type="button" onClick={() => setExpanded((current) => ({ ...current, [page.id]: !open }))} className="p-1 rounded text-parchment-300/60 hover:bg-ink-800" aria-label={open ? "Collapse Page" : "Expand Page"}>
                {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              </button>
            ) : <span className="w-6" />}
            <button type="button" onClick={() => {
              if (!isDirty || page.id === selectedPageId || window.confirm("You have unsaved Page changes. Switch Pages and discard them?")) setSelectedPageId(page.id);
            }} className={`flex-1 text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${selectedPageId === page.id ? "bg-brass-500/15 text-brass-400" : "text-parchment-300 hover:bg-ink-800"}`} style={{ marginLeft: level * 14 }}>
              <Icon size={16} /><span className="truncate">{page.name}</span>{hasChildren && <span className="text-[10px] text-parchment-300/40">{visiblePageList.filter((item) => item.parentId === page.id).length}</span>}
            </button>
          </div>
          {hasChildren && open && renderTree(page.id, level + 1)}
        </div>
      );
    });
  }

  return (
    <div className="p-6 sm:p-8 space-y-6 max-w-6xl">
      <section className="card p-5">
        <form onSubmit={createNewPage} className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <select value={newPageIcon} onChange={(event) => setNewPageIcon(event.target.value)} className="w-28 h-10 bg-ink-700 border border-ink-600 rounded-lg px-2 text-sm" aria-label="Page icon">
                {PAGE_ICONS.map(([key]) => <option key={key} value={key}>{key}</option>)}
              </select>
              <input value={newPageName} onChange={(event) => setNewPageName(event.target.value)} aria-label="New Page name" placeholder="New Page name..." className="flex-1 bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500" />
            </div>
            <button type="submit" disabled={saving || !newPageName.trim()} className="inline-flex items-center gap-2 bg-brass-500 hover:bg-brass-400 disabled:opacity-40 text-ink-950 font-semibold rounded-lg px-4 py-2 text-sm"><Plus size={16} /> Create Page</button>
          </div>
          <details className="rounded-lg border border-ink-700 bg-ink-800/40 px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium text-parchment-100">Choose Page features <span className="text-xs text-parchment-300/50">({newPageCapabilities.length} selected)</span></summary>
            <p className="text-xs text-parchment-300/55 mt-2">Select only what this Page needs. You can change these choices later; leaving everything unchecked creates a blank Page.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {allCapabilities.map((capability) => <label key={capability.key} className="flex items-start gap-2 rounded-md border border-ink-700/70 px-3 py-2 text-sm">
                <input type="checkbox" checked={newPageCapabilities.includes(capability.key)} onChange={() => setNewPageCapabilities((current) => current.includes(capability.key) ? current.filter((key) => key !== capability.key) : [...current, capability.key])} className="mt-0.5 h-4 w-4 accent-brass-500" />
                <span className="min-w-0"><span className="block">{capability.label}</span><span className="block text-[11px] text-parchment-300/50">{capability.description}</span></span>
              </label>)}
            </div>
          </details>
        </form>
      </section>

      {message && <p role="status" className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-300">{message}</p>}
      {pagesLoadError && <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300 flex items-center justify-between gap-3"><span>{pagesLoadError}</span><button type="button" onClick={retryPageReads} className="shrink-0 underline underline-offset-2">Retry</button></div>}
      {Object.values(relatedErrors).some(Boolean) && <div role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300 flex items-center justify-between gap-3"><span>{Object.values(relatedErrors).filter(Boolean).join(" ")}</span><button type="button" onClick={retryPageReads} className="shrink-0 underline underline-offset-2">Retry Page configuration</button></div>}
      {error && <p role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-4 py-3 text-sm text-clay-300">{error}</p>}

      {activeArchivedPages.length > 0 && <section className="card p-4"><div className="flex items-center justify-between gap-3 mb-3"><div><p className="text-sm font-semibold">Archived Pages</p><p className="text-xs text-parchment-300/50">Archive hides a Page and its non-trashed child Pages without deleting their data.</p></div><span className="text-xs text-parchment-300/50">{activeArchivedPages.length}</span></div><div className="space-y-2">{activeArchivedPages.map((page) => <div key={page.id} className="flex items-center justify-between gap-3 rounded-lg bg-ink-800/50 px-3 py-2"><span className="text-sm">{page.name}</span><button type="button" onClick={async () => { setSaving(true); try { await archivePage(user.uid, page.id, false); setMessage(`Restored ${page.name} and its non-trashed child Pages ✓`); } catch (err) { setError(err.message || "Unable to restore Page."); } finally { setSaving(false); } }} className="text-xs px-3 py-1.5 rounded-lg border border-ink-600 text-brass-400">Restore</button></div>)}</div></section>}

      {trashedPages.length > 0 && <section aria-label="Trash" className="card p-4"><div className="flex items-center justify-between gap-3 mb-3"><div><p className="text-sm font-semibold">Trash</p><p className="text-xs text-parchment-300/50">Restore a Page subtree or permanently remove its workspace. Underlying records are preserved.</p></div><span className="text-xs text-parchment-300/50">{trashedPages.length}</span></div><div className="space-y-2">{trashedPages.map((page) => <div key={page.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ink-800/50 px-3 py-2"><span className="text-sm min-w-0 flex-1">{page.name}</span><div className="flex gap-2"><button type="button" disabled={saving} onClick={() => handleRestoreTrash(page)} className="text-xs px-3 py-1.5 rounded-lg border border-ink-600 text-brass-400 disabled:opacity-40">Restore</button><button type="button" disabled={saving} onClick={() => handlePermanentDelete(page)} className="text-xs px-3 py-1.5 rounded-lg border border-clay-500/40 text-clay-300 disabled:opacity-40">Delete permanently</button></div></div>)}</div></section>}

      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-5">
        <section className="card p-3 h-fit">
          <div className="px-3 py-2"><p className="text-xs uppercase tracking-wider text-parchment-300/40">Pages</p><input value={pageQuery} onChange={(event) => setPageQuery(event.target.value)} placeholder="Search Pages..." aria-label="Search Pages" className="mt-2 w-full bg-ink-800 border border-ink-700 rounded-lg px-2.5 py-2 text-xs text-parchment-100 outline-none focus:border-brass-500" /></div>
          <div className="space-y-1">{renderTree()}</div>
          {pagesLoading ? <p role="status" className="px-3 py-5 text-sm text-parchment-300/60">Loading Pages…</p> : !pagesLoadError && visiblePageList.length === 0 && <p className="px-3 py-5 text-sm text-parchment-300/60">No Pages yet.</p>}
        </section>

        {selectedPage ? <section className="card p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-semibold flex items-center gap-2">{selectedPage.parentId ? "Child Page" : "Page"}: {selectedPage.name}{isDirty && <span className="text-[10px] uppercase tracking-wider text-brass-400 bg-brass-500/10 border border-brass-500/20 rounded-full px-2 py-0.5">Unsaved</span>}</h2><p className="text-xs text-parchment-300/60 mt-1">{selectedPage.parentId ? "This Page is a folder inside its parent. It has its own capabilities, items and history." : "This Page can contain child Pages, like folders inside folders."}</p></div>
            <Link to={`/page/${selectedPage.id}`} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-600 text-sm hover:bg-ink-800">Open Page <ExternalLink size={14} /></Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-3">
            <div><p className="text-[11px] text-parchment-300/50 mb-2">Icon</p><div className="flex flex-wrap gap-1.5">{PAGE_ICONS.map(([key, Icon]) => <button key={key} type="button" onClick={() => setDraft((current) => ({ ...current, icon: key }))} aria-label={key} title={key} className={`h-9 w-9 rounded-lg border flex items-center justify-center ${draft.icon === key ? "border-brass-500 bg-brass-500/15 text-brass-400" : "border-ink-600 bg-ink-700"}`}><Icon size={17} /></button>)}</div></div>
            <div className="space-y-3"><input aria-label="Page name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /><textarea value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} rows={2} aria-label="Page description" placeholder="Optional Page description" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></div>
            <input type="color" aria-label="Page color" value={draft.color} onChange={(event) => setDraft((current) => ({ ...current, color: event.target.value }))} className="h-10 w-14 bg-transparent border-0" />
          </div>

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <div><p className="text-sm font-semibold">Page fields</p><p className="text-xs text-parchment-300/55 mt-1">Define the information this Page collects. Fields are stored with this Page, not as separate Nodes.</p></div>
            <NodeFieldBuilder
              fields={draft.config.fields || []}
              onChange={(fields) => setDraft((current) => ({ ...current, config: { ...current.config, fields } }))}
              emptyMessage="This Page has no custom fields. Add fields only when you want to collect structured information."
            />
            <label className="flex items-center justify-between gap-4 text-sm">
              <span><span className="block">Show child content</span><span className="block text-[11px] text-parchment-300/50">Allow this Page runtime to create child Pages and Nodes.</span></span>
              <input type="checkbox" checked={draft.config.showChildren === true} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, showChildren: event.target.checked } }))} className="h-4 w-4 accent-brass-500"/>
            </label>
          </section>

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <div><p className="text-sm font-semibold">Child Pages</p><p className="text-xs text-parchment-300/55 mt-1">Create folders inside this Page. Each child is a complete Page with its own capabilities, items and history.</p></div>
            <form onSubmit={createChildPage} className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <select value={childIcon} onChange={(event) => setChildIcon(event.target.value)} className="w-28 bg-ink-700 border border-ink-600 rounded-lg px-2 py-2 text-sm" aria-label="Child Page icon">
                  {PAGE_ICONS.map(([key]) => <option key={key} value={key}>{key}</option>)}
                </select>
                <input value={childName} onChange={(event) => setChildName(event.target.value)} aria-label="Child Page name" placeholder={`New Page inside “${selectedPage.name}”...`} className="flex-1 min-w-[180px] bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" />
                <button type="submit" disabled={saving || !childName.trim()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm"><Plus size={15} /> Add child</button>
              </div>
              <details className="rounded-lg border border-ink-700 bg-ink-800/40 px-3 py-2">
                <summary className="cursor-pointer text-xs font-medium">Choose child Page features <span className="text-parchment-300/50">({childCapabilities.length} selected)</span></summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                  {allCapabilities.map((capability) => <label key={capability.key} className="flex items-start gap-2 rounded-md border border-ink-700/70 px-3 py-2 text-xs">
                    <input type="checkbox" checked={childCapabilities.includes(capability.key)} onChange={() => setChildCapabilities((current) => current.includes(capability.key) ? current.filter((key) => key !== capability.key) : [...current, capability.key])} className="mt-0.5 h-4 w-4 accent-brass-500" />
                    <span className="min-w-0"><span className="block">{capability.label}</span><span className="block text-[11px] text-parchment-300/50">{capability.description}</span></span>
                  </label>)}
                </div>
              </details>
            </form>
            {childPages.length > 0 && <div className="grid sm:grid-cols-2 gap-2">{childPages.map((child) => { const Icon = PAGE_ICONS.find(([key]) => key === child.icon)?.[1] || FileText; return <button key={child.id} type="button" onClick={() => setSelectedPageId(child.id)} className="flex items-center gap-3 rounded-lg border border-ink-700 bg-ink-800/50 px-3 py-3 text-left hover:bg-ink-800"><Icon size={17} /><span className="min-w-0 flex-1"><span className="block text-sm truncate">{child.name}</span><span className="block text-[11px] text-parchment-300/40">{pageHasChildren(visiblePageList, child.id) ? "Folder" : "Page"}</span></span><ChevronRight size={14} /></button>; })}</div>}
          </section>

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <div><p className="text-sm font-semibold">Move Page</p><p className="text-xs text-parchment-300/55 mt-1">Moving changes only this Page's parent. Its descendant Pages, Nodes, records, and associations are preserved.</p></div>
            <div className="flex flex-wrap gap-2">
              <select aria-label="New parent Page" value={newParentId} onChange={(event) => setNewParentId(event.target.value)} className="flex-1 min-w-[180px] bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">
                <option value="">Top-level Page</option>
                {availableParents.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}
              </select>
              <button type="button" onClick={handleMovePage} disabled={saving || newParentId === (selectedPage.parentId || "")} className="px-3 py-2 rounded-lg border border-ink-600 text-sm disabled:opacity-40">Move Page</button>
            </div>
          </section>

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <div><p className="text-sm font-semibold">Capabilities</p><p className="text-xs text-parchment-300/55 mt-1">Attach only the behaviors this Page needs. Activity is stored against this Page.</p></div>
            {allCapabilities.map((capability) => <label key={capability.key} className="flex items-center justify-between gap-4 border-b border-ink-700/60 pb-3 last:border-0"><div><p className="text-sm">{capability.label}</p><p className="text-[11px] text-parchment-300/50">{capability.description}</p></div><input type="checkbox" checked={draft.config.capabilities.includes(capability.key)} onChange={() => toggleCapability(capability.key)} className="h-4 w-4 accent-brass-500" /></label>)}
          </section>

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <div>
              <p className="text-sm font-semibold">Tool views</p>
              <p className="text-xs text-parchment-300/55 mt-1">Add multiple views of the same tool. Each placement has its own configuration; records remain shared.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Tool to add" value={toolToAdd} onChange={(event) => setToolToAdd(event.target.value)} className="flex-1 min-w-[180px] bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">
                {TOOL_DEFINITIONS.filter((tool) => tool.surfaces.page === "implemented").map((tool) => <option key={tool.key} value={tool.key}>{tool.label}</option>)}
              </select>
              <button type="button" onClick={addToolView} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-ink-600 text-sm hover:bg-ink-800"><Plus size={14}/> Add tool view</button>
            </div>
            {(draft.config.toolViews || []).length === 0 ? <p className="text-xs text-parchment-300/45">No tool views added. Existing capability configuration remains supported.</p> : <div className="space-y-3">
              {(draft.config.toolViews || []).map((placement, index) => {
                const tool = TOOL_DEFINITIONS.find((item) => item.key === placement.toolKey);
                const view = getToolViewDefinition(placement.toolKey, placement.viewKey);
                if (!tool || !view) return null;
                return <div key={placement.id} data-testid="tool-view-placement" data-placement-id={placement.id} className="rounded-lg border border-ink-700 bg-ink-800/40 p-3 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div><p className="text-sm font-semibold">{tool.label}</p><p className="text-[10px] text-parchment-300/45">Placement {index + 1} · {placement.id.slice(0, 8)}</p></div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveToolView(placement.id, -1)} disabled={index === 0} aria-label={`Move ${tool.label} view up`} className="px-2 py-1 rounded border border-ink-600 text-xs hover:bg-ink-700 disabled:opacity-30"><ArrowUp size={13}/></button>
                      <button type="button" onClick={() => moveToolView(placement.id, 1)} disabled={index === (draft.config.toolViews || []).length - 1} aria-label={`Move ${tool.label} view down`} className="px-2 py-1 rounded border border-ink-600 text-xs hover:bg-ink-700 disabled:opacity-30"><ArrowDown size={13}/></button>
                      <button type="button" onClick={() => duplicateToolView(placement.id)} aria-label={`Duplicate ${tool.label} view`} className="px-2 py-1 rounded border border-ink-600 text-xs hover:bg-ink-700"><Copy size={13}/></button>
                      <button type="button" onClick={() => removeToolView(placement.id)} aria-label={`Remove ${tool.label} view`} className="px-2 py-1 rounded border border-ink-600 text-xs hover:bg-ink-700"><Trash2 size={13}/></button>
                    </div>
                  </div>
                  {Object.entries(view.configSchema).length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(view.configSchema).map(([key, definition]) => {
                      const labels = { focusMinutes: "Focus minutes", breakMinutes: "Break minutes", reminderTime: "Reminder time", period: "Habit period", recordScope: "Record scope", statusFilter: "Task status", priorityFilter: "Priority filter", sortBy: "Sort tasks by", sortDirection: "Sort direction", groupBy: "Group tasks by", layout: "Task layout", showDueDate: "Show due date", showPriority: "Show priority" };
                      const value = placement.config[key] ?? globalToolSettings[placement.toolKey]?.[key] ?? definition.default;
                      return <label key={key} className="text-xs text-parchment-300">
                        {labels[key] || key}
                        {definition.type === "boolean" ? <span className="mt-2 flex items-center gap-2"><input type="checkbox" checked={Boolean(value)} onChange={(event) => updateToolView(placement.id, { config: { ...placement.config, [key]: event.target.checked } })} className="accent-brass-500"/> Enabled</span> : definition.type === "enum" ? <select value={value} onChange={(event) => updateToolView(placement.id, { config: { ...placement.config, [key]: event.target.value } })} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm">{definition.values.map((option) => <option key={option} value={option}>{key === "recordScope" ? (option === "associated" ? "Associated with this Page" : "All records") : option === "none" ? "No grouping" : option === "createdAt" ? "Date created" : option.charAt(0).toUpperCase() + option.slice(1)}</option>)}</select> : <input type={definition.type === "time" ? "time" : "number"} min={definition.min} max={definition.max} value={value} onChange={(event) => updateToolView(placement.id, { config: { ...placement.config, [key]: definition.type === "integer" ? Number(event.target.value) : event.target.value } })} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/>}
                      </label>;
                    })}
                  </div>}
                </div>;
              })}
            </div>}
          </section>

          {CAPABILITIES.filter((capability) => draft.config.capabilities.includes(capability.key) && capability.configFields?.length).map((capability) => <div key={capability.key} className="border-t border-ink-700 pt-5 space-y-3"><p className="text-sm font-semibold">{capability.label} configuration</p><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{capability.configFields.map((field) => <label key={field.id} className="text-xs text-parchment-300">{field.name}<input type={field.type === "number" ? "number" : "text"} value={draft.config.capabilityConfig?.[capability.key]?.[field.id] ?? ""} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, capabilityConfig: { ...current.config.capabilityConfig, [capability.key]: { ...(current.config.capabilityConfig?.[capability.key] || {}), [field.id]: field.type === "number" ? Number(event.target.value) : event.target.value } } } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>)}</div></div>)}

          <section className="border-t border-ink-700 pt-5 space-y-3">
            <p className="text-sm font-semibold">Visibility & navigation</p>
            <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Primary navigation</span><span className="block text-[11px] text-parchment-300/50">Show this Page in the main sidebar. Dashboard pinning enables this automatically.</span></span><input type="checkbox" checked={draft.config.showInNavigation === true} disabled={draft.config.showOnDashboard === true} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, showInNavigation: event.target.checked, navigationPromotedByDashboard: false } }))} className="h-4 w-4 accent-brass-500" /></label>
            <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Pin to Dashboard</span><span className="block text-[11px] text-parchment-300/50">Pinning adds this Page to Dashboard and primary navigation. Unpinning removes the automatic navigation promotion.</span></span><input type="checkbox" checked={draft.config.showOnDashboard === true} onChange={(event) => setDraft((current) => {
              const enabled = event.target.checked;
              const wasVisible = current.config.showInNavigation === true;
              return { ...current, config: { ...current.config, showOnDashboard: enabled, showInNavigation: enabled ? true : (current.config.navigationPromotedByDashboard ? false : wasVisible), navigationPromotedByDashboard: enabled ? !wasVisible : false } };
            })} className="h-4 w-4 accent-brass-500" /></label>
            <label className="flex items-center justify-between gap-4 text-sm"><span><span className="block">Collapse child Pages by default</span><span className="block text-[11px] text-parchment-300/50">Start this Page's sidebar branch collapsed. Users can still expand it.</span></span><input type="checkbox" checked={draft.config.collapsedByDefault === true} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, collapsedByDefault: event.target.checked } }))} className="h-4 w-4 accent-brass-500" /></label>
            <label className="text-xs text-parchment-300 block">Sidebar order<input type="number" min="0" value={draft.config.navigationOrder} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, navigationOrder: Math.max(0, Number(event.target.value) || 0) } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>
            {draft.config.showOnDashboard && <label className="text-xs text-parchment-300 block">Dashboard order<input type="number" min="0" value={draft.config.dashboardOrder} onChange={(event) => setDraft((current) => ({ ...current, config: { ...current.config, dashboardOrder: Math.max(0, Number(event.target.value) || 0) } }))} className="mt-1 w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm" /></label>}
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={savePage} disabled={saving || !draft.name.trim() || !isDirty} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm"><Save size={15} /> {saving ? "Saving…" : isDirty ? "Save Page" : message || "Saved"}</button>
            <button type="button" onClick={handleArchive} disabled={saving} className="px-4 py-2 rounded-lg border border-ink-600 text-sm">{selectedPage.archived ? "Restore Page" : "Archive Page"}</button>
            <button type="button" onClick={handleTrash} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-ink-600 text-clay-400 text-sm"><Trash2 size={15} /> Move to Trash</button>
          </div>
        </section> : <section className="card p-10 text-center text-sm text-parchment-300/60">{pagesLoading ? "Loading your Pages…" : pagesLoadError ? "Unable to load your Pages." : "Create a Page to start building FocusOS."}</section>}
      </div>
    </div>
  );
}