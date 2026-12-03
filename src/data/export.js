import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS } from "./exportManifest.js";

async function getUserCollection(uid, name) {
  const snapshot = await getDocs(collection(db, "users", uid, name));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

async function getUserDoc(uid, name, id = "main") {
  const snapshot = await getDoc(doc(db, "users", uid, name, id));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

async function getNodeSubcollection(uid, nodeId, name) {
  const snapshot = await getDocs(collection(db, "users", uid, "nodes", nodeId, name));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Build the portable v3 backup payload without triggering a browser download.
 * Keeping serialization separate makes the exact exported structure testable
 * and gives the restore path a single versioned contract.
 */
export async function createFocusOSBackup(uid) {
  if (!uid) throw new Error("uid is required.");

  const [collectionEntries, documentEntries] = await Promise.all([
    Promise.all(BACKUP_COLLECTIONS.map(async (name) => [name, await getUserCollection(uid, name)])),
    Promise.all(BACKUP_DOCUMENTS.map(async ({ key, collectionName, id }) => [key, await getUserDoc(uid, collectionName, id)])),
  ]);
  const collections = Object.fromEntries(collectionEntries);
  const documents = Object.fromEntries(documentEntries);

  const nodesWithHistory = await Promise.all(
    (collections.nodes || []).map(async (node) => {
      const [values, nodeActivity] = await Promise.all([
        getNodeSubcollection(uid, node.id, "values"),
        getNodeSubcollection(uid, node.id, "activity"),
      ]);
      return { ...node, values, activity: nodeActivity };
    }),
  );

  return {
    exportedAt: new Date().toISOString(),
    version: 3,
    ...collections,
    ...documents,
    nodes: nodesWithHistory,
  };
}

/**
 * Export every registered user-owned collection/document family.
 * The manifest is intentionally explicit and tested so adding a data family
 * requires updating the backup contract in the same change.
 */
export async function exportFocusOSData(uid) {
  const backup = await createFocusOSBackup(uid);
  downloadJson(`focusos-backup-${backup.exportedAt.slice(0, 10)}.json`, backup);
}
