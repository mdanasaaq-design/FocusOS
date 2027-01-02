import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { writeBatch, deleteDoc, doc, getDoc, getDocs, setDoc, collection, query, where } from "firebase/firestore";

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
  const [{ auth, db }, pagesApi, nodesApi, activityApi, toolRegistry] = await Promise.all([
    vite.ssrLoadModule("/src/lib/firebase.js"),
    vite.ssrLoadModule("/src/data/pages.js"),
    vite.ssrLoadModule("/src/data/nodes.js"),
    vite.ssrLoadModule("/src/data/capabilityActivity.js"),
    vite.ssrLoadModule("/src/tools/registry.js"),
  ]);
  firebaseAuth = auth;
  const credential = await createUserWithEmailAndPassword(
    auth,
    `shared-records-${Date.now()}@focusos.test`,
    "FocusOS-shared-records-2026!"
  );
  const uid = credential.user.uid;
  const { addPage, reparentPage, updatePage } = pagesApi;
  const { addNode, getNode, reparentNode } = nodesApi;
  const { addCapabilityActivity, updateCapabilityActivity, subscribeCapabilityActivity } = activityApi;
  const { createToolViewPlacement, resolveToolViewConfig } = toolRegistry;

  const { updateToolGlobalConfig, normalizeUserToolSettings } = await vite.ssrLoadModule("/src/data/toolSettings.js");
  const initialDefaults = normalizeUserToolSettings().focus;
  const changedDefaults = { ...initialDefaults, focusMinutes: 44 };
  await assert.rejects(updateToolGlobalConfig(uid, "focus", changedDefaults), /Wait for/);
  await updateToolGlobalConfig(uid, "focus", changedDefaults, initialDefaults);
  await updateToolGlobalConfig(uid, "focus", changedDefaults, initialDefaults);
  await assert.rejects(updateToolGlobalConfig(uid, "focus", { ...initialDefaults, breakMinutes: 9 }, initialDefaults), /changed elsewhere/);
  const savedDefaults = await getDoc(doc(db, "users", uid, "config", "tools"));
  assert.equal(savedDefaults.data().global.focus.focusMinutes, 44);
  console.log("PASS tool defaults require hydration and reject stale edits");

  const pageA = await addPage(uid, { name: "Shared view A" });
  const pageB = await addPage(uid, { name: "Shared view B" });
  const containerPage = await addPage(uid, { name: "Page container" });
  const nodeRoot = await addNode(uid, { moduleKey: "core", name: "Independent Node root", pageId: pageA.id });
  const nodeChild = await addNode(uid, { moduleKey: "core", name: "Independent Node child", parentId: nodeRoot.id, pageId: pageA.id });

  const placementA = createToolViewPlacement({
    id: "tasks-view-a",
    toolKey: "tasks",
    viewKey: "default",
    config: { statusFilter: "all", groupBy: "priority", showDueDate: false, showPriority: true },
  });
  const placementB = createToolViewPlacement({
    id: "tasks-view-b",
    toolKey: "tasks",
    viewKey: "default",
    config: { statusFilter: "open", sortBy: "title", layout: "compact", showDueDate: true, showPriority: false },
  });
  const initialPage = (await getDoc(doc(db, "users", uid, "pages", pageA.id))).data();
  await updatePage(uid, pageA.id, {
    config: { ...initialPage.config, toolViews: [placementA, placementB] },
  });
  const savedPage = (await getDoc(doc(db, "users", uid, "pages", pageA.id))).data();
  assert.equal(savedPage.config.toolViews.length, 2);
  assert.deepEqual(savedPage.config.toolViews.map((placement) => placement.id), ["tasks-view-a", "tasks-view-b"]);
  assert.deepEqual(savedPage.config.toolViews[0].config, placementA.config);
  assert.deepEqual(savedPage.config.toolViews[1].config, placementB.config);

  const resolvedA = resolveToolViewConfig("tasks", "default", {}, savedPage.config.toolViews[0].config);
  const resolvedB = resolveToolViewConfig("tasks", "default", {}, savedPage.config.toolViews[1].config);
  const resolvedStandalone = resolveToolViewConfig("tasks", "standalone", {}, {});
  assert.equal(resolvedA.statusFilter, "all");
  assert.equal(resolvedA.showDueDate, false);
  assert.equal(resolvedB.statusFilter, "open");
  assert.equal(resolvedB.showDueDate, true);
  assert.equal(resolvedB.layout, "compact");
  assert.equal(resolvedStandalone.recordScope, "all");
  assert.equal(resolvedA.recordScope, "associated");

  const observed = { pageA: [], pageB: [], standalone: [] };
  // The Java emulator may fail framing a write while adding listen targets.
  // Observe both Page queries and the standalone query before the first write.
  const initial = { pageA: 0, pageB: 0, standalone: 0 };
  const stops = [
    subscribeCapabilityActivity(uid, { pageId: pageA.id, capabilities: ["tasks"], limit: 0 }, (items) => { initial.pageA += 1; observed.pageA = items; }),
    subscribeCapabilityActivity(uid, { pageId: pageB.id, capabilities: ["tasks"], limit: 0 }, (items) => { initial.pageB += 1; observed.pageB = items; }),
    subscribeCapabilityActivity(uid, { capabilities: ["tasks"], limit: 0 }, (items) => { initial.standalone += 1; observed.standalone = items; }),
  ];
  async function waitFor(predicate, label) {
    const started = Date.now();
    while (Date.now() - started < 8000) {
      if (predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`Timed out waiting for ${label}.`);
  }

  await waitFor(() => initial.pageA >= 1 && initial.pageB >= 1 && initial.standalone >= 1, "three complete activity views");
  const sharedTask = await addCapabilityActivity(uid, {
    pageId: pageA.id,
    pageIds: [pageA.id, pageB.id],
    capability: "tasks",
    type: "task",
    title: "Shared task original",
    date: "2026-12-04",
    dueDate: "2026-12-05",
    priority: "normal",
    status: "open",
  });
  await waitFor(() => observed.pageA.some((item) => item.id === sharedTask.id), "Page A shared task");
  await waitFor(() => observed.pageB.some((item) => item.id === sharedTask.id), "Page B shared task");
  await waitFor(() => observed.standalone.some((item) => item.id === sharedTask.id), "standalone shared task");
  for (const surface of ["pageA", "pageB", "standalone"]) {
    assert.equal(observed[surface].filter((item) => item.id === sharedTask.id).length, 1, `${surface} must expose one stable record`);
  }

  const { saveTaskRevision } = activityApi;
  await assert.rejects(activityApi.createActivityOnce(uid, "detached-task", {
    title: "Invalid link", type: "task", pageIds: ["missing"],
  }), /unavailable/);
  assert.equal((await getDoc(doc(db, "users", uid, "activity", "detached-task"))).exists(), false);
  const original = (await getDoc(sharedTask)).data();
  const taskEdit = { ...original, title: "Shared task edited", priority: "high" };
  await saveTaskRevision(uid, sharedTask.id, "details", original, taskEdit);
  await saveTaskRevision(uid, sharedTask.id, "details", original, taskEdit);
  await assert.rejects(saveTaskRevision(uid, sharedTask.id, "details", original,
    { ...original, title: "Conflicting draft" }), /changed elsewhere/);
  await assert.rejects(saveTaskRevision(uid, sharedTask.id, "links", original,
    { pageId: "missing", pageIds: ["missing"] }), /unavailable/);
  assert.deepEqual((await getDoc(sharedTask)).data().pageIds, original.pageIds);
  console.log("PASS shared task retry, competing edits and missing Page rejection");
  await waitFor(() => ["pageA", "pageB", "standalone"].every((surface) =>
    observed[surface].some((item) => item.id === sharedTask.id && item.title === "Shared task edited" && item.priority === "high")
  ), "edited shared task in all views");

  const unassociatedTask = await addCapabilityActivity(uid, {
    pageId: null,
    pageIds: [],
    capability: "tasks",
    type: "task",
    title: "General unassociated task",
    date: "2026-12-04",
    dueDate: "2026-12-06",
    priority: "low",
    status: "open",
  });
  await waitFor(() => observed.standalone.some((item) => item.id === unassociatedTask.id), "unassociated task in standalone view");
  assert.equal(observed.pageA.some((item) => item.id === unassociatedTask.id), false);
  assert.equal(observed.pageB.some((item) => item.id === unassociatedTask.id), false);

  // Changing one placement must not mutate the other placement or shared data.
  const changedPlacementA = createToolViewPlacement({
    ...savedPage.config.toolViews[0],
    config: { ...savedPage.config.toolViews[0].config, statusFilter: "completed", showDueDate: true },
  });
  await updatePage(uid, pageA.id, {
    config: { ...savedPage.config, toolViews: [changedPlacementA, savedPage.config.toolViews[1]] },
  });
  const updatedPage = (await getDoc(doc(db, "users", uid, "pages", pageA.id))).data();
  assert.equal(updatedPage.config.toolViews[0].config.statusFilter, "completed");
  assert.equal(updatedPage.config.toolViews[0].config.showDueDate, true);
  assert.deepEqual(updatedPage.config.toolViews[1].config, placementB.config);
  assert.equal((await getDoc(doc(db, "users", uid, "activity", sharedTask.id))).data().title, "Shared task edited");

  // Reparenting a Page must not rewrite the Node hierarchy or record associations.
  await reparentPage(uid, pageA.id, containerPage.id);
  const movedPage = (await getDoc(doc(db, "users", uid, "pages", pageA.id))).data();
  const preservedTask = (await getDoc(doc(db, "users", uid, "activity", sharedTask.id))).data();
  const preservedNode = await getNode(uid, nodeChild.id);
  assert.equal(movedPage.parentId, containerPage.id);
  assert.deepEqual(preservedTask.pageIds, [pageA.id, pageB.id]);
  assert.equal(preservedTask.pageId, pageA.id);
  assert.equal(preservedNode.parentId, nodeRoot.id);
  assert.deepEqual(preservedNode.path, [nodeRoot.id]);
  assert.equal(preservedNode.pageId, pageA.id);

  stops.forEach((stop) => stop());

  const migration = await vite.ssrLoadModule("/src/data/legacyMigration.js");
  await setDoc(doc(db, "users", uid, "meta", "habitList"), { habits: [{ id: "walk", name: "Walk" }] });
  await setDoc(doc(db, "users", uid, "habitLogs", "2026-12-01"), { walk: true });
  await Promise.all([pageA.id, pageB.id].map(id => migration.migrateHabits(uid, id)));
  const imported = await getDocs(query(collection(db, "users", uid, "activity"), where("capability", "==", "habits")));
  assert.equal(imported.size, 2);
  for (const record of imported.docs) assert.deepEqual(record.data().pageIds.sort(), [pageA.id, pageB.id].sort());
  const habit = imported.docs.find(record => record.data().type === "habit");
  await updateCapabilityActivity(uid, habit.id, { title: "Edited walk", status: "archived" });
  await migration.migrateHabits(uid, containerPage.id);
  const edited = (await getDoc(habit.ref)).data();
  assert.equal(edited.title, "Edited walk");
  assert.equal(edited.status, "archived");
  assert.equal(edited.pageIds.length, 3);
  assert.equal((await migration.getLegacyCounts(uid, pageA.id)).habitsImported, true);

  for (const family of ["tasks", "pomodoroSessions", "exerciseLogs", "weightLogs"]) {
    await setDoc(doc(db, "users", uid, family, "2027-01-01"), { title: "Legacy", weightKg: 63 });
  }
  for (const migrate of [migration.migrateTasks, migration.migratePomodoro, migration.migrateExerciseAndWeight]) {
    await Promise.all([pageA.id, pageB.id].map(id => migrate(uid, id)));
  }
  const migrated = await getDocs(query(collection(db, "users", uid, "activity"),
    where("metadata.migratedFrom", "in", ["tasks", "pomodoroSessions", "exerciseLogs", "weightLogs"])));
  assert.equal(migrated.size, 4);
  for (const record of migrated.docs) assert.deepEqual(record.data().pageIds.sort(), [pageA.id, pageB.id].sort());
  console.log("PASS concurrent imports share task, Pomodoro, workout and weight records");

  const recurring = await addCapabilityActivity(uid, {
    title: "Daily", type: "task", capability: "tasks", status: "open",
    dueDate: "2026-12-31", metadata: { recurrence: "daily" }, pageIds: [pageA.id, pageB.id],
  });
  const complete = () => activityApi.setTaskCompletion(uid, recurring.id, "2026-12-31", "America/New_York");
  await Promise.all([complete(), complete()]);
  await activityApi.setTaskCompletion(uid, recurring.id, null, "America/New_York");
  await complete();
  const successors = await getDocs(query(collection(db, "users", uid, "activity"), where("scheduleId", "==", recurring.id)));
  assert.equal(successors.size, 1);
  const parent = (await getDoc(recurring)).data();
  assert.equal(parent.status, "completed");
  assert.equal(parent.nextOccurrenceId, successors.docs[0].id);
  assert.equal(successors.docs[0].data().dueDate, "2027-01-01");
  assert.deepEqual(successors.docs[0].data().pageIds, [pageA.id, pageB.id]);

  // Losing the success acknowledgement must not create a second record
  // or roll back a subsequent edit when the original request is retried.
  for (const type of ["task", "habit", "habit_checkin", "measurement", "workout"]) {
    const id = activityApi.createCapabilityActivityId(uid);
    const payload = { type, title: "Original", date: "2026-12-31" };
    await activityApi.createActivityOnce(uid, id, payload);
    await updateCapabilityActivity(uid, id, { title: "Updated" });
    await activityApi.createActivityOnce(uid, id, payload);
    const saved = await getDoc(doc(db, "users", uid, "activity", id));
    assert.equal(saved.data().title, "Updated");
  }
  const seedHistory = writeBatch(db);
  const activity = collection(db, "users", uid, "activity");
  for (let i = 0; i < 205; i++) {
    seedHistory.set(doc(activity, "paged-" + i), {
      pageId: "history", pageIds: ["history", "secondary"], capability: "tasks", type: "task",
      title: "History " + i, date: "2027-01-01",
    });
  }
  await seedHistory.commit();
  let rows = [];
  let secondary = [];
  let standaloneHistory = [];
  const stopAll = subscribeCapabilityActivity(uid, { capabilities: ["tasks"] }, items => {
    standaloneHistory = items.filter(item => item.id.startsWith("paged-"));
  });
  const stop = subscribeCapabilityActivity(uid, { pageId: "history" }, items => { rows = items; });
  const secondStop = subscribeCapabilityActivity(uid, { pageId: "secondary" }, items => { secondary = items; });
  await waitFor(() => rows.length === 205 && secondary.length === 205 && standaloneHistory.length === 205, "all activity pages");
  assert.equal(new Set(rows.map(item => item.id)).size, 205);
  await deleteDoc(doc(activity, "paged-0"));
  await waitFor(() => rows.length === 204 && secondary.length === 204, "shifted cursor after delete");
  await setDoc(doc(activity, "paged-0"), { pageId: "history", title: "Restored" });
  await waitFor(() => rows.length === 205 && rows.some(item => item.title === "Restored"), "shifted cursor after insert");
  assert.equal(secondary.length, 204);
  stop();
  secondStop();
  stopAll();
  console.log("PASS 205 records, legacy links, shared links and live cursor shifts");
  const { confirmPlan, saveOrder, moveTask } = await vite.ssrLoadModule("/src/data/dayPlan.js");
  const { scheduleOf, previewDay } = await vite.ssrLoadModule("/src/domain/dayPlan.js");
  const plan = previewDay("Gym tomorrow at 7 am, study at 9 am for two hours, call Ahmed at 4 pm", "2027-01-01");
  const confirm = () => confirmPlan(uid, "retry", plan, "2027-01-01", "Asia/Kolkata");
  const [ids, replay] = await Promise.all([confirm(), confirm()]);
  assert.deepEqual(ids, replay);
  assert.equal((await getDocs(query(activity, where("metadata.captureId", "==", "retry")))).size, 3);
  const initialSchedule = scheduleOf((await getDoc(doc(activity, ids[0]))).data());
  await assert.rejects(moveTask(uid, ids[0], initialSchedule, { ...initialSchedule, start: "09:30" }), /overlaps study/);
  await assert.rejects(confirmPlan(uid, "other", plan, "2027-01-01", "Asia/Kolkata"), /overlaps Gym/);
  const races = await Promise.allSettled(ids.slice(0, 2).map(async id => {
    const from = scheduleOf((await getDoc(doc(activity, id))).data());
    await moveTask(uid, id, from, { ...from, start: "12:00" });
  }));
  assert.equal(races.filter(r => r.status === "fulfilled").length, 1);
  assert.match(races.find(r => r.status === "rejected").reason.message, /overlaps/);
  await saveOrder(uid, "2027-01-02", [], ids);
  await saveOrder(uid, "2027-01-02", [], ids);
  await assert.rejects(saveOrder(uid, "2027-01-02", [], ids.slice().reverse()), /changed elsewhere/);
  await activityApi.setTaskCompletion(uid, ids[0], "2027-01-02", "Asia/Kolkata");
  await confirm();
  assert.equal((await getDoc(doc(activity, ids[0]))).data().status, "completed");
  assert.deepEqual((await getDoc(doc(activity, "priority_order_2027-01-02"))).data().taskIds, ids);
  console.log("PASS concurrent daily confirmation, retry after completion and stale priority order");
  console.log("PASS shared-record emulator contract: one stable task ID across two Page views and standalone, edits propagate, unassociated records stay general, placement config remains isolated, and Page/Node trees remain independent.");
} finally {
  if (firebaseAuth) await deleteApp(firebaseAuth.app);
  await vite.close();
}
process.exit(0);
