import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageCapabilityRuntime from "../components/PageCapabilityRuntime";
import { useAuth } from "../lib/auth";
import { getToolDefinition, getStandaloneToolKeys } from "../tools/registry.js";
import { subscribeToolSettings } from "../data/toolSettings.js";

export default function StandaloneTool() {
  const { toolKey } = useParams();
  const { user } = useAuth();
  const [globalToolConfig, setGlobalToolConfig] = useState({});
  const [loadError, setLoadError] = useState("");
  const tool = getToolDefinition(toolKey);
  const available = getStandaloneToolKeys().includes(toolKey);

  useEffect(() => {
    if (!user) return undefined;
    return subscribeToolSettings(user.uid, (settings) => { setGlobalToolConfig(settings); setLoadError(""); }, (error) => setLoadError(error.message || "Unable to load global tool defaults. This view is using local defaults."));
  }, [user]);

  if (!tool || !available) {
    return (
      <div className="p-8 space-y-3">
        <h1 className="text-xl font-semibold">Tool not found</h1>
        <p className="text-sm text-parchment-300/60">This tool is not available in the current registry.</p>
        <Link to="/tools" className="text-sm text-brass-400">Back to Tools</Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-5">
      <header>
        <Link to="/tools" className="text-xs text-brass-400">← All tools</Link>
        <h1 className="text-2xl font-display font-semibold mt-3">{tool.label}</h1>
        <p className="text-sm text-parchment-300/60 mt-2">{tool.description}</p>
        <p className="text-xs text-parchment-300/50 mt-2">
          Standalone view · records are shared with Page views · new records are not assigned to a Page by default.
        </p>
      </header>
      {loadError && <p role="alert" className="rounded-lg border border-clay-500/30 bg-clay-500/10 px-3 py-2 text-sm text-clay-300">{loadError} <button type="button" onClick={() => window.location.reload()} className="ml-2 underline">Retry</button></p>}
      <PageCapabilityRuntime
        user={user}
        pageId={null}
        capabilities={[toolKey]}
        capabilityConfig={{}}
        globalToolConfig={globalToolConfig}
        viewKey="standalone"
      />
    </div>
  );
}
