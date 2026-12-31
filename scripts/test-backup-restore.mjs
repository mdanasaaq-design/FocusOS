import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vite = await createServer({
  configFile: "vite.config.js",
  root,
  resolve: {
    alias: [
      { find: "firebase/firestore", replacement: path.join(root, "scripts/support/fakeFirestore.mjs") },
      { find: /^(\.\.\/)+lib\/firebase(\.js)?$/, replacement: path.join(root, "scripts/support/firebaseAppStub.mjs") },
    ],
  },
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const { fake } = await vite.ssrLoadModule("/scripts/support/fakeFirestore.mjs");
  const { BACKUP_COLLECTIONS } = await vite.ssrLoadModule("/src/data/exportManifest.js");
  const { createFocusOSBackup } = await vite.ssrLoadModule("/src/data/export.js");
  const { inspectFocusOSBackup, restoreFocusOSData } = await vite.ssrLoadModule("/src/data/restore.js");

  fake.reset();
  fake.seed("users/source/pages/page-1", { name: "Source page", parentId: null, order: 1, config: {} });
  fake.seed("users/source/activity/activity-1", { title: "Source activity" });
  fake.seed("users/source/nodes/node-1", { name: "Source node", parentId: null, path: [] });
  fake.seed("users/source/nodes/node-1/values/value-1", { field: "color", value: "blue" });
  fake.seed("users/source/nodes/node-1/activity/node-event-1", { title: "Node history" });
  for (const collectionName of BACKUP_COLLECTIONS) {
    if (["pages", "activity", "nodes"].includes(collectionName)) continue;
    fake.seed("users/source/" + collectionName + "/" + collectionName + "-1", {
      marker: "fixture:" + collectionName,
      payload: { stable: true, source: collectionName },
    });
  }
  fake.seed("users/source/profile/main", { displayName: "Source user" });
  fake.seed("users/source/config/main", { language: "en" });
  fake.seed("users/source/config/tools", { defaults: { tasks: "list" } });

  fake.seed("users/reserved-owner/nodes/reserved", { id: "stored", values: { v: 1 }, activity: "original", $fields: "user", nested: { $timestamp: [1, 2] } });
  const collisionBackup = JSON.parse(JSON.stringify(await createFocusOSBackup("reserved-owner")));
  await restoreFocusOSData("collision", collisionBackup);
  assert.deepEqual(fake.read("users/collision/nodes/reserved"), fake.read("users/reserved-owner/nodes/reserved"));
  const backup = await createFocusOSBackup("source");
  const preview = inspectFocusOSBackup(backup);
  assert.equal(backup.version, 5);
  const v4 = { ...backup, version: 4 };
  delete v4.pageHistory;
  assert.equal(inspectFocusOSBackup(v4).pageDays, 0);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pageHistory: [] }), /Missing Page history/);
  const withDays = days => ({ ...backup, pageHistory: [{ pageId: "page-1", days }] });
  const day = { id: "2024-02-29", values: { score: 1 } };
  assert.throws(() => inspectFocusOSBackup(withDays([{ ...day, values: { $timestamp: [1, 0] } }])), /Invalid Page values/);
  assert.throws(() => inspectFocusOSBackup(withDays([day, day])), /duplicate/);
  assert.throws(() => inspectFocusOSBackup(withDays([{ ...day, id: "2025-02-29" }])), /Invalid Page date/);
  assert.throws(() => inspectFocusOSBackup(withDays([{ ...day, values: { note: "界".repeat(350000) } }])), /too large/);
  await restoreFocusOSData("daily", withDays([day]));
  const again = await restoreFocusOSData("daily", withDays([{ ...day, values: { score: 2 } }]));
  assert.equal(again.restored, 0);
  assert.deepEqual(fake.read("users/daily/pages/page-1/values/2024-02-29"), { values: { score: 1 } });
  assert.equal(preview.totalRecords, BACKUP_COLLECTIONS.length + 2 + 3);
  assert.equal(preview.collectionCounts.pages, 1);
  assert.equal(preview.nodeValues, 1);
  assert.equal(preview.nodeActivity, 1);
  assert.equal(preview.documentCount, 3);

  fake.seed("users/target/pages/page-1", { name: "Keep local page", parentId: null, order: 2, config: {} });
  const firstRestore = await restoreFocusOSData("target", backup);
  assert.deepEqual(firstRestore, { restored: BACKUP_COLLECTIONS.length + 4, skipped: 1, total: BACKUP_COLLECTIONS.length + 2 + 3 });
  assert.equal(fake.read("users/target/pages/page-1").name, "Keep local page");
  assert.equal(fake.read("users/target/activity/activity-1").title, "Source activity");
  assert.equal(fake.read("users/target/nodes/node-1").name, "Source node");
  assert.equal(fake.read("users/target/nodes/node-1/values/value-1").value, "blue");
  assert.equal(fake.read("users/target/nodes/node-1/activity/node-event-1").title, "Node history");
  assert.equal(fake.read("users/target/profile/main").displayName, "Source user");
  assert.equal(fake.read("users/target/config/main").language, "en");
  assert.equal(fake.read("users/target/config/tools").defaults.tasks, "list");
  assert.equal(fake.has("users/source/pages/page-1"), true);
  for (const collectionName of BACKUP_COLLECTIONS) {
    const id = collectionName === "pages" ? "page-1" : collectionName === "activity" ? "activity-1" : collectionName === "nodes" ? "node-1" : collectionName + "-1";
    assert.equal(fake.has("users/target/" + collectionName + "/" + id), true, "restore omitted " + collectionName);
  }

  const repeatedRestore = await restoreFocusOSData("target", backup);
  assert.deepEqual(repeatedRestore, { restored: 0, skipped: BACKUP_COLLECTIONS.length + 2 + 3, total: BACKUP_COLLECTIONS.length + 2 + 3 });

  const legacyV2Backup = {
    version: 2,
    exportedAt: new Date().toISOString(),
    pages: [],
    activity: [],
    nodes: [],
    capabilities: [],
    reminders: [],
    timetables: [],
    timetableCompletions: [],
    deadlines: [],
    habits: [],
    habitLogs: [],
    pomodoroSessions: [],
    exerciseLogs: [],
    profile: { id: "main", displayName: "Legacy profile" },
    config: { id: "main", language: "en" },
  };
  const legacyPreview = inspectFocusOSBackup(legacyV2Backup);
  assert.equal(legacyPreview.version, 2);
  assert.equal(legacyPreview.legacy, true);
  assert.match(legacyPreview.warning, /do not contain all compatibility collections/);
  fake.reset();
  const legacyRestore = await restoreFocusOSData("legacy-target", legacyV2Backup);
  assert.deepEqual(legacyRestore, { restored: 2, skipped: 0, total: 2 });
  assert.equal(fake.read("users/legacy-target/profile/main").displayName, "Legacy profile");
  assert.equal(fake.read("users/legacy-target/config/main").language, "en");

  assert.throws(() => inspectFocusOSBackup({ ...backup, version: 1 }), /Unsupported backup version/);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pages: null }), /missing the pages collection/);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pages: [{ id: "../unsafe", name: "Invalid ID" }] }), /invalid document ID/);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pages: [...backup.pages, backup.pages[0]] }), /duplicate data/);
  assert.throws(() => inspectFocusOSBackup({
    ...backup,
    nodes: [{ ...backup.nodes[0], values: [...backup.nodes[0].values, backup.nodes[0].values[0]] }],
  }), /duplicate data/);

  fake.reset();
  const partialBackup = Object.fromEntries(BACKUP_COLLECTIONS.map((name) => [name, []]));
  Object.assign(partialBackup, {
    version: 3,
    exportedAt: new Date().toISOString(),
    profile: null,
    config: null,
    toolSettings: null,
    activity: Array.from({ length: 101 }, (_, index) => ({ id: `activity-${index}`, title: `Activity ${index}` })),
  });
  // A bad final document must fail before the first transaction commits.
  const nearLimit = { ...partialBackup, toolSettings: { data: "a".repeat(1024 * 1024 - 2048) } };
  assert.equal(inspectFocusOSBackup(nearLimit).totalRecords, 102);
  const oversized = { ...partialBackup, toolSettings: { data: "界".repeat(350000) } };
  assert.throws(() => inspectFocusOSBackup(oversized), /config\/tools.*too large/i);
  await assert.rejects(() => restoreFocusOSData("size-owner", oversized), /config\/tools.*too large/i);
  assert.equal(fake.list("users/size-owner/activity").length, 0);
  const nested = { ...backup, nodes: [{ id: "n", values: [{ id: "v", data: Array(140000).fill(0) }], activity: [] }] };
  assert.throws(() => inspectFocusOSBackup(nested), /nodes\/n\/values\/v.*too large/i);
  assert.throws(() => inspectFocusOSBackup({ ...backup, pages: [{ id: "界".repeat(501) }] }), /document ID/);
  fake.failCommit(2);
  await assert.rejects(() => restoreFocusOSData("retry-owner", partialBackup), /Injected batch commit failure/);
  assert.equal(fake.list("users/retry-owner/activity").length, 100);
  fake.clearFailure();
  const resumed = await restoreFocusOSData("retry-owner", partialBackup);
  assert.deepEqual(resumed, { restored: 1, skipped: 100, total: 101 });
  assert.equal(fake.list("users/retry-owner/activity").length, 101);

  fake.reset();
  for (let i = 200; i >= 0; i--) {
    fake.seed(`users/planner/tasks/t${i}`, { title: "Plan " + i });
    if (i < 200) fake.seed(`users/planner/nodes/n0/activity/a${i}`, { step: i });
    if (i < 11) fake.seed(`users/planner/nodes/n${i}`, { name: "Goal " + i });
  }
  const planner = JSON.parse(JSON.stringify(await createFocusOSBackup("planner")));
  const sizes = path => fake.reads.filter(r => r.colPath === "users/planner/" + path).map(r => r.count);
  assert.deepEqual(sizes("tasks"), [100, 100, 1]);
  assert.deepEqual(sizes("nodes/n0/activity"), [100, 100, 0]);
  assert.equal((await restoreFocusOSData("copy", planner)).restored, 412);
  for (const path of fake.paths().filter(path => path.startsWith("users/planner/"))) {
    assert.deepEqual(fake.read(path.replace("users/planner/", "users/copy/")), fake.read(path));
  }
  for (const flag of ["fromCache", "hasPendingWrites"]) {
    fake.setPageMetadata((path, continued) =>
      continued && path === "users/planner/nodes/n0/activity" ? { [flag]: true } : undefined);
    await assert.rejects(() => createFocusOSBackup("planner"), /wait for changes to sync/);
  }
  fake.setPageMetadata((path, continued) => {
    if (continued && path === "users/planner/tasks") throw new Error("Interrupted page read");
  });
  await assert.rejects(() => createFocusOSBackup("planner"), /Interrupted page read/);
  fake.setPageMetadata(null);
  assert.equal((await createFocusOSBackup("planner")).tasks.length, 201);
  console.log("PASS cached or pending history pages block export until retry");
  console.log("PASS paged planner backup preserves every task, node and history entry");
  console.log("PASS additive backup restore preserves existing data and resumes safely after partial failure");
} finally {
  await vite.close();
}
