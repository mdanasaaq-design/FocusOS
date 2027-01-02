import assert from "node:assert/strict";
import { createServer } from "vite";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { deleteApp } from "firebase/app";
import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from "firebase/firestore";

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
  const [{ auth, db }, { repairNodePaths, getNodes, addNode, getNode, updateNode, archiveNode, reparentNode }] = await Promise.all([
    vite.ssrLoadModule("/src/lib/firebase.js"),
    vite.ssrLoadModule("/src/data/nodes.js"),
  ]);
  const suffix = Date.now();
  const credential = await createUserWithEmailAndPassword(
    auth,
    `node-repair-${suffix}@focusos.test`,
    "FocusOS-node-repair-2026!"
  );
  firebaseAuth = auth;
  const uid = credential.user.uid;
  const nodeCollection = collection(db, "users", uid, "nodes");

  // Seed more than one Firestore-safe chunk with deliberately stale caches.
  for (let start = 0; start < 451; start += 450) {
    const batch = writeBatch(db);
    const end = Math.min(start + 450, 451);
    for (let index = start; index < end; index++) {
      batch.set(doc(nodeCollection, `repair-${index}`), {
        moduleKey: "core",
        parentId: null,
        path: ["stale-cache"],
        name: `Preserved node ${index}`,
        customData: { stable: true, index },
        archived: false,
        order: index,
      });
    }
    await batch.commit();
  }

  let commits = 0;
  let injectedFailureObserved = false;
  try {
    await repairNodePaths(uid, "core", {
      commitChunk: async (updates) => {
        commits++;
        if (commits === 2) throw new Error("Injected Firestore adapter failure on chunk 2");
        const batch = writeBatch(db);
        for (const update of updates) {
          batch.update(doc(nodeCollection, update.id), { path: update.path });
        }
        await batch.commit();
      },
    });
  } catch (error) {
    injectedFailureObserved = error.message === "Injected Firestore adapter failure on chunk 2";
  }

  if (!injectedFailureObserved) throw new Error("Expected injected second-chunk failure was not observed.");
  const partial = await getNodes(uid, "core", { includeArchived: true });
  const repairedCount = partial.filter((node) => node.path.length === 0).length;
  const staleCount = partial.filter((node) => node.path[0] === "stale-cache").length;
  if (partial.length !== 451 || repairedCount !== 450 || staleCount !== 1) {
    throw new Error(`Unexpected persisted partial state: total=${partial.length}, repaired=${repairedCount}, stale=${staleCount}`);
  }
  if (!partial.every((node) => node.customData?.stable === true && node.customData.index === node.order)) {
    throw new Error("Unrelated Node fields changed during the failed repair.");
  }

  const retryResult = await repairNodePaths(uid, "core");
  const afterRetry = await getNodes(uid, "core", { includeArchived: true });
  if (retryResult.repaired !== 1) throw new Error(`Retry should repair exactly one stale path; repaired ${retryResult.repaired}.`);
  if (afterRetry.some((node) => !Array.isArray(node.path) || node.path.length !== 0)) {
    throw new Error("Retry did not reconcile every persisted Node path.");
  }
  if (!afterRetry.every((node) => node.customData?.stable === true && node.customData.index === node.order)) {
    throw new Error("Unrelated Node fields changed during retry.");
  }

  // Exercise the real Node data layer with an authenticated emulator user:
  // CRUD, archive/restore, recursive reparenting, and nested data preservation.
  const { addUserCapability, updateUserCapability } = await vite.ssrLoadModule("/src/data/userCapabilities.js");
  const nodeAttempt = { nodeId: "repeatable", name: "Before retry" };
  await Promise.all([addNode(uid, nodeAttempt), addNode(uid, nodeAttempt)]);
  const revision = await getNode(uid, nodeAttempt.nodeId);
  await updateNode(uid, nodeAttempt.nodeId, { name: " Edited " }, revision);
  await updateNode(uid, nodeAttempt.nodeId, { name: "Edited" }, revision);
  await assert.rejects(updateNode(uid, nodeAttempt.nodeId, { name: "Lost edit" }, revision), /changed elsewhere/);
  await addNode(uid, nodeAttempt);
  assert.equal((await getNode(uid, nodeAttempt.nodeId)).name, "Edited");
  const history = await getDocs(collection(db, "users", uid, "nodes", nodeAttempt.nodeId, "activity"));
  assert.deepEqual(history.docs.map(row => row.data().type).sort(), ["created", "updated"]);
  const capability = { capabilityId: "custom-retry", name: "First name" };
  await Promise.all([addUserCapability(uid, capability), addUserCapability(uid, capability)]);
  await addUserCapability(uid, { ...capability, name: "Should not replace" });
  for (const name of [" ", null]) {
    await assert.rejects(updateUserCapability(uid, capability.capabilityId, { name }), /name is required/);
  }
  await assert.rejects(updateUserCapability(uid, capability.capabilityId, {
    fields: [{ id: "empty", name: " ", type: "text" }],
  }), /field a name/);
  await assert.rejects(addUserCapability(uid, {
    name: "Malformed", fields: [{ id: "invalid", name: "Test", type: "select", options: [] }],
  }), /Select options/);
  const { setNodeFieldValues, getNodeFieldValues } = await vite.ssrLoadModule("/src/data/nodeValues.js");
  const day = "2027-03-01";
  const save = (patch, base = {}) => setNodeFieldValues(uid, nodeAttempt.nodeId, patch, day, base);
  await Promise.all([save({ score: 0 }), save({ "meal.tags": ["fruit"] })]);
  await save({ score: 0 });
  const initial = await getNodeFieldValues(uid, nodeAttempt.nodeId, day);
  assert.deepEqual(initial, { score: 0, "meal.tags": ["fruit"] });
  await save({ score: 2 }, initial);
  await assert.rejects(save({ score: 3, "meal.tags": [] }, initial), /changed elsewhere/);
  assert.deepEqual(await getNodeFieldValues(uid, nodeAttempt.nodeId, day), { ...initial, score: 2 });
  console.log("PASS concurrent dated values, replay and stale draft rejection");
  const capabilities = await getDocs(collection(db, "users", uid, "capabilities"));
  assert.equal(capabilities.size, 1);
  assert.equal(capabilities.docs[0].data().name, "First name");
  console.log("PASS concurrent Node and capability creation, edits and history");

  const rootA = await addNode(uid, { name: "Node root A", order: 500 });
  const rootB = await addNode(uid, { name: "Node root B", order: 501 });
  const moving = await addNode(uid, { name: "Moving node", parentId: rootA.id, order: 1 });
  const child = await addNode(uid, { name: "Child node", parentId: moving.id, order: 2 });
  const leaf = await addNode(uid, { name: "Leaf node", parentId: child.id, order: 3 });

  await setDoc(doc(db, "users", uid, "nodes", moving.id, "values", "value-preserved"), {
    field: "status", value: "keep-this-value",
  });
  await setDoc(doc(db, "users", uid, "nodes", moving.id, "activity", "history-preserved"), {
    type: "note", message: "Keep this history entry",
  });

  await updateNode(uid, moving.id, {
    name: "Updated moving node",
    order: 9,
    fields: [{ id: "field-preserved", name: "Reference field", type: "text" }],
    capabilityConfig: { retained: true },
  });
  const updatedNode = await getNode(uid, moving.id);
  if (updatedNode.name !== "Updated moving node" || updatedNode.order !== 9 || updatedNode.fields?.[0]?.id !== "field-preserved") {
    throw new Error("Authenticated Node update did not persist its editable fields.");
  }

  let invalidNameRejected = false;
  try {
    await updateNode(uid, moving.id, { name: "   " });
  } catch (error) {
    invalidNameRejected = error.message.includes("non-empty string");
  }
  if (!invalidNameRejected || (await getNode(uid, moving.id)).name !== "Updated moving node") {
    throw new Error("Invalid Node update was not rejected without changing the existing record.");
  }

  await assert.rejects(archiveNode(uid, child.id, true), /active descendants/);
  await archiveNode(uid, leaf.id, true);
  await archiveNode(uid, child.id, true);
  await assert.rejects(archiveNode(uid, leaf.id, false), /archived ancestor/);
  await assert.rejects(addNode(uid, { name: "Hidden", parentId: child.id }), /archived/);
  if (!(await getNode(uid, child.id)).archived) throw new Error("Node archive did not persist.");
  await archiveNode(uid, child.id, false);
  await archiveNode(uid, leaf.id, false);
  await archiveNode(uid, leaf.id, false);
  const leafHistory = await getDocs(collection(db, "users", uid, "nodes", leaf.id, "activity"));
  assert.equal(leafHistory.docs.filter(item => item.data().type === "restored").length, 1);
  console.log("PASS leaf-first archive, ancestor-first restore and retry");
  if ((await getNode(uid, child.id)).archived) throw new Error("Node restore did not persist.");

  await reparentNode(uid, moving.id, rootB.id);
  const hierarchy = await getNodes(uid, "core", { includeArchived: true });
  const byId = new Map(hierarchy.map((node) => [node.id, node]));
  const expectedPaths = [
    [moving.id, rootB.id, [rootB.id]],
    [child.id, moving.id, [rootB.id, moving.id]],
    [leaf.id, child.id, [rootB.id, moving.id, child.id]],
  ];
  for (const [id, parentId, path] of expectedPaths) {
    const node = byId.get(id);
    if (!node || node.parentId !== parentId || JSON.stringify(node.path) !== JSON.stringify(path)) {
      throw new Error("Node reparent did not rebuild the expected parent/path for " + id + ".");
    }
  }
  if (byId.get(child.id).archived !== false) throw new Error("Reparent changed the restored Node's archive state.");
  if (byId.get(moving.id).name !== "Updated moving node" || byId.get(moving.id).fields?.[0]?.id !== "field-preserved" || byId.get(moving.id).capabilityConfig?.retained !== true) {
    throw new Error("Node reparent changed unrelated Node fields.");
  }
  const preservedValue = await getDoc(doc(db, "users", uid, "nodes", moving.id, "values", "value-preserved"));
  const preservedHistory = await getDoc(doc(db, "users", uid, "nodes", moving.id, "activity", "history-preserved"));
  if (!preservedValue.exists() || preservedValue.data().value !== "keep-this-value") {
    throw new Error("Node reparent did not preserve the Node's stored values.");
  }
  if (!preservedHistory.exists() || preservedHistory.data().message !== "Keep this history entry") {
    throw new Error("Node reparent did not preserve the Node's activity history.");
  }
  if (byId.get(rootA.id).parentId !== null || byId.get(rootB.id).parentId !== null) {
    throw new Error("Reparent changed an unrelated root Node.");
  }

  const { migrateStudyNodes } = await vite.ssrLoadModule("/src/data/studyMigration.js");
  const legacy = id => doc(db, "users", uid, "nodes", id);
  const sourceNode = { moduleKey: "study", name: "Notes", parentId: "old-root", path: ["bad-cache"],
    fields: [{ id: "score", type: "number" }], pageId: "project", pageIds: ["project", "other"] };
  await setDoc(legacy("old-child"), sourceNode);
  await assert.rejects(migrateStudyNodes(uid), /does not exist/);
  assert.deepEqual((await getDoc(legacy("old-child"))).data(), sourceNode);
  await setDoc(legacy("old-root"), { moduleKey: "study", name: "Course", parentId: null, path: [] });
  const valuesRef = doc(legacy("old-child"), "values", "2027-01-01");
  const activityRef = doc(legacy("old-child"), "activity", "note");
  const external = doc(db, "users", uid, "activity", "study-link");
  await setDoc(valuesRef, { values: { score: 75 } });
  await setDoc(activityRef, { message: "Earlier note" });
  await setDoc(external, { nodeId: "old-child" });
  assert.equal(await migrateStudyNodes(uid), 2);
  assert.equal(await migrateStudyNodes(uid), 0);
  assert.deepEqual((await getDoc(legacy("old-child"))).data(), {
    ...sourceNode, moduleKey: "core", path: ["old-root"],
    studyOrigin: { moduleKey: "study", path: ["bad-cache"], parentId: "old-root" },
  });
  assert.equal((await getDoc(valuesRef)).data().values.score, 75);
  assert.equal((await getDoc(activityRef)).data().message, "Earlier note");
  assert.equal((await getDoc(external)).data().nodeId, "old-child");
  console.log("PASS Study migration preserves identities, links, history and values after retry");

  // A second authenticated owner cannot bind new Page or Node children
  // to parent IDs that exist only inside the first owner's private subtree.
  const { addPage } = await vite.ssrLoadModule("/src/data/pages.js");
  const ownerPage = await addPage(uid, { name: "Private owner Page" });
  const otherCredential = await createUserWithEmailAndPassword(
    auth,
    "node-other-" + suffix + "@focusos.test",
    "FocusOS-node-repair-2026!"
  );
  const otherUid = otherCredential.user.uid;

  let foreignNodeParentRejected = false;
  try {
    await addNode(otherUid, { name: "Foreign Node child", parentId: rootA.id });
  } catch (error) {
    foreignNodeParentRejected = error.message.includes("does not exist");
  }
  if (!foreignNodeParentRejected || (await getNodes(otherUid, "core", { includeArchived: true })).length !== 0) {
    throw new Error("A Node hierarchy accepted a parent reference owned by another user.");
  }

  let foreignPageParentRejected = false;
  try {
    await addPage(otherUid, { name: "Foreign Page child", parentId: ownerPage.id });
  } catch (error) {
    foreignPageParentRejected = error.message.includes("parent Page does not exist");
  }
  const otherPages = await getDocs(collection(db, "users", otherUid, "pages"));
  if (!foreignPageParentRejected || !otherPages.empty) {
    throw new Error("A Page hierarchy accepted a parent reference owned by another user.");
  }

  console.log("Firestore Node lifecycle passed: authenticated CRUD, validation, archive/restore, recursive reparent, path repair failure/retry, nested data preservation, and cross-owner parent rejection.");
} finally {
  if (firebaseAuth) await deleteApp(firebaseAuth.app);
  await vite.close();
}

// Firebase SDKs may leave Node timers alive after an emulator-backed test.
process.exit(0);
