import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, setDoc, Timestamp, writeBatch } from "firebase/firestore";
import { createServer } from "vite";

const projectId = "demo-focusos";
const password = "FocusOS-backup-rehearsal-2026!";
const suffix = randomUUID();
process.env.VITE_FIREBASE_API_KEY = "demo-api-key";
process.env.VITE_FIREBASE_AUTH_DOMAIN = projectId + ".firebaseapp.com";
process.env.VITE_FIREBASE_PROJECT_ID = projectId;
process.env.VITE_FIREBASE_STORAGE_BUCKET = projectId + ".appspot.com";
process.env.VITE_FIREBASE_MESSAGING_SENDER_ID = "demo-sender";
process.env.VITE_FIREBASE_APP_ID = "demo-app";
process.env.VITE_FIREBASE_EMULATORS = "true";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vite = await createServer({
  configFile: "vite.config.js",
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const [{ auth, db }, manifest, exportApi, restoreApi] = await Promise.all([
    vite.ssrLoadModule("/src/lib/firebase.js"),
    vite.ssrLoadModule("/src/data/exportManifest.js"),
    vite.ssrLoadModule("/src/data/export.js"),
    vite.ssrLoadModule("/src/data/restore.js"),
  ]);
  const { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS } = manifest;
  const { createFocusOSBackup } = exportApi;
  const { inspectFocusOSBackup, restoreFocusOSData } = restoreApi;

  const sourceEmail = "backup-source-" + suffix + "@focusos.test";
  const cleanEmail = "backup-clean-target-" + suffix + "@focusos.test";
  const targetEmail = "backup-merge-target-" + suffix + "@focusos.test";
  const sourceCredential = await createUserWithEmailAndPassword(auth, sourceEmail, password);
  const sourceUid = sourceCredential.user.uid;

  // Seed one representative document in every current and compatibility
  // collection, plus nested Node values/activity and all singleton documents.
  const seed = writeBatch(db);
  for (const collectionName of BACKUP_COLLECTIONS) {
    const id = collectionName === "nodes" ? "node-fixture" : collectionName + "-fixture";
    let data = {
      createdAt: new Timestamp(1700000000, 123456000),
      marker: "fixture:" + collectionName,
      payload: { stable: true, source: collectionName },
      pageId: "pages-fixture",
      pageIds: ["pages-fixture"],
      ...(collectionName === "activity" ? { nodeId: "node-fixture" } : {}),
    };
    if (collectionName === "pages") {
      data = { name: "Backup fixture page", parentId: null, config: { showInNavigation: false }, marker: "fixture:pages" };
    }
    if (collectionName === "nodes") {
      data = { name: "Backup fixture node", moduleKey: "core", parentId: null, path: [], pageId: "pages-fixture", pageIds: ["pages-fixture"], marker: "fixture:nodes" };
    }
    seed.set(doc(db, "users", sourceUid, collectionName, id), data);
  }
  seed.set(doc(db, "users", sourceUid, "nodes", "node-fixture", "values", "value-fixture"), {
    field: "colour", value: "blue", marker: "fixture:node-value",
    history: [{ at: new Timestamp(1700000000, 123456000), plain: { seconds: 12, nanoseconds: 0 } }],
  });
  seed.set(doc(db, "users", sourceUid, "nodes", "node-fixture", "activity", "activity-fixture"), {
    type: "note", value: "Nested Node history", marker: "fixture:node-activity",
  });
  seed.set(doc(db, "users", sourceUid, "profile", "main"), { displayName: "Backup source", locale: "en-IN" });
  seed.set(doc(db, "users", sourceUid, "config", "main"), { language: "en", timezone: "Asia/Kolkata" });
  seed.set(doc(db, "users", sourceUid, "config", "tools"), { defaults: { tasks: "list" } });
  seed.set(doc(db, "users", sourceUid, "pages", "pages-fixture", "values", "2026-12-31"), { values: { score: 8 } });
  await seed.commit();

  const backup = JSON.parse(JSON.stringify(await createFocusOSBackup(sourceUid)));
  const preview = inspectFocusOSBackup(backup);
  const expectedTotal = BACKUP_COLLECTIONS.length + 3 + BACKUP_DOCUMENTS.length;
  assert.equal(backup.version, 5, "export must create a v5 backup");
  assert.equal(preview.totalRecords, expectedTotal, "preview must count all manifest records and nested Node records");
  assert.equal(preview.nodeValues, 1);
  assert.equal(preview.pageDays, 1);
  assert.equal(preview.nodeActivity, 1);
  assert.equal(preview.documentCount, BACKUP_DOCUMENTS.length);
  for (const collectionName of BACKUP_COLLECTIONS) {
    assert.equal(preview.collectionCounts[collectionName], 1, "missing backup family: " + collectionName);
  }
  assert.equal(backup.nodes[0].values[0].marker, "fixture:node-value");
  assert.equal(backup.nodes[0].activity[0].marker, "fixture:node-activity");

  // Legacy v2 preview must clearly disclose that it is a partial inventory.
  const legacyNames = [
    "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
    "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions", "exerciseLogs",
  ];
  const legacyBackup = {
    version: 2,
    exportedAt: new Date().toISOString(),
    profile: null,
    config: null,
  };
  for (const name of legacyNames) legacyBackup[name] = [];
  const legacyPreview = inspectFocusOSBackup(legacyBackup);
  assert.equal(legacyPreview.legacy, true);
  assert.match(legacyPreview.warning, /do not contain all compatibility collections/);

  // First restore into a completely clean disposable account and verify
  // every collection family, every singleton document and all associations.
  await signOut(auth);
  const cleanCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const cleanUid = cleanCredential.user.uid;
  const cleanRestore = await restoreFocusOSData(cleanUid, backup);
  assert.deepEqual(cleanRestore, { restored: expectedTotal, skipped: 0, total: expectedTotal });
  assert.deepEqual((await getDoc(doc(db, "users", cleanUid, "pages", "pages-fixture", "values", "2026-12-31"))).data(), { values: { score: 8 } });
  for (const collectionName of BACKUP_COLLECTIONS) {
    const id = collectionName === "nodes" ? "node-fixture" : collectionName + "-fixture";
    const snapshot = await getDoc(doc(db, "users", cleanUid, collectionName, id));
    assert.equal(snapshot.exists(), true, "clean restore omitted collection family: " + collectionName);
    assert.equal(snapshot.data().marker, "fixture:" + collectionName, "clean restore data mismatch: " + collectionName);
    if (!["pages", "nodes"].includes(collectionName)) {
      assert.equal(snapshot.data().pageId, "pages-fixture", "clean restore lost Page association: " + collectionName);
      assert.ok(snapshot.data().createdAt instanceof Timestamp, "JSON restore must preserve top-level timestamps");
      assert.ok(snapshot.data().createdAt.isEqual(new Timestamp(1700000000, 123456000)));
    }
  }
  assert.equal((await getDoc(doc(db, "users", cleanUid, "nodes", "node-fixture", "values", "value-fixture"))).data().value, "blue");
  assert.equal((await getDoc(doc(db, "users", cleanUid, "nodes", "node-fixture", "activity", "activity-fixture"))).data().value, "Nested Node history");
  assert.equal((await getDoc(doc(db, "users", cleanUid, "profile", "main"))).data().displayName, "Backup source");
  assert.equal((await getDoc(doc(db, "users", cleanUid, "config", "main"))).data().timezone, "Asia/Kolkata");
  assert.deepEqual((await getDoc(doc(db, "users", cleanUid, "config", "tools"))).data().defaults, { tasks: "list" });

  const history = (await getDoc(doc(db, "users", cleanUid, "nodes", "node-fixture", "values", "value-fixture"))).data().history;
  assert.ok(history[0].at instanceof Timestamp, "JSON restore must preserve Firestore timestamps");
  assert.ok(history[0].at.isEqual(new Timestamp(1700000000, 123456000)));
  assert.deepEqual(history[0].plain, { seconds: 12, nanoseconds: 0 });

  // Then restore into a separate account with an existing same-ID Page to
  // prove additive restore does not overwrite user-owned destination data.
  await signOut(auth);
  const targetCredential = await createUserWithEmailAndPassword(auth, targetEmail, password);
  const targetUid = targetCredential.user.uid;
  await setDoc(doc(db, "users", targetUid, "pages", "pages-fixture"), {
    name: "Keep existing target page",
    marker: "existing-target",
  });

  const firstRestore = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(firstRestore, { restored: expectedTotal - 1, skipped: 1, total: expectedTotal });
  for (const collectionName of BACKUP_COLLECTIONS) {
    const id = collectionName === "nodes" ? "node-fixture" : collectionName + "-fixture";
    const snapshot = await getDoc(doc(db, "users", targetUid, collectionName, id));
    assert.equal(snapshot.exists(), true, "restore omitted collection family: " + collectionName);
    if (collectionName === "pages") {
      assert.equal(snapshot.data().marker, "existing-target", "restore must not overwrite an existing document");
    } else {
      assert.equal(snapshot.data().marker, "fixture:" + collectionName, "restored data mismatch: " + collectionName);
    }
  }
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "node-fixture", "values", "value-fixture"))).data().value, "blue");
  assert.equal((await getDoc(doc(db, "users", targetUid, "nodes", "node-fixture", "activity", "activity-fixture"))).data().value, "Nested Node history");
  const restoredActivity = (await getDoc(doc(db, "users", targetUid, "activity", "activity-fixture"))).data();
  assert.equal(restoredActivity.pageId, "pages-fixture");
  assert.deepEqual(restoredActivity.pageIds, ["pages-fixture"]);
  assert.equal(restoredActivity.nodeId, "node-fixture");
  const restoredNode = (await getDoc(doc(db, "users", targetUid, "nodes", "node-fixture"))).data();
  assert.equal(restoredNode.pageId, "pages-fixture");
  assert.deepEqual(restoredNode.pageIds, ["pages-fixture"]);
  assert.equal((await getDoc(doc(db, "users", targetUid, "profile", "main"))).data().displayName, "Backup source");
  assert.equal((await getDoc(doc(db, "users", targetUid, "config", "main"))).data().timezone, "Asia/Kolkata");
  assert.deepEqual((await getDoc(doc(db, "users", targetUid, "config", "tools"))).data().defaults, { tasks: "list" });

  const repeatedRestore = await restoreFocusOSData(targetUid, backup);
  assert.deepEqual(repeatedRestore, { restored: 0, skipped: expectedTotal, total: expectedTotal });
  for (const collectionName of BACKUP_COLLECTIONS) {
    const snapshot = await getDocs(collection(db, "users", targetUid, collectionName));
    assert.equal(snapshot.size, 1, "repeated restore created duplicate records in " + collectionName);
  }

  // Confirm export did not mutate or delete the source account's records.
  await signOut(auth);
  await signInWithEmailAndPassword(auth, sourceEmail, password);
  for (const collectionName of BACKUP_COLLECTIONS) {
    const snapshot = await getDocs(collection(db, "users", sourceUid, collectionName));
    assert.equal(snapshot.size, 1, "source account data changed during restore: " + collectionName);
  }
  assert.equal((await getDoc(doc(db, "users", sourceUid, "nodes", "node-fixture", "values", "value-fixture"))).exists(), true);
  assert.equal((await getDoc(doc(db, "users", sourceUid, "nodes", "node-fixture", "activity", "activity-fixture"))).exists(), true);

  const large = writeBatch(db);
  for (let i = 0; i < 100; i++) {
    large.set(doc(db, "users", sourceUid, "tasks", "task-" + i), { number: i });
    large.set(doc(db, "users", sourceUid, "nodes", "node-fixture", "activity", "entry-" + i), { number: i });
  }
  await large.commit();
  const paged = await createFocusOSBackup(sourceUid);
  for (const rows of [paged.tasks, paged.nodes[0].activity]) {
    assert.equal(rows.length, 101);
    assert.equal(new Set(rows.map(row => row.id)).size, 101);
  }
  console.log("PASS Firestore pagination across task and nested history boundaries");

  // Test concurrent activation on a disposable owner after restore checks.
  const api = await vite.ssrLoadModule("/src/lib/data.js");
  const owner = sourceUid;
  const fixtures = writeBatch(db);
  for (const id of ["first", "second", "legacy"]) {
    fixtures.set(doc(db, "users", owner, "timetables", id), { active: id === "legacy" });
  }
  for (const date of ["2020-01-01", "2026-12-30", "2026-12-31"]) {
    fixtures.set(doc(db, "users", owner, "timetableCompletions", date), { done: true });
    fixtures.set(doc(db, "users", owner, "exerciseLogs", date), { date });
  }
  for (let day = 1; day <= 31; day++) {
    const key = "2026-12-" + String(day).padStart(2, "0");
    fixtures.set(doc(db, "users", owner, "habitLogs", key), { habit: true });
  }
  for (const repeat of ["never", "weekly"]) {
    fixtures.set(doc(db, "users", owner, "reminders", repeat), { date: "2020-01-01", repeat });
  }
  await fixtures.commit();
  for (let offset = 0; offset < 510; offset += 255) {
    const seedSchedules = writeBatch(db);
    for (let i = offset; i < offset + 255; i++) {
      seedSchedules.set(doc(db, "users", owner, "timetables", "idle-" + i), { active: false });
    }
    await seedSchedules.commit();
  }
  await Promise.all(["first", "second"].map((id) => api.setActiveTimetable(owner, id)));
  const all = await getDocs(collection(db, "users", owner, "timetables"));
  const enabled = all.docs.filter((row) => row.data().active);
  assert.equal(enabled.length, 1);
  assert.ok(["first", "second"].includes(enabled[0].id));
  const pointer = doc(db, "users", owner, "meta", "activeTimetable");
  assert.equal((await getDoc(pointer)).data().timetableId, enabled[0].id);
  await assert.rejects(api.updateTimetable(owner, "idle-0", { active: true }), /activation/);
  await api.deleteTimetable(owner, "idle-1");
  assert.equal((await getDoc(pointer)).data().timetableId, enabled[0].id);
  await api.deleteTimetable(owner, enabled[0].id);
  assert.equal((await getDoc(pointer)).exists(), false);
  assert.throws(() => api.subscribeTimetableCompletions(owner, () => {}, null, "2026-12-01", "2026-12-31"), /30 days/);
  console.log("PASS concurrent timetable activation and deletion with 510 inactive schedules");
  async function observe(subscribe) {
    return new Promise((resolve, reject) => {
      const stop = subscribe((value) => { stop(); resolve(value); }, reject);
    });
  }
  const schedules = await observe((cb, fail) => api.subscribeCollection(owner, "timetables", cb, undefined, fail));
  assert.equal(schedules.length, all.size - 2);
  assert.equal(new Set(schedules.map(row => row.id)).size, schedules.length);
  const habits = await observe((cb, fail) => api.subscribeStreakHistory(owner, "2026-12-31", cb, fail));
  assert.equal(Object.keys(habits).length, 31);
  const upcoming = await observe((cb, fail) => api.subscribeUpcomingReminders(owner, "2026-12-31", cb, fail));
  assert.deepEqual(upcoming.map((row) => row.id), ["weekly"]);
  const calendarSeed = writeBatch(db);
  for (const [id, date, repeat] of [
    ["first-day", "2026-12-01", "never"], ["last-day", "2027-01-11", "never"],
    ["later", "2027-01-12", "never"], ["future-cycle", "2028-01-01", "daily"],
    ["within", "2026-12-04", "monthly"],
  ]) calendarSeed.set(doc(db, "users", owner, "reminders", id), { date, repeat });
  await calendarSeed.commit();
  const visible = await observe((cb, fail) =>
    api.subscribeCalendarReminders(owner, "2026-12-01", "2027-01-11", cb, fail));
  assert.deepEqual(visible.map(row => row.id).sort(), ["first-day", "last-day", "weekly", "within"]);
  assert.throws(() => api.subscribeCalendarReminders(owner, "2026-12-01", "2027-01-12", () => {}), /window/);
  console.log("PASS six-week reminder bounds and recurring anchors");
  const daily = await observe((cb, fail) => api.subscribeTimetableCompletions(owner, cb, fail, "2026-12-31"));
  assert.deepEqual(Object.keys(daily), ["2026-12-31"]);
  const chart = await observe((cb, fail) => api.subscribeTimetableCompletions(owner, cb, fail, "2026-12-02", "2026-12-31"));
  assert.deepEqual(Object.keys(chart), ["2026-12-30", "2026-12-31"]);
  const exercise = await observe((cb, fail) => api.subscribeDashboardRows(owner, "exerciseLogs", "2026-12-02", "2026-12-31", cb, fail));
  assert.deepEqual(exercise.map((row) => row.date), ["2026-12-30", "2026-12-31"]);

  console.log("PASS emulator backup/restore rehearsal: all " + BACKUP_COLLECTIONS.length + " collection families, singleton documents, nested Node data, additive restore and repeat restore.");
} finally {
  await signOut((await vite.ssrLoadModule("/src/lib/firebase.js")).auth).catch(() => {});
  await vite.close();
}
