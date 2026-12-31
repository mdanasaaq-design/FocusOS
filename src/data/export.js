import { collection, doc, documentId, getDoc, getDocs, limit, orderBy, query, startAfter } from "firebase/firestore";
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

const PAGE_SIZE = 100;
const NODE_BATCH_SIZE = 4;

async function readCollection(ref, isNode = false) {
  const records = [];
  let cursor;
  while (true) {
    const page = await getDocs(query(ref, orderBy(documentId()),
      ...(cursor ? [startAfter(cursor)] : []), limit(PAGE_SIZE)));
    requireSynced(page);
    for (const item of page.docs) records.push(readRecord(item, isNode));
    if (page.size < PAGE_SIZE) return records;
    cursor = page.docs.at(-1);
  }
}

async function getUserDoc(uid, name, id = "main") {
  const snapshot = await getDoc(doc(db, "users", uid, name, id));
  requireSynced(snapshot);
  return snapshot.exists() ? readRecord(snapshot) : null;
}

async function readHistory(uid, family, nodes) {
  const result = [];
  for (let i = 0; i < nodes.length; i += NODE_BATCH_SIZE) {
    const batch = nodes.slice(i, i + NODE_BATCH_SIZE);
    result.push(...await Promise.all(batch.map(async node => {
      const path = ["users", uid, family, node.id];
      if (family === "pages") {
        return { pageId: node.id, days: await readCollection(collection(db, ...path, "values")) };
      }
      const [values, activity] = await Promise.all([
        readCollection(collection(db, ...path, "values")),
        readCollection(collection(db, ...path, "activity")),
      ]);
      return { ...node, values, activity };
    })));
  }
  return result;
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

/** Build the portable v5 backup payload without triggering a browser download. */
export async function createFocusOSBackup(uid) {
  if (!uid) throw new Error("uid is required.");
  const startedAt = new Date().toISOString();
  const [collectionEntries, documentEntries] = await Promise.all([
    Promise.all(BACKUP_COLLECTIONS.map(async (name) => [name, await readCollection(collection(db, "users", uid, name), name === "nodes")])),
    Promise.all(BACKUP_DOCUMENTS.map(async ({ key, collectionName, id }) => [key, await getUserDoc(uid, collectionName, id)])),
  ]);
  const collections = Object.fromEntries(collectionEntries);
  const documents = Object.fromEntries(documentEntries);
  const nodesWithHistory = await readHistory(uid, "nodes", collections.nodes);
  return encodeValue({
    startedAt,
    consistency: "best-effort",
    exportedAt: new Date().toISOString(),
    version: 5,
    pageHistory: await readHistory(uid, "pages", collections.pages),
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
