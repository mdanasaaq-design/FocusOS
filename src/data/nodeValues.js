// FocusOS — Universal node custom-field values
// =====================================================================
// Stores user-entered values separately from the node definition so field
// schemas can evolve without rewriting historical records.

import { collection, doc, getDoc, getDocs, onSnapshot, runTransaction, serverTimestamp, query, orderBy, where, documentId } from "firebase/firestore";
import { isValidDateKey } from "../lib/dates.js";
import { db } from "../lib/firebase";

const nodeValuesPath = (uid, nodeId, ...segments) => ["users", uid, "nodes", nodeId, "values", ...segments];

export async function setNodeFieldValues(uid, nodeId, values, dateKey, baseline) {
  if (!uid || !nodeId || !isValidDateKey(dateKey) || !baseline) throw new Error("setNodeFieldValues: uid, nodeId and dateKey are required.");
  if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("setNodeFieldValues: values must be an object.");
  const ref = doc(db, ...nodeValuesPath(uid, nodeId, dateKey));
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const edits = Object.entries(values).filter(([key, value]) => !equal(value, baseline[key]));
  return runTransaction(db, async tx => {
    const node = await tx.get(doc(db, "users", uid, "nodes", nodeId));
    if (!node.exists() || node.data().archived) throw new Error("This Node is unavailable.");
    const current = (await tx.get(ref)).data()?.values ?? {};
    const changes = edits.filter(([key, value]) => !equal(current[key], value));
    if (changes.some(([key]) => !equal(current[key], baseline[key]))) {
      throw new Error("This field changed elsewhere. Copy your draft before reloading.");
    }
    const merged = { ...current, ...Object.fromEntries(changes) };
    if (changes.length) tx.set(ref, { values: merged, updatedAt: serverTimestamp() }, { merge: true });
    return merged;
  });
}

export async function getNodeFieldValues(uid, nodeId, dateKey) {
  const snap = await getDoc(doc(db, ...nodeValuesPath(uid, nodeId, dateKey)));
  return snap.exists() ? snap.data().values || {} : {};
}

export function subscribeNodeFieldValues(uid, nodeId, dateKey, cb) {
  return onSnapshot(doc(db, ...nodeValuesPath(uid, nodeId, dateKey)), (snap) => cb(snap.exists() ? snap.data().values || {} : {}));
}

export async function getNodeFieldValueRange(uid, nodeId, startKey, endKey) {
  const ref = collection(db, ...nodeValuesPath(uid, nodeId));
  const q = query(ref, where(documentId(), ">=", startKey), where(documentId(), "<=", endKey), orderBy(documentId()));
  const snap = await getDocs(q);
  const result = {};
  snap.docs.forEach((item) => { result[item.id] = item.data().values || {}; });
  return result;
}
