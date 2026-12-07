import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Archive, RotateCcw, FolderTree } from "lucide-react";
import { useAuth } from "../lib/auth";
import { addNode, archiveNode, createNodeId, reparentNode, subscribeNodes } from "../data/nodes";
import { getNodeFieldValues } from "../data/nodeValues";
import { calculateLeafProgress, aggregateChildrenProgress } from "../domain/progress";
import { todayKey } from "../lib/dates";
import { childrenOf, descendantsOf, rebuildNodePaths } from "../domain/nodeTree";

function Tree({ nodes, parentId, selectedId, onSelect, progressById, level = 0 }) {
  return childrenOf(nodes, parentId).map((node) => {
    const children = childrenOf(nodes, node.id);
    return <div key={node.id}>
      <button type="button" onClick={() => onSelect(node.id)} className={"w-full text-left flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-ink-800 " + (selectedId === node.id ? "bg-brass-500/10 text-brass-400" : "text-parchment-300")} style={{paddingLeft: 12 + level * 18}}>
        <span style={{color: node.color || "#428475"}}>{node.icon || "◆"}</span><span className="truncate">{node.name}</span><span role="meter" aria-label={`${node.name} progress`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progressById[node.id] ?? 0)} className="ml-auto text-[10px] text-parchment-300/45 tabular-nums">{Math.round(progressById[node.id] ?? 0)}%</span>
      </button>
      {children.length > 0 && <Tree nodes={nodes} parentId={node.id} selectedId={selectedId} onSelect={onSelect} progressById={progressById} level={level + 1}/>}
    </div>;
  });
}

