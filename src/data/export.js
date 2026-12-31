import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS } from "./exportManifest.js";

import { encodeValue } from "./backupCodec.js";

function requireSynced(snapshot) {
  if (snapshot.metadata?.fromCache || snapshot.metadata?.hasPendingWrites) {
    throw new Error("Reconnect and wait for changes to sync before exporting again.");
  }
}

function readRecord(snapshot, isNode = false) {
  requireSynced(snapshot);
  const data = snapshot.data();
  // Preserve fields whose names are also used by the backup container.
  const fields = {};
  for (const key of isNode ? ["id", "values", "activity", "$fields"] : ["id", "$fields"]) {
    if (Object.hasOwn(data, key)) {
      fields[key] = data[key];
      delete data[key];
    }
  }
  return { ...data, id: snapshot.id, ...(Object.keys(fields).length ? { $fields: fields } : {}) };
}

async function getUserCollection(uid, name) {
  const snapshot = await getDocs(collection(db, "users", uid, name));
  requireSynced(snapshot);
  return snapshot.docs.map((item) => readRecord(item, name === "nodes"));
}

async function getUserDoc(uid, name, id = "main") {
  const snapshot = await getDoc(doc(db, "users", uid, name, id));
  requireSynced(snapshot);
  return snapshot.exists() ? readRecord(snapshot) : null;
}

async function getNodeSubcollection(uid, nodeId, name) {
  const snapshot = await getDocs(collection(db, "users", uid, "nodes", nodeId, name));
  requireSynced(snapshot);
  return snapshot.docs.map((item) => readRecord(item, name === "nodes"));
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

/** Build the portable v4 backup payload without triggering a browser download. */
export async function createFocusOSBackup(uid) {
  if (!uid) throw new Error("uid is required.");
  const startedAt = new Date().toISOString();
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
  return encodeValue({
    startedAt,
    consistency: "best-effort",
    exportedAt: new Date().toISOString(),
    version: 4,
    ...collections,
    ...documents,
    nodes: nodesWithHistory,
  });
}

/** Export every registered user-owned collection/document family. */
export async function exportFocusOSData(uid) {
  const backup = await createFocusOSBackup(uid);
  downloadJson(`clarityos-backup-${backup.exportedAt.slice(0, 10)}.json`, backup);
}
