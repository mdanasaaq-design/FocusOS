import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { doc, getDoc } from "firebase/firestore";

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
  const { addNode, getNode } = nodesApi;
  const { addCapabilityActivity, updateCapabilityActivity, setCapabilityActivity, subscribeCapabilityActivity } = activityApi;
  const { createToolViewPlacement, resolveToolViewConfig } = toolRegistry;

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
  const stops = [
    subscribeCapabilityActivity(uid, { pageId: pageA.id, capabilities: ["tasks"], limit: 0 }, (items) => { observed.pageA = items; }),
    subscribeCapabilityActivity(uid, { pageId: pageB.id, capabilities: ["tasks"], limit: 0 }, (items) => { observed.pageB = items; }),
    subscribeCapabilityActivity(uid, { capabilities: ["tasks"], limit: 0 }, (items) => { observed.standalone = items; }),
  ];
  async function waitFor(predicate, label) {
    const started = Date.now();
    while (Date.now() - started < 8000) {
      if (predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`Timed out waiting for ${label}.`);
  }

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

  await updateCapabilityActivity(uid, sharedTask.id, { title: "Shared task edited", priority: "high" });
  await waitFor(() => ["pageA", "pageB", "standalone"].every((surface) =>
    observed[surface].some((item) => item.id === sharedTask.id && item.title === "Shared task edited" && item.priority === "high")
  ), "edited shared task in all views");

  // Model an ambiguous Focus write: the first stable-ID write committed,
  // but the caller cannot know whether its response arrived and retries.
  // The retry must update the same document, not create a duplicate session.
  const focusSessionId = `focus-retry-${Date.now()}`;
  const focusSessionRef = doc(db, "users", uid, "activity", focusSessionId);
  const focusSession = {
    pageId: pageA.id,
    nodeId: nodeChild.id,
    capability: "focus",
    type: "focus_completed",
    title: "Focus session first attempt",
    date: "2026-12-05",
    durationMinutes: 25,
    status: "completed",
    metadata: { taskId: sharedTask.id, taskTitle: "Shared task edited" },
  };
  await setCapabilityActivity(uid, focusSessionId, focusSession);
  const firstFocusWrite = await getDoc(focusSessionRef);
  if (!firstFocusWrite.exists()) throw new Error("The first stable-ID Focus session write was not persisted.");
  const originalCreatedAt = firstFocusWrite.data().createdAt?.toMillis?.();
  await setCapabilityActivity(uid, focusSessionId, {
    ...focusSession,
    title: "Focus session retry",
  });
  const retriedFocusWrite = await getDoc(focusSessionRef);
  assert.equal(retriedFocusWrite.id, focusSessionId);
  assert.equal(retriedFocusWrite.data().title, "Focus session retry");
  assert.equal(retriedFocusWrite.data().createdAt?.toMillis?.(), originalCreatedAt, "retry must preserve the original session creation timestamp");
  assert.equal(retriedFocusWrite.data().metadata.taskId, sharedTask.id);
  assert.equal(retriedFocusWrite.data().nodeId, nodeChild.id);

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
  console.log("PASS shared-record emulator contract: one stable task ID across two Page views and standalone, edits propagate, unassociated records stay general, placement config remains isolated, and Page/Node trees remain independent; Focus stable-ID retry updates one durable session.");
} finally {
  if (firebaseAuth) await deleteApp(firebaseAuth.app);
  await vite.close();
}
process.exit(0);
