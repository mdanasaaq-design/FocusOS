import NodeFieldValueEditor from "./NodeFieldValueEditor.jsx";
import { useEffect, useMemo, useState } from "react";
import { subscribeUserCapabilities, userCapabilityKey } from "../data/userCapabilities";
/**
 * Renders the fields belonging to custom capabilities attached to a node.
 * Capability values intentionally use the same dated node-value document as
 * native node fields, so the history remains centralized and persistent.
 */
export default function NodeCapabilityDataEditor({ node, user, dateKey }) {
  const [capabilities, setCapabilities] = useState([]);
  const assignedCustomKeys = useMemo(
    () => (Array.isArray(node.capabilities) ? node.capabilities.filter((key) => key.startsWith("custom:")) : []),
    [node.capabilities]
  );

  useEffect(() => {
    if (!user) return () => {};
    return subscribeUserCapabilities(user.uid, (all) => {
      const allowed = new Set(assignedCustomKeys);
      setCapabilities(all.filter((capability) => allowed.has(userCapabilityKey(capability.id))));
    });
  }, [user, assignedCustomKeys]);

  if (assignedCustomKeys.length === 0) return null;

  return (
    <section className="mt-6 pt-6 border-t border-ink-700">
      <div className="mb-4">
        <p className="text-xs text-brass-500">Custom capabilities</p>
        <p className="text-xs text-parchment-300/60 mt-1">These fields come from capabilities you created and attached to this node.</p>
      </div>

      {capabilities.length === 0 ? (
        <p className="text-sm text-parchment-300/60">Attached custom capabilities are unavailable or archived.</p>
      ) : (
        <NodeFieldValueEditor uid={user.uid} node={node} dateKey={dateKey} capabilities={capabilities} />
      )}
    </section>
  );
}
