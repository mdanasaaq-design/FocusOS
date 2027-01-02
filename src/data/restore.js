import { isValidDateKey } from "../lib/dates.js";
import { bytes, decodeValue, documentBytes } from "./backupCodec.js";
import { doc, runTransaction } from "firebase/firestore";
import { db } from "../lib/firebase";
import { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS } from "./exportManifest.js";

const MAX_RECORDS_PER_TRANSACTION = 100;
const MAX_TRANSACTION_BYTES = 6 * 1024 * 1024;
const LEGACY_V2_COLLECTIONS = [
  "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
  "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions", "exerciseLogs",
];
const LEGACY_V2_DOCUMENTS = [
  { key: "profile", collectionName: "profile", id: "main" },
  { key: "config", collectionName: "config", id: "main" },
];

function assertObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Backup contains an invalid ${label}.`);
  }
  return value;
}

function validateDocumentId(id, label) {
  if (typeof id !== "string" || !id || id !== id.trim() || bytes(id) > 1500 || /^__.*__$/s.test(id) || id.includes("/") || id === "." || id === "..") {
    throw new Error(`Backup contains an invalid document ID for ${label}.`);
  }
  return id;
}

function buildRestoreRecords(backup, uid = "") {
  assertObject(backup, "payload");
  if (![2, 3, 4, 5].includes(backup.version)) {
    throw new Error("Unsupported backup version. Select a ClarityOS version 2, 3, 4 or 5 JSON backup.");
  }
  if (typeof backup.exportedAt !== "string" || !backup.exportedAt) throw new Error("Backup is missing its export timestamp.");

  const collectionNames = backup.version >= 3 ? BACKUP_COLLECTIONS : LEGACY_V2_COLLECTIONS;
  const documentDefinitions = backup.version >= 3 ? BACKUP_DOCUMENTS : LEGACY_V2_DOCUMENTS;
  const records = [];
  const seenPaths = new Set();
  const collectionCounts = Object.fromEntries(collectionNames.map((name) => [name, 0]));
  let nodeValues = 0;
  let nodeActivity = 0;
  let documentCount = 0;

  function add(path, data, label) {
    const pathKey = path.join("/");
    if (seenPaths.has(pathKey)) throw new Error(`Backup contains duplicate data for ${label}.`);
    seenPaths.add(pathKey);
    const decoded = backup.version >= 4 ? decodeValue(data) : data;
    if (backup.version >= 4 && Object.hasOwn(decoded, "$fields")) {
      const fields = assertObject(decoded.$fields, "reserved fields");
      delete decoded.$fields;
      const allowed = path[0] === "nodes" && path.length === 2 ? ["id", "values", "activity", "$fields"] : ["id", "$fields"];
      for (const [key, value] of Object.entries(fields)) {
        if (!allowed.includes(key)) throw new Error("Unexpected reserved field.");
        decoded[key] = value;
      }
    }
    if (path[0] === "pages" && path[2] === "values" && Object.getPrototypeOf(decoded.values) !== Object.prototype) {
      throw new Error("Invalid Page values.");
    }
    records.push({ path, data: decoded, size: documentBytes(uid, path, decoded) });
  }

  for (const collectionName of collectionNames) {
    const items = backup[collectionName];
    if (!Array.isArray(items)) throw new Error(`Backup is missing the ${collectionName} collection.`);
    collectionCounts[collectionName] = items.length;

    for (const item of items) {
      assertObject(item, `${collectionName} record`);
      const id = validateDocumentId(item.id, collectionName);
      if (collectionName === "nodes") {
        if (!Array.isArray(item.values) || !Array.isArray(item.activity)) {
          throw new Error("Backup Node records must include values and activity arrays.");
        }
        const nodeData = { ...item };
        delete nodeData.id;
        delete nodeData.values;
        delete nodeData.activity;
        add(["nodes", id], nodeData, `Node ${id}`);

        for (const value of item.values) {
          assertObject(value, "Node value");
          const valueId = validateDocumentId(value.id, "Node value");
          const valueData = { ...value };
          delete valueData.id;
          add(["nodes", id, "values", valueId], valueData, `Node value ${id}/${valueId}`);
          nodeValues += 1;
        }
        for (const activity of item.activity) {
          assertObject(activity, "Node activity");
          const activityId = validateDocumentId(activity.id, "Node activity");
          const activityData = { ...activity };
          delete activityData.id;
          add(["nodes", id, "activity", activityId], activityData, `Node activity ${id}/${activityId}`);
          nodeActivity += 1;
        }
      } else {
        const data = { ...item };
        delete data.id;
        add([collectionName, id], data, `${collectionName}/${id}`);
      }
    }
  }

  let pageDays = 0;
  if (backup.version === 5) {
    const remaining = new Set(backup.pages.map(page => page.id));
    if (!Array.isArray(backup.pageHistory)) throw new Error("Missing Page history.");
    for (const group of backup.pageHistory) {
      assertObject(group, "Page history");
      if (!remaining.delete(group.pageId) || !Array.isArray(group.days)) throw new Error("Invalid Page history.");
      for (const day of group.days) {
        assertObject(day, "Page day");
        const { id, ...data } = day;
        if (!isValidDateKey(id)) throw new Error("Invalid Page date.");
        assertObject(data.values, "Page values");
        add(["pages", group.pageId, "values", id], data, "Page day");
        pageDays += 1;
      }
    }
    if (remaining.size) throw new Error("Missing Page history.");
  }

  for (const definition of documentDefinitions) {
    if (!Object.prototype.hasOwnProperty.call(backup, definition.key)) {
      throw new Error(`Backup is missing the ${definition.key} document entry.`);
    }
    const item = backup[definition.key];
    if (item === null) continue;
    assertObject(item, `${definition.key} document`);
    if (item.id && item.id !== definition.id) throw new Error(`Backup contains an unexpected ID for ${definition.key}.`);
    const data = { ...item };
    delete data.id;
    add([definition.collectionName, definition.id], data, definition.key);
    documentCount += 1;
  }

  return { version: backup.version, records, collectionCounts, pageDays, nodeValues, nodeActivity, documentCount };
}

export function inspectFocusOSBackup(backup, uid) {
  const { version, records, collectionCounts, pageDays, nodeValues, nodeActivity, documentCount } = buildRestoreRecords(backup, uid);
  return {
    version,
    legacy: version === 2,
    warning: version === 2
      ? "Legacy version 2 backups do not contain all compatibility collections or global Tool defaults. Only records present in this file can be restored."
      : null,
    totalRecords: records.length,
    collectionCounts,
    pageDays,
    nodeValues,
    nodeActivity,
    documentCount,
  };
}

function chunkRecords(records) {
  const encoder = new TextEncoder();
  const chunks = [];
  let current = [];
  let currentBytes = 0;
  for (const record of records) {
    const recordBytes = Math.max(record.size, encoder.encode(JSON.stringify(record.data)).length) + bytes(record.path.join("/")) + 64;
    if (recordBytes > MAX_TRANSACTION_BYTES) throw new Error("A backup record is too large to restore safely.");
    if (current.length && (current.length >= MAX_RECORDS_PER_TRANSACTION || currentBytes + recordBytes > MAX_TRANSACTION_BYTES)) {
      chunks.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(record);
    currentBytes += recordBytes;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

export async function restoreFocusOSData(uid, backup) {
  if (!uid) throw new Error("uid is required.");
  const { records } = buildRestoreRecords(backup, uid);
  const chunks = chunkRecords(records);
  let restored = 0;
  let skipped = 0;

  for (const chunk of chunks) {
    const result = await runTransaction(db, async (transaction) => {
      const refs = chunk.map((record) => doc(db, "users", uid, ...record.path));
      const snapshots = await Promise.all(refs.map((ref) => transaction.get(ref)));
      let chunkRestored = 0;
      let chunkSkipped = 0;
      snapshots.forEach((snapshot, index) => {
        if (snapshot.exists()) chunkSkipped += 1;
        else {
          transaction.set(refs[index], chunk[index].data);
          chunkRestored += 1;
        }
      });
      return { restored: chunkRestored, skipped: chunkSkipped };
    });
    restored += result.restored;
    skipped += result.skipped;
  }
  return { restored, skipped, total: records.length };
}
