import { doc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

const activityPath = (uid, nodeId, ...segments) => ["users", uid, "nodes", nodeId, "activity", ...segments];

// A transaction or write batch commits history together with the Node change.
export function stageNodeActivity(batch, uid, nodeId, { type, message, changes = [] }) {
  const ref = doc(db, ...activityPath(uid, nodeId, crypto.randomUUID()));
  batch.set(ref, { type, message: message || type, changes, createdAt: serverTimestamp() });
}

export function subscribeNodeActivity(uid, nodeId, cb, maxItems = 30) {
  if (!uid || !nodeId) return () => {};
  const q = query(
    collection(db, ...activityPath(uid, nodeId)),
    orderBy("createdAt", "desc"),
    limit(maxItems)
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
  });
}
