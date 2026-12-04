import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { doc, getDoc, writeBatch } from "firebase/firestore";

const projectId = "demo-focusos";
process.env.VITE_FIREBASE_API_KEY = "demo-api-key";
process.env.VITE_FIREBASE_AUTH_DOMAIN = `${projectId}.firebaseapp.com`;
process.env.VITE_FIREBASE_PROJECT_ID = projectId;
process.env.VITE_FIREBASE_STORAGE_BUCKET = `${projectId}.appspot.com`;
process.env.VITE_FIREBASE_MESSAGING_SENDER_ID = "demo-sender";
process.env.VITE_FIREBASE_APP_ID = "demo-app";
process.env.VITE_FIREBASE_EMULATORS = "true";

let auth;
const vite = await createServer({
  configFile: "vite.config.js",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const [{ db, auth: firebaseAuth }, { BACKUP_COLLECTIONS }, { createFocusOSBackup }, restoreApi] = await Promise.all([
    vite.ssrLoadModule("/src/lib/firebase.js"),
    vite.ssrLoadModule("/src/data/exportManifest.js"),
    vite.ssrLoadModule("/src/data/export.js"),
    vite.ssrLoadModule("/src/data/restore.js"),
  ]);
  auth = firebaseAuth;
  const { inspectFocusOSBackup, restoreFocusOSData } = restoreApi;
  const suffix = Date.now();
  const sourceCredential = await createUserWithEmailAndPassword(
    auth,
    `backup-source-${suffix}@focusos.test`,
    "FocusOS-backup-source-2026!"
  );
  const sourceUid = sourceCredential.user.uid;

  // Seed one representative record in every manifest collection and every
  // top-level backup document, plus both Node history subcollections.
  const seed = writeBatch(db);
  for (const collectionName of BACKUP_COLLECTIONS) {
    const id = collectionName === "meta" ? "habitList" : `record-${collectionName}`;
    const data = collectionName === "pages"
      ? { name: "Backup source Page", parentId: null, config: { showInNavigation: false } }
      : collectionName === "nodes"
        ? { name: "Backup source Node", moduleKey: "core", parentId: null, path: [], pageId: "record-pages", pageIds: ["record-pages"] }
        : collectionName === "meta"
          ? { habits: [{ id: "habit-1", name: "Read" }] }
          : collectionName === "activity"
          ? { backupMarker: collectionName, pageId: "record-pages", pageIds: ["record-pages"], nodeId: "record-nodes" }
          : { backupMarker: collectionName };
    seed.set(doc(db, "users", sourceUid, collectionName, id), data);
  }
  seed.set(doc(db, "users", sourceUid, "profile", "main"), { name: "Disposable source" });
  seed.set(doc(db, "users", sourceUid, "config", "main"), { language: "en", timeZone: "Asia/Kolkata" });
  seed.set(doc(db, "users", sourceUid, "config", "tools"), { defaults: { tasks: "list" } });
  seed.set(doc(db, "users", sourceUid, "nodes", "record-nodes", "values", "2026-12-04"), { value: true });
  seed.set(doc(db, "users", sourceUid, "nodes", "record-nodes", "activity", "node-event-1"), { type: "updated", message: "History survives" });
  await seed.commit();

  const backup = await createFocusOSBackup(sourceUid);
  const preview = inspectFocusOSBackup(backup);
  assert.equal((await getDoc(doc(db, "users", sourceUid, "pages", "record-pages"))).data().name, "Backup source Page");
  assert.equal(backup.version, 3);
  assert.equal(preview.collectionCounts.pages, 1);
  assert.equal(preview.collectionCounts.nodes, 1);
  assert.equal(preview.nodeValues, 1);
  assert.equal(preview.nodeActivity, 1);
  assert.equal(preview.documentCount, 3);
  assert.equal(preview.totalRecords, BACKUP_COLLECTIONS.length + 3 + 2);

  // A second disposable Auth account represents a clean restore destination,
  // except for one conflicting document that must remain untouched.
  await signOut(auth);
  const targetCredential = await createUserWithEmailAndPassword(
    auth,
    `backup-target-${suffix}@focusos.test`,
    "FocusOS-backup-target-2026!"
  );
  const targetUid = targetCredential.user.uid;
  const conflictRef = doc(db, "users", targetUid, "pages", "record-pages");
  const conflictBatch = writeBatch(db);
  conflictBatch.set(conflictRef, { name: "Target's existing Page", preserved: true });
  await conflictBatch.commit();

  const firstRestore = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(firstRestore, {
    restored: preview.totalRecords - 1,
    skipped: 1,
    total: preview.totalRecords,
  });
  assert.deepEqual((await getDoc(conflictRef)).data(), {
    name: "Target's existing Page",
    preserved: true,
  });
  const restoredActivity = (await getDoc(doc(db, "users", targetUid, "activity", "record-activity"))).data();
  assert.equal(restoredActivity.backupMarker, "activity");
  assert.deepEqual(restoredActivity.pageIds, ["record-pages"]);
  assert.equal(restoredActivity.nodeId, "record-nodes");
  const restoredNode = (await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes"))).data();
  assert.equal(restoredNode.pageId, "record-pages");
  assert.deepEqual(restoredNode.pageIds, ["record-pages"]);
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes", "values", "2026-12-04"))).data().value, true);
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes", "activity", "node-event-1"))).data().message, "History survives");
  assert.equal((await getDoc(doc(db, "users", targetUid, "profile", "main"))).data().name, "Disposable source");
  assert.equal((await getDoc(doc(db, "users", targetUid, "config", "tools"))).data().defaults.tasks, "list");

  const repeatedRestore = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(repeatedRestore, {
    restored: 0,
    skipped: preview.totalRecords,
    total: preview.totalRecords,
  });

  const legacyV2 = {
    version: 2,
    exportedAt: new Date().toISOString(),
    pages: [], activity: [], nodes: [], capabilities: [], reminders: [],
    timetables: [], timetableCompletions: [], deadlines: [], habits: [],
    habitLogs: [], pomodoroSessions: [], exerciseLogs: [],
    profile: null,
    config: null,
  };
  const legacyPreview = inspectFocusOSBackup(legacyV2);
  assert.equal(legacyPreview.legacy, true);
  assert.match(legacyPreview.warning, /do not contain all compatibility collections/);

  // The authenticated target must not be able to read the source account.
  await assert.rejects(
    () => getDoc(doc(db, "users", sourceUid, "profile", "main")),
    (error) => error.code === "permission-denied"
  );

  console.log("PASS authenticated emulator backup/restore rehearsal: complete v3 inventory, nested Node history, v2 warning, additive restore, conflict preservation, repeat restore and owner isolation.");
} finally {
  if (auth) await deleteApp(auth.app);
  await vite.close();
}
