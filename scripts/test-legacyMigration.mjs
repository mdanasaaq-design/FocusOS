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
  const { getLegacyCounts, legacyMigrationActivityId, migrateHabits, migrateTasks, migrateStudyWork, migratePomodoro, migrateExerciseAndWeight } = await vite.ssrLoadModule("/src/data/legacyMigration.js");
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

  // Study/Work import preserves the source hierarchy, arbitrary depth and source records.
  fake.reset();
  const studySource = (name, id) => `users/${uid}/${name}/${id}`;
  fake.seed(studySource("studyPrograms", "program-1"), { title: "Program" });
  fake.seed(studySource("subjects", "subject-1"), { name: "Subject", programId: "program-1" });
  fake.seed(studySource("studySubjects", "module-1"), { name: "Module", subjectId: "subject-1" });
  fake.seed(studySource("studyContents", "lesson-1"), { name: "Lesson", studySubjectId: "module-1" });
  fake.seed(studySource("study", "topic-1"), { name: "Topic", parentId: "lesson-1" });

  fake.failWrite(2);
  await assert.rejects(() => migrateStudyWork(uid), /Injected direct write failure/);
  const programNodeId = legacyMigrationActivityId("study-node", "studyPrograms", "program-1");
  assert.equal(fake.has(`users/${uid}/nodes/${programNodeId}`), true, "first imported Node should survive an interrupted migration");
  assert.equal(fake.has(`users/${uid}/migrations/study-to-nodes`), false, "partial import must not write the completion marker");
  fake.clearWriteFailure();
  const studyRetry = await migrateStudyWork(uid);
  assert.deepEqual(studyRetry, { skipped: false, count: 5 });
  const subjectNodeId = legacyMigrationActivityId("study-node", "subjects", "subject-1");
  const moduleNodeId = legacyMigrationActivityId("study-node", "studySubjects", "module-1");
  const lessonNodeId = legacyMigrationActivityId("study-node", "studyContents", "lesson-1");
  const topicNodeId = legacyMigrationActivityId("study-node", "study", "topic-1");
  assert.equal(fake.read(`users/${uid}/nodes/${subjectNodeId}`).parentId, programNodeId);
  assert.equal(fake.read(`users/${uid}/nodes/${moduleNodeId}`).parentId, subjectNodeId);
  assert.equal(fake.read(`users/${uid}/nodes/${lessonNodeId}`).parentId, moduleNodeId);
  assert.equal(fake.read(`users/${uid}/nodes/${topicNodeId}`).parentId, lessonNodeId);
  assert.equal(fake.read(`users/${uid}/nodes/${topicNodeId}`).legacySourceCollection, "study");
  assert.equal(fake.read(`users/${uid}/nodes/${topicNodeId}`).legacyData.name, "Topic");
  for (const name of ["studyPrograms", "subjects", "studySubjects", "studyContents", "study"]) {
    assert.equal(fake.has(studySource(name, ({ studyPrograms: "program-1", subjects: "subject-1", studySubjects: "module-1", studyContents: "lesson-1", study: "topic-1" })[name])), true, "source collections must remain intact");
  }
  assert.equal((await getLegacyCounts(uid)).study, 5);
  assert.deepEqual(await migrateStudyWork(uid), { skipped: true, count: 5 });
  assert.equal(fake.list(`users/${uid}/nodes`).length, 5, "repeated import must not duplicate Study Nodes");

  // Legacy Focus sessions import additively and retain their original source rows.
  fake.reset();
  const pomodoroSource = `users/${uid}/pomodoroSessions/session-1`;
  fake.seed(pomodoroSource, { label: "Legacy focus block", date: "2026-12-01", durationMinutes: 25, programId: "program-1", subjectId: "subject-1" });
  fake.failWrite(1);
  await assert.rejects(() => migratePomodoro(uid, pageId), /Injected direct write failure/);
  assert.equal(fake.list(activityPath).length, 0, "failed Focus import must not create a partial target");
  assert.equal(fake.has(`users/${uid}/migrations/pomodoro-to-${pageId}`), false);
  fake.clearWriteFailure();
  assert.deepEqual(await migratePomodoro(uid, pageId), { skipped: false, count: 1 });
  const importedFocus = fake.list(activityPath).map((path) => fake.read(path))[0];
  assert.equal(importedFocus.type, "focus_completed");
  assert.equal(importedFocus.metadata.migratedFrom, "pomodoroSessions");
  assert.equal(importedFocus.metadata.sourceId, "session-1");
  assert.equal(fake.has(pomodoroSource), true, "legacy Focus source must remain intact");
  assert.deepEqual(await migratePomodoro(uid, pageId), { skipped: true, count: 1 });
  assert.equal(fake.list(activityPath).length, 1, "repeated Focus import must not duplicate sessions");

  // Legacy workouts and measurements share the activity store without deleting source history.
  fake.reset();
  const exerciseSource = `users/${uid}/exerciseLogs/exercise-1`;
  const weightSource = `users/${uid}/weightLogs/2026-12-02`;
  fake.seed(exerciseSource, { name: "Legacy run", date: "2026-12-01", durationMinutes: 30, sets: 2, reps: 10 });
  fake.seed(weightSource, { weightKg: 70 });
  fake.failWrite(2);
  await assert.rejects(() => migrateExerciseAndWeight(uid, pageId), /Injected direct write failure/);
  assert.equal(fake.list(activityPath).length, 1, "the first Fitness row should remain available after a partial failure");
  assert.equal(fake.has(`users/${uid}/migrations/fitness-to-${pageId}`), false);
  fake.clearWriteFailure();
  assert.deepEqual(await migrateExerciseAndWeight(uid, pageId), { skipped: false, count: 2 });
  const importedFitness = fake.list(activityPath).map((path) => fake.read(path));
  assert.equal(importedFitness.length, 2, "Fitness retry must converge without duplicates");
  assert.equal(importedFitness.filter((row) => row.type === "workout").length, 1);
  assert.equal(importedFitness.filter((row) => row.type === "measurement").length, 1);
  const workout = importedFitness.find((row) => row.type === "workout");
  const measurement = importedFitness.find((row) => row.type === "measurement");
  assert.equal(workout.metadata.migratedFrom, "exerciseLogs");
  assert.equal(workout.metadata.sourceId, "exercise-1");
  assert.equal(measurement.metadata.migratedFrom, "weightLogs");
  assert.equal(measurement.metadata.sourceId, "2026-12-02");
  assert.equal(measurement.value, 70);
  assert.equal(measurement.unit, "kg");
  assert.equal(fake.has(exerciseSource), true, "legacy workout source must remain intact");
  assert.equal(fake.has(weightSource), true, "legacy measurement source must remain intact");
  assert.deepEqual(await migrateExerciseAndWeight(uid, pageId), { skipped: true, count: 2 });
  assert.equal(fake.list(activityPath).length, 2, "repeated Fitness import must not duplicate records");

  console.log("PASS partial legacy migration retries without duplicates and preserves source records");
  console.log("PASS standalone legacy Habits import is idempotent and preserves source history");


} finally {
  await vite.close();
}
