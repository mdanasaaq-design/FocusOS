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
  const { migrateTasks } = await vite.ssrLoadModule("/src/data/legacyMigration.js");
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

  console.log("PASS partial legacy migration retries without duplicate activity and preserves source records");
} finally {
  await vite.close();
}