export default function Study() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState([]);
  const [pendingParentById, setPendingParentById] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [nodeProgressValues, setNodeProgressValues] = useState({});
  const createAttemptRef = useRef(null);
  useEffect(() => user ? subscribeNodes(user.uid, "study", (nextNodes) => {
    setNodes(nextNodes);
    setLoadError("");
    setPendingParentById((current) => {
      let changed = false;
      const next = { ...current };
      for (const [nodeId, expectedParentId] of Object.entries(current)) {
        const persisted = nextNodes.find((node) => node.id === nodeId);
        if (persisted && (persisted.parentId || null) === expectedParentId) {
          delete next[nodeId];
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, {
    includeArchived: true,
    onError: (err) => {
      setPendingParentById({});
      setLoadError(err.message || "Unable to load Study Nodes. Check your connection and try again.");
    },
  }) : undefined, [user, reloadKey]);
  function retryStudyLoad() {
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  const visibleNodes = useMemo(() => {
    if (!Object.keys(pendingParentById).length) return nodes;
    const moved = nodes.map((node) => Object.prototype.hasOwnProperty.call(pendingParentById, node.id)
      ? { ...node, parentId: pendingParentById[node.id] }
      : node);
    const rebuilt = rebuildNodePaths(moved);
    const pathsById = new Map(rebuilt.map((node) => [node.id, node.path]));
    return moved.map((node) => ({ ...node, path: pathsById.get(node.id) || [] }));
  }, [nodes, pendingParentById]);
  const active = useMemo(() => visibleNodes.filter(n => !n.archived), [visibleNodes]);
  const archivedNodes = useMemo(() => visibleNodes.filter((node) => node.archived), [visibleNodes]);
  useEffect(() => {
    if (!user) return undefined;
    let current = true;
    const leaves = nodes.filter((node) => !node.archived && node.tracking?.type && node.tracking.type !== "derived");
    Promise.all(leaves.map(async (node) => [node.id, await getNodeFieldValues(user.uid, node.id, todayKey())]))
      .then((entries) => { if (current) setNodeProgressValues(Object.fromEntries(entries)); })
      .catch((err) => { if (current) setError(err.message || "Unable to load Node progress values."); });
    return () => { current = false; };
  }, [user, nodes]);
  const progressById = useMemo(() => {
    const cache = new Map();
    const calculate = (node, ancestors = new Set()) => {
      if (cache.has(node.id)) return cache.get(node.id);
      if (ancestors.has(node.id)) return 0;
      let value = 0;
      if ((node.tracking?.type || "derived") === "derived") {
        const nextAncestors = new Set(ancestors);
        nextAncestors.add(node.id);
        value = aggregateChildrenProgress(childrenOf(active, node.id).map((child) => calculate(child, nextAncestors)));
      } else {
        try { value = calculateLeafProgress(node.tracking, nodeProgressValues[node.id]?.__progress); } catch { value = 0; }
      }
      cache.set(node.id, value);
      return value;
    };
    active.forEach((node) => calculate(node));
    return Object.fromEntries(cache);
  }, [active, nodeProgressValues]);
  const selected = visibleNodes.find(n => n.id === selectedId) || null;
  const availableParents = useMemo(() => {
    if (!selected) return [];
    const descendantIds = new Set(descendantsOf(active, selected.id).map((node) => node.id));
    return active.filter((node) => node.id !== selected.id && !descendantIds.has(node.id));
  }, [active, selected]);
  async function createNode(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setError("");
    try {
      const signature = JSON.stringify({ moduleKey: "study", parentId: parentId || null, name: trimmedName });
      if (!createAttemptRef.current || createAttemptRef.current.signature !== signature) {
        createAttemptRef.current = { signature, nodeId: createNodeId(user.uid) };
      }
      const ref = await addNode(user.uid, {
        nodeId: createAttemptRef.current.nodeId,
        moduleKey: "study",
        parentId: parentId || null,
        name: trimmedName,
        tracking: { type: "derived", period: "daily" },
      });
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_CREATE_AFTER_WRITE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_CREATE_AFTER_WRITE__ = false;
        throw new Error("Simulated Node create response failure after persistence.");
      }
      createAttemptRef.current = null;
      setName("");
      setSelectedId(ref.id);
    } catch (err) {
      setError(err.message || "Unable to create node.");
    }
  }
  async function toggleArchive(node) {
    setError("");
    try {
      if (!node.archived && import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_ARCHIVE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_ARCHIVE__ = false;
        throw new Error("Simulated Node archive write failure.");
      }
      await archiveNode(user.uid, node.id, !node.archived);
    }
    catch (err) { setError(err.message || "Unable to update Node archive state."); }
  }
  async function restoreNode(nodeId) {
    setError("");
    try {
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true" && window.__FOCUSOS_E2E_FAIL_NEXT_NODE_RESTORE__ === true) {
        window.__FOCUSOS_E2E_FAIL_NEXT_NODE_RESTORE__ = false;
        throw new Error("Simulated Node restore failure.");
      }
      await archiveNode(user.uid, nodeId, false);
    } catch (err) {
      setError(err.message || "Unable to restore Node.");
    }
  }
  async function moveSelected(nextParent) {
    if (!selected) return;
    setError("");
    const optimisticParent = nextParent || null;

    // Keep the local parent override until the Firestore subscription confirms
    // the committed parentId. This prevents an older snapshot from replacing
    // the optimistic selector value while the subtree/path write is pending.
    setPendingParentById((current) => ({ ...current, [selected.id]: optimisticParent }));
    try {
      await reparentNode(user.uid, selected.id, optimisticParent);
    } catch (err) {
      setPendingParentById((current) => {
        const next = { ...current };
        delete next[selected.id];
        return next;
      });
      setError(err.message || "Unable to move node.");
    }
  }
  return <div className="space-y-5 max-w-6xl mx-auto">
    {loadError && <div role="alert" className="card px-4 py-3 text-sm text-clay-300 flex flex-wrap items-center justify-between gap-3"><span>{loadError}</span><button type="button" onClick={retryStudyLoad} className="rounded border border-ink-600 px-3 py-1.5 text-xs font-semibold">Retry loading Nodes</button></div>}
    {error && <div role="alert" className="card px-4 py-3 text-sm text-clay-300">{error}</div>}
    <header><p className="text-xs uppercase tracking-widest text-brass-500">Universal hierarchy</p><h1 className="text-2xl font-display font-semibold mt-1">Study / Work</h1><p className="text-sm text-parchment-300/60 mt-1">Build any depth: College → Semester → Subject → Unit → Topic → Resource.</p></header>
    <div className="grid lg:grid-cols-[1fr_320px] gap-5">
      <section className="card p-4"><div className="flex items-center justify-between mb-3"><h2 className="font-semibold flex items-center gap-2"><FolderTree size={16}/> Study tree</h2><span className="text-xs text-parchment-300/50">{active.length} active nodes</span></div><div className="rounded-xl border border-ink-700 p-2"><Tree nodes={active} parentId={null} selectedId={selectedId} onSelect={setSelectedId} progressById={progressById}/></div></section>
      <aside className="space-y-5">
        <form onSubmit={createNode} className="card p-5 space-y-3"><h2 className="font-semibold flex items-center gap-2"><Plus size={16}/> Add node</h2><input value={name} onChange={e=>setName(e.target.value)} aria-label="Node name" placeholder="e.g. Neural Networks" className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"/><select aria-label="Parent Node" value={parentId} onChange={e=>setParentId(e.target.value)} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm"><option value="">Root</option>{active.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select><button className="w-full bg-brass-500 text-ink-950 font-semibold rounded-lg px-3 py-2 text-sm">Create</button></form>
        {selected && <section className="card p-5 space-y-4"><div><p className="text-xs text-brass-500 uppercase">Selected</p><h2 className="font-semibold mt-1">{selected.name}</h2><p className="text-xs text-parchment-300/50 mt-1">{selected.path?.length || 0} ancestors</p></div><div className="flex gap-2"><Link to={"/pages/node/"+selected.id} className="flex-1 text-center border border-ink-600 rounded-lg px-3 py-2 text-xs">Open node</Link><button type="button" onClick={()=>toggleArchive(selected)} className="border border-ink-600 rounded-lg px-3 py-2 text-xs" aria-label={selected.archived ? "Restore selected Node" : "Archive selected Node"}>{selected.archived ? <RotateCcw size={14}/> : <Archive size={14}/>}</button></div><select aria-label="Move Node to parent" value={selected.parentId || ""} disabled={Object.prototype.hasOwnProperty.call(pendingParentById, selected.id)} onChange={e=>moveSelected(e.target.value)} className="w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-xs"><option value="">Move to root</option>{availableParents.map(n=><option key={n.id} value={n.id}>{n.name}</option>)}</select></section>}
      </aside>
    </div>
    {archivedNodes.length > 0 && <section className="card p-4 space-y-3">
      <div><h2 className="font-semibold">Archived Nodes</h2><p className="text-xs text-parchment-300/55 mt-1">Archived Nodes remain stored with their values and activity. Restore a Node to return it to the active hierarchy.</p></div>
      <div className="space-y-2">{archivedNodes.map((node) => <div key={node.id} className="flex items-center justify-between gap-3 rounded-lg border border-ink-700 px-3 py-2"><div className="min-w-0"><p className="text-sm truncate">{node.name}</p><p className="text-[11px] text-parchment-300/45">{node.path?.length || 0} ancestors</p></div><button type="button" onClick={() => restoreNode(node.id)} className="rounded-lg border border-ink-600 px-3 py-1.5 text-xs hover:bg-ink-800">Restore</button></div>)}</div>
    </section>}
  </div>;
}
