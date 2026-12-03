import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { doc, getDoc, setDoc } from "firebase/firestore";

const projectId = "demo-focusos";
const password = "FocusOS-backup-restore-emulator-2026!";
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
  const [{ auth, db }, exportApi, restoreApi] = await Promise.all([
    vite.ssrLoadModule("/src/lib/firebase.js"),
    vite.ssrLoadModule("/src/data/export.js"),
    vite.ssrLoadModule("/src/data/restore.js"),
  ]);
  firebaseAuth = auth;

  const suffix = Date.now();
  const sourceEmail = `backup-source-${suffix}@focusos.test`;
  const destinationEmail = `backup-destination-${suffix}@focusos.test`;
  const sourceCredential = await createUserWithEmailAndPassword(auth, sourceEmail, password);
  const sourceUid = sourceCredential.user.uid;
  await signOut(auth);
  const destinationCredential = await createUserWithEmailAndPassword(auth, destinationEmail, password);
  const destinationUid = destinationCredential.user.uid;

  // The destination already owns a same-ID record. Restore must skip it.
  await setDoc(doc(db, "users", destinationUid, "pages", "shared-page"), {
    name: "Keep destination version",
    parentId: null,
    order: 9,
    config: {},
  });

  await signOut(auth);
  await signInWithEmailAndPassword(auth, sourceEmail, password);
  await setDoc(doc(db, "users", sourceUid, "pages", "shared-page"), {
    name: "Source shared page",
    parentId: null,
    order: 1,
    config: {},
  });
  await setDoc(doc(db, "users", sourceUid, "pages", "source-only-page"), {
    name: "Source-only page",
    parentId: null,
    order: 2,
    config: {},
  });
  await setDoc(doc(db, "users", sourceUid, "activity", "activity-1"), {
    title: "Source activity",
    pageId: "source-only-page",
  });
  await setDoc(doc(db, "users", sourceUid, "nodes", "node-1"), {
    name: "Source node",
    parentId: null,
    path: [],
    pageId: "source-only-page",
    pageIds: ["source-only-page"],
  });
  await setDoc(doc(db, "users", sourceUid, "nodes", "node-1", "values", "value-1"), {
    field: "color",
    value: "blue",
  });
  await setDoc(doc(db, "users", sourceUid, "nodes", "node-1", "activity", "node-event-1"), {
    title: "Node history",
  });
  await setDoc(doc(db, "users", sourceUid, "tasks", "task-1"), {
    title: "Source task",
    completed: false,
  });
  await setDoc(doc(db, "users", sourceUid, "profile", "main"), {
    displayName: "Source profile",
  });
  await setDoc(doc(db, "users", sourceUid, "config", "main"), {
    language: "en",
  });
  await setDoc(doc(db, "users", sourceUid, "config", "tools"), {
    defaults: { tasks: "list" },
  });

  const backup = await exportApi.createFocusOSBackup(sourceUid);
  assert.equal(backup.version, 3);
  assert.equal(backup.pages.length, 2);
  assert.equal(backup.nodes[0].values.length, 1);
  assert.equal(backup.nodes[0].activity.length, 1);

  await signOut(auth);
  await signInWithEmailAndPassword(auth, destinationEmail, password);
  const restored = await restoreApi.restoreFocusOSData(destinationUid, backup);
  assert.deepEqual(restored, { restored: 9, skipped: 1, total: 10 });

  assert.equal((await getDoc(doc(db, "users", destinationUid, "pages", "shared-page"))).data().name, "Keep destination version");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "pages", "source-only-page"))).data().name, "Source-only page");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "activity", "activity-1"))).data().title, "Source activity");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "nodes", "node-1"))).data().name, "Source node");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "nodes", "node-1", "values", "value-1"))).data().value, "blue");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "nodes", "node-1", "activity", "node-event-1"))).data().title, "Node history");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "tasks", "task-1"))).data().title, "Source task");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "profile", "main"))).data().displayName, "Source profile");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "config", "main"))).data().language, "en");
  assert.equal((await getDoc(doc(db, "users", destinationUid, "config", "tools"))).data().defaults.tasks, "list");

  const repeated = await restoreApi.restoreFocusOSData(destinationUid, backup);
  assert.deepEqual(repeated, { restored: 0, skipped: 10, total: 10 });

  await assert.rejects(
    () => getDoc(doc(db, "users", sourceUid, "pages", "source-only-page")),
    (error) => error.code === "permission-denied",
    "the destination account must not read the source account's documents"
  );

  await signOut(auth);
  await signInWithEmailAndPassword(auth, sourceEmail, password);
  assert.equal((await getDoc(doc(db, "users", sourceUid, "pages", "source-only-page"))).data().name, "Source-only page");
  assert.equal((await getDoc(doc(db, "users", sourceUid, "nodes", "node-1", "values", "value-1"))).data().value, "blue");

  console.log("PASS Firestore emulator backup restore across separate Auth accounts; existing records preserved, Node subcollections restored, repeat restore idempotent, and owner isolation enforced.");
} finally {
  if (firebaseAuth) await deleteApp(firebaseAuth.app);
  await vite.close();
}

process.exit(0);
