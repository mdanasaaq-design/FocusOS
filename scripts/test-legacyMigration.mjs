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
  const { getLegacyCounts, migrateHabits, migrateTasks } = await vite.ssrLoadModule("/src/data/legacyMigration.js");
  const uid = "migration-owner";
  const pageId = "page-alpha";
  const sourcePath = (id) => `users/${uid}/tasks/${id}`;
  const activityPath = `users/${uid}/activity`;

  fake.reset();
  fake.seed(sourcePath("task-a"), { title: "First legacy task", completed: false, priority: "high" });
  fake.seed(sourcePath("task-b"), { title: "Second legacy task", completed: true, priority: "normal" });

  // Fail on the second activity write: the first target exists but the
  // migration completion marker has not yet been written.
  fake.failWrite(2);
  await assert.rejects(() => migrateTasks(uid, pageId), /Injected direct write failure/);
  const afterFailure = fake.list(activityPath);
  assert.equal(afterFailure.length, 1, "first imported row should have committed before injected failure");
  const firstTargetId = afterFailure[0].split("/").at(-1);
  assert.equal(fake.read(afterFailure[0]).metadata.sourceId, "task-a");
  assert.equal(fake.has(`users/${uid}/migrations/tasks-to-${pageId}`), false, "failed import must not write completion marker");

  fake.clearWriteFailure();
  const retry = await migrateTasks(uid, pageId);
  assert.deepEqual(retry, { skipped: false, count: 2 });
  const afterRetry = fake.list(activityPath);
  assert.equal(afterRetry.length, 2, "retry must not duplicate the first imported row");
  assert.ok(afterRetry.includes(`${activityPath}/${firstTargetId}`), "retry must reuse the first deterministic target ID");
  assert.equal(new Set(afterRetry).size, 2);
  assert.equal(fake.read(`users/${uid}/migrations/tasks-to-${pageId}`).status, "completed");

  const repeated = await migrateTasks(uid, pageId);
  assert.deepEqual(repeated, { skipped: true, count: 2 });
  assert.equal(fake.list(activityPath).length, 2, "completed migration must remain a no-op");
  assert.equal(fake.has(sourcePath("task-a")), true, "migration must preserve source records");
  assert.equal(fake.has(sourcePath("task-b")), true, "migration must preserve source records");

  fake.reset();
  fake.seed(sourcePath("task-a"), { title: "Legacy task" });
  const collision = activityPath + "/" + firstTargetId;
  fake.seed(collision, { type: "task", title: "Unrelated user record" });
  await assert.rejects(() => migrateTasks(uid, pageId), /different record/);
  assert.deepEqual(fake.read(collision), { type: "task", title: "Unrelated user record" });
  assert.equal(fake.has(`users/${uid}/migrations/tasks-to-${pageId}`), false);

  // A previous application version used auto IDs. Reuse an already-imported
  // matching record rather than creating another copy when a migration resumes.
  fake.reset();
  fake.seed(sourcePath("task-a"), { title: "First legacy task", completed: false });
  fake.seed(sourcePath("task-b"), { title: "Second legacy task", completed: true });
  fake.seed(`${activityPath}/old-auto-id`, {
    pageId,
    pageIds: [pageId],
    capability: "tasks",
    type: "task",
    title: "First legacy task",
    metadata: { migratedFrom: "tasks", sourceId: "task-a" },
  });
  const resumed = await migrateTasks(uid, pageId);
  assert.deepEqual(resumed, { skipped: false, count: 2 });
  const afterResume = fake.list(activityPath);
  assert.equal(afterResume.length, 2, "resuming must reuse the earlier auto-ID record");
  assert.ok(afterResume.includes(`${activityPath}/old-auto-id`));
  assert.equal(fake.read(`${activityPath}/old-auto-id`).metadata.sourceId, "task-a");
  assert.equal(fake.has(sourcePath("task-a")), true);
  assert.equal(fake.has(sourcePath("task-b")), true);

  // Importing through a second Page must keep an edited, pre-deterministic ID.
  fake.seed(activityPath + "/old-auto-id", { ...fake.read(activityPath + "/old-auto-id"), title: "Edited" });
  await migrateTasks(uid, "second");
  assert.equal(fake.list(activityPath).length, 2, "a second Page must only attach existing tasks");
  assert.equal(fake.read(activityPath + "/old-auto-id").title, "Edited");
  assert.deepEqual(fake.read(activityPath + "/old-auto-id").pageIds, [pageId, "second"]);

  fake.reset();
  fake.seed(sourcePath("task-a"), { title: "Original" });
  for (const id of ["earlier", "later"]) {
    fake.seed(activityPath + "/" + id, { pageId: id, type: "task", metadata: { migratedFrom: "tasks", sourceId: "task-a" } });
  }
  await assert.rejects(() => migrateTasks(uid, "another"), /Several records/);
  assert.equal(fake.list(activityPath).length, 2);
  assert.equal(fake.has("users/" + uid + "/migrations/tasks-to-another"), false);

  fake.reset();
  for (let i = 0; i < 101; i++) fake.seed(sourcePath("task-" + i), { title: "Task " + i });
  await migrateTasks(uid, pageId);
  assert.deepEqual(fake.reads.filter(r => r.colPath === "users/" + uid + "/tasks").map(r => r.count), [100, 1]);
  await migrateTasks(uid, "second");
  assert.equal(fake.list(activityPath).length, 101);

  // Standalone legacy Habits import is additive, deterministic and retry-safe.
  fake.reset();
  const habitListPath = `users/${uid}/meta/habitList`;
  const habitLogPath = `users/${uid}/habitLogs/2026-12-01`;
  fake.seed(habitListPath, { habits: [{ id: "walk", name: "Walk" }] });
  fake.seed(habitLogPath, { walk: true });

  fake.failWrite(2);
  await assert.rejects(() => migrateHabits(uid), /Injected direct write failure/);
  const partialHabitImport = fake.list(activityPath);
  assert.equal(partialHabitImport.length, 1, "habit definition should be imported before the injected log failure");
  assert.equal(fake.read(partialHabitImport[0]).type, "habit");
  assert.equal(fake.has(`users/${uid}/migrations/habits-to-standalone`), false, "partial habit import must not be marked complete");

  fake.clearWriteFailure();
  const habitRetry = await migrateHabits(uid);
  assert.deepEqual(habitRetry, { skipped: false, count: 2 });
  const importedHabitRows = fake.list(activityPath);
  assert.equal(importedHabitRows.length, 2, "retry should create one definition and one check-in");
  const habitDefinition = importedHabitRows.map((path) => fake.read(path)).find((row) => row.type === "habit");
  const habitCheckin = importedHabitRows.map((path) => fake.read(path)).find((row) => row.type === "habit_checkin");
  assert.ok(habitDefinition);
  assert.ok(habitCheckin);
  assert.equal(habitDefinition.pageId, null, "standalone import should not force a Page association");
  assert.deepEqual(habitDefinition.pageIds, []);
  assert.equal(habitCheckin.metadata.habitId, importedHabitRows.find((path) => fake.read(path).type === "habit").split("/").at(-1));
  assert.equal(habitCheckin.date, "2026-12-01");
  assert.equal(fake.has(habitListPath), true, "legacy habit definitions must remain intact");
  assert.equal(fake.has(habitLogPath), true, "legacy habit logs must remain intact");

  const repeatedHabitImport = await migrateHabits(uid);
  assert.deepEqual(repeatedHabitImport, { skipped: true, count: 2 });
  assert.equal(fake.list(activityPath).length, 2, "repeated habit import must not duplicate records");

  const firstPageImport = await migrateHabits(uid, pageId);
  assert.deepEqual(firstPageImport, { skipped: false, count: 2 });
  assert.equal(fake.list(activityPath).length, 2, "Page import must reuse standalone habit record IDs");
  const secondPageImport = await migrateHabits(uid, "page-beta");
  assert.deepEqual(secondPageImport, { skipped: false, count: 2 });
  assert.equal(fake.list(activityPath).length, 2, "another Page import must still reuse the same habit records");
  for (const path of fake.list(activityPath)) {
    assert.deepEqual(fake.read(path).pageIds.sort(), [pageId, "page-beta"].sort());
  }

  const legacyCounts = await getLegacyCounts(uid);
  assert.equal(legacyCounts.habits, 1);
  assert.equal(legacyCounts.habitsImported, true);
  assert.equal((await getLegacyCounts(uid, pageId)).habitsImported, true);
  assert.equal((await getLegacyCounts(uid, "page-beta")).habitsImported, true);

  console.log("PASS partial legacy migration retries without duplicates and preserves source records");
  console.log("PASS standalone legacy Habits import is idempotent and preserves source history");


} finally {
  await vite.close();
}
