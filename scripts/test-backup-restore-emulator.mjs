import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { collection, doc, getDoc, getDocs, runTransaction, setDoc } from "firebase/firestore";

const projectId = "demo-focusos";
process.env.VITE_FIREBASE_API_KEY = "demo-api-key";
process.env.VITE_FIREBASE_AUTH_DOMAIN = `${projectId}.firebaseapp.com`;
process.env.VITE_FIREBASE_PROJECT_ID = projectId;
process.env.VITE_FIREBASE_STORAGE_BUCKET = `${projectId}.appspot.com`;
process.env.VITE_FIREBASE_MESSAGING_SENDER_ID = "demo-sender";
process.env.VITE_FIREBASE_APP_ID = "demo-app";
process.env.VITE_FIREBASE_EMULATORS = "true";

let firebaseAuth;
const vite = await createServer({
  configFile: "vite.config.js",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const [{ auth, db }, { createFocusOSBackup }, { inspectFocusOSBackup, restoreFocusOSData }, { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS }] =
    await Promise.all([
      vite.ssrLoadModule("/src/lib/firebase.js"),
      vite.ssrLoadModule("/src/data/export.js"),
      vite.ssrLoadModule("/src/data/restore.js"),
      vite.ssrLoadModule("/src/data/exportManifest.js"),
    ]);
  firebaseAuth = auth;

  async function createDisposableUser(label) {
    const email = `backup-${label}-${Date.now()}-${Math.random().toString(16).slice(2)}@focusos.test`;
    const credential = await createUserWithEmailAndPassword(auth, email, "FocusOS-backup-emulator-2026!");
    return { uid: credential.user.uid, email };
  }
  async function signIn(user) {
    await signInWithEmailAndPassword(auth, user.email, "FocusOS-backup-emulator-2026!");
  }

  const sourceUser = await createDisposableUser("source");
  const targetUser = await createDisposableUser("target");
  const sourceUid = sourceUser.uid;
  const targetUid = targetUser.uid;
  await signIn(sourceUser);
  const sourcePageId = "record-pages";

  for (const name of BACKUP_COLLECTIONS) {
    const id = name === "pages" ? sourcePageId : `record-${name}`;
    const ref = doc(db, "users", sourceUid, name, id);
    if (name === "nodes") {
      await setDoc(ref, { name: "Nested source node", moduleKey: "core", parentId: null, path: [], pageId: sourcePageId, pageIds: [sourcePageId], marker: "source-nodes", preserved: true });
      await setDoc(doc(db, "users", sourceUid, "nodes", id, "values", "value-color"), { field: "color", value: "blue" });
      await setDoc(doc(db, "users", sourceUid, "nodes", id, "activity", "event-created"), { type: "created", note: "Node history survives backup" });
    } else {
      await setDoc(ref, {
        family: name,
        marker: `source-${name}`,
        ...(name === "activity" ? { pageId: sourcePageId, pageIds: [sourcePageId] } : {}),
        preserved: true,
      });
    }
  }
  for (const definition of BACKUP_DOCUMENTS) {
    await setDoc(doc(db, "users", sourceUid, definition.collectionName, definition.id), {
      marker: `source-${definition.key}`,
      preserved: true,
    });
  }

  const backup = await createFocusOSBackup(sourceUid);
  const preview = inspectFocusOSBackup(backup);
  assert.equal(backup.version, 3);
  assert.equal(preview.totalRecords, BACKUP_COLLECTIONS.length + 2 + BACKUP_DOCUMENTS.length);
  assert.equal(preview.nodeValues, 1);
  assert.equal(preview.nodeActivity, 1);
  assert.equal(preview.documentCount, BACKUP_DOCUMENTS.length);
  for (const name of BACKUP_COLLECTIONS) assert.equal(preview.collectionCounts[name], 1, `missing ${name} in export`);

  await signIn(targetUser);
  const restored = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(restored, { restored: preview.totalRecords, skipped: 0, total: preview.totalRecords });

  for (const name of BACKUP_COLLECTIONS) {
    const id = name === "pages" ? sourcePageId : `record-${name}`;
    const snapshot = await getDoc(doc(db, "users", targetUid, name, id));
    assert.equal(snapshot.exists(), true, `restore omitted ${name}/${id}`);
    assert.equal(snapshot.data().preserved, true);
    assert.equal(snapshot.data().marker, `source-${name}`);
  }
  const restoredNode = (await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes"))).data();
  assert.equal(restoredNode.pageId, sourcePageId);
  assert.deepEqual(restoredNode.pageIds, [sourcePageId]);
  const restoredActivity = (await getDoc(doc(db, "users", targetUid, "activity", "record-activity"))).data();
  assert.equal(restoredActivity.pageId, sourcePageId);
  assert.deepEqual(restoredActivity.pageIds, [sourcePageId]);
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes", "values", "value-color"))).data().value, "blue");
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "record-nodes", "activity", "event-created"))).data().note, "Node history survives backup");
  for (const definition of BACKUP_DOCUMENTS) {
    const snapshot = await getDoc(doc(db, "users", targetUid, definition.collectionName, definition.id));
    assert.equal(snapshot.data().marker, `source-${definition.key}`);
  }

  await setDoc(doc(db, "users", targetUid, "pages", sourcePageId), { marker: "target-local-edit" }, { merge: true });
  const repeated = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(repeated, { restored: 0, skipped: preview.totalRecords, total: preview.totalRecords });
  assert.equal((await getDoc(doc(db, "users", targetUid, "pages", sourcePageId))).data().marker, "target-local-edit", "repeat restore must not overwrite a local edit");
  for (const name of BACKUP_COLLECTIONS) {
    const snapshot = await getDocs(collection(db, "users", targetUid, name));
    assert.equal(snapshot.size, 1, `repeat restore duplicated ${name} records`);
  }
  await signIn(sourceUser);
  assert.equal((await getDoc(doc(db, "users", sourceUid, "pages", sourcePageId))).data().marker, "source-pages");

  const v2Collections = [
    "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
    "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions", "exerciseLogs",
  ];
  const legacyV2 = {
    version: 2,
    exportedAt: new Date().toISOString(),
    ...Object.fromEntries(v2Collections.map((name) => [name, []])),
    profile: { id: "main", marker: "legacy-profile" },
    config: { id: "main", marker: "legacy-config" },
  };
  const v2Preview = inspectFocusOSBackup(legacyV2);
  assert.equal(v2Preview.legacy, true);
  assert.match(v2Preview.warning, /do not contain all compatibility collections or global Tool defaults/);
  const v2User = await createDisposableUser("v2");
  const v2Uid = v2User.uid;
  assert.deepEqual(await restoreFocusOSData(v2Uid, legacyV2), { restored: 2, skipped: 0, total: 2 });
  assert.equal((await getDoc(doc(db, "users", v2Uid, "profile", "main"))).data().marker, "legacy-profile");

  const retryUser = await createDisposableUser("retry");
  const retryUid = retryUser.uid;
  const retryBackup = {
    version: 3,
    exportedAt: new Date().toISOString(),
    ...Object.fromEntries(BACKUP_COLLECTIONS.map((name) => [name, []])),
    ...Object.fromEntries(BACKUP_DOCUMENTS.map(({ key }) => [key, null])),
    activity: Array.from({ length: 101 }, (_, index) => ({ id: `retry-${index}`, marker: index })),
  };
  let transactionCount = 0;
  await assert.rejects(
    () => restoreFocusOSData(retryUid, retryBackup, {
      transactionRunner: async (...args) => {
        transactionCount += 1;
        if (transactionCount === 2) throw new Error("Injected second-chunk failure after first Firestore transaction");
        return runTransaction(...args);
      },
    }),
    /Injected second-chunk failure/
  );
  const partial = await getDocs(collection(db, "users", retryUid, "activity"));
  assert.equal(partial.size, 100, "first Firestore transaction must remain committed after later chunk failure");
  const retryResult = await restoreFocusOSData(retryUid, retryBackup);
  assert.deepEqual(retryResult, { restored: 1, skipped: 100, total: 101 });
  const complete = await getDocs(collection(db, "users", retryUid, "activity"));
  assert.equal(complete.size, 101);
  assert.equal((await getDoc(doc(db, "users", retryUid, "activity", "retry-100"))).data().marker, 100);

  assert.throws(() => inspectFocusOSBackup({ ...backup, version: 1 }), /Unsupported backup version/);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pages: null }), /missing the pages collection/);
  const duplicatePage = { ...backup, pages: [...backup.pages, backup.pages[0]] };
  assert.throws(() => inspectFocusOSBackup(duplicatePage), /duplicate data/);

  console.log("PASS Firestore emulator backup rehearsal: v3 inventory, nested Node history, preview, additive restore, repeat restore, v2 warning, validation, and real-transaction partial failure/retry.");
} finally {
  if (firebaseAuth) await deleteApp(firebaseAuth.app);
  await vite.close();
}
process.exit(0);
