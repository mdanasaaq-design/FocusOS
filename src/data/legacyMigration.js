import { collection, doc, query, where, getDocFromServer, getDocsFromServer, getCountFromServer, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { setImportedCapabilityActivity } from "./capabilityActivity";

const userPath = (uid, ...segments) => ["users", uid, ...segments];

async function getCollection(uid, name, sources) {
  const ref = collection(db, ...userPath(uid, name));
  const snap = await getDocsFromServer(sources ? query(ref, where("metadata.migratedFrom", "in", sources)) : ref);
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}

/**
 * Deterministic target ID: the same source row imported into the same Page
 * always resolves to the same activity document, including after a partial run.
 */
export function legacyMigrationActivityId(...parts) {
  const segments = parts.map((part) => {
    const encoded = encodeURIComponent(String(part ?? ""));
    return `${encoded.length}_${encoded}`;
  });
  return `legacy_import_${segments.join("_")}`;
}

async function migrateOnce(uid, key, importer) {
  const ref = doc(db, ...userPath(uid, "migrations", key));
  const existing = await getDocFromServer(ref);
  if (existing.exists() && existing.data()?.status === "completed") {
    return { skipped: true, count: existing.data()?.count || 0 };
  }
  const count = await importer();
  await setDoc(ref, { status: "completed", count, completedAt: serverTimestamp() }, { merge: true });
  return { skipped: false, count };
}

/**
 * Reuse records created by the earlier auto-ID importer when metadata matches.
 * This prevents a deployment during/after an old partial migration from adding
 * another copy. New imports use deterministic IDs for all future retries.
 */
async function importActivity(uid, pageId, sourceCollection, sourceId, activity, existingActivities, relatedId = null, shareAcrossPages = false) {
  const existing = existingActivities.find((item) => {
    const metadata = item.metadata || {};
    const belongsToPage = pageId === null || item.pageId === pageId || item.pageIds?.includes(pageId);
    return (shareAcrossPages || belongsToPage)
      && metadata.migratedFrom === sourceCollection
      && String(metadata.sourceId ?? "") === String(sourceId ?? "")
      && (relatedId === null || String(metadata.habitId ?? "") === String(relatedId));
  });
  // Shared habit definitions and logs have the same destination even when
  // two Pages start their first import before either has committed.
  const id = existing?.id ?? legacyMigrationActivityId(sourceCollection, shareAcrossPages ? null : pageId, sourceId, relatedId ?? "");
  await setImportedCapabilityActivity(uid, id, activity, Boolean(existing));
  if (!existing) existingActivities.push({ id, ...activity });
  return id;
}

export async function migratePomodoro(uid, pageId) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  return migrateOnce(uid, `pomodoro-to-${pageId}`, async () => {
    const rows = await getCollection(uid, "pomodoroSessions");
    const existingActivities = await getCollection(uid, "activity", ["pomodoroSessions"]);
    let count = 0;
    for (const row of rows) {
      await importActivity(uid, pageId, "pomodoroSessions", row.id, {
        pageId, capability: "focus", type: "focus_completed", title: row.label || "Imported focus session",
        date: row.date || null, durationMinutes: row.durationMinutes || null, status: "completed",
        metadata: { migratedFrom: "pomodoroSessions", sourceId: row.id, programId: row.programId || null, subjectId: row.subjectId || null },
      }, existingActivities);
      count += 1;
    }
    return count;
  });
}

export async function migrateTasks(uid, pageId) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  return migrateOnce(uid, `tasks-to-${pageId}`, async () => {
    const rows = await getCollection(uid, "tasks");
    const existingActivities = await getCollection(uid, "activity", ["tasks"]);
    let count = 0;
    for (const row of rows) {
      await importActivity(uid, pageId, "tasks", row.id, {
        pageId, capability: "tasks", type: "task", title: row.title || row.name || "Imported task",
        date: row.date || null, dueDate: row.dueDate || row.date || null, priority: row.priority || "normal",
        status: row.completed ? "completed" : "open",
        metadata: { migratedFrom: "tasks", sourceId: row.id, original: row },
      }, existingActivities);
      count += 1;
    }
    return count;
  });
}

export async function migrateHabits(uid, pageId = null) {
  if (!uid) throw new Error("uid is required.");
  const targetPageId = typeof pageId === "string" && pageId.trim() ? pageId : null;
  const migrationKey = targetPageId ? `habits-to-${targetPageId}` : "habits-to-standalone";
  return migrateOnce(uid, migrationKey, async () => {
    const habitList = await readHabitList(uid);
    const logs = await getCollection(uid, "habitLogs");
    const existingActivities = await getCollection(uid, "activity", ["habitList", "habitLogs"]);
    const ids = new Map();
    for (const habit of habitList) {
      const id = await importActivity(uid, targetPageId, "habitList", habit.id, {
        pageId: targetPageId, capability: "habits", type: "habit", title: habit.name || habit.title || "Imported habit",
        date: todayFromHabitLogs(logs), status: "active",
        metadata: { migratedFrom: "habitList", sourceId: habit.id, cadence: "daily", targetCount: 1, reminderTime: null },
      }, existingActivities, null, true);
      ids.set(habit.id, id);
    }
    let count = habitList.length;
    for (const log of logs) {
      for (const [habitId, done] of Object.entries(log)) {
        if (habitId === "id" || !done || !ids.has(habitId)) continue;
        const habit = habitList.find((item) => item.id === habitId);
        await importActivity(uid, targetPageId, "habitLogs", log.id, {
          pageId: targetPageId, capability: "habits", type: "habit_checkin", title: habit?.name || habit?.title || "Imported habit",
          date: log.id, status: "completed",
          metadata: { habitId: ids.get(habitId), migratedFrom: "habitLogs", sourceId: log.id, sourceHabitId: habitId },
        }, existingActivities, ids.get(habitId), true);
        count += 1;
      }
    }
    return count;
  });
}

function todayFromHabitLogs(logs) {
  return logs.length ? logs.map((x) => x.id).sort().at(-1) : null;
}

export async function migrateExerciseAndWeight(uid, pageId) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  return migrateOnce(uid, `fitness-to-${pageId}`, async () => {
    const exercises = await getCollection(uid, "exerciseLogs");
    const weights = await getCollection(uid, "weightLogs");
    const existingActivities = await getCollection(uid, "activity", ["exerciseLogs", "weightLogs"]);
    let count = 0;
    for (const row of exercises) {
      await importActivity(uid, pageId, "exerciseLogs", row.id, {
        pageId, capability: "workout", type: "workout", title: row.name || "Imported workout",
        date: row.date || null, durationMinutes: row.durationMinutes || null, status: "completed",
        metadata: { migratedFrom: "exerciseLogs", sourceId: row.id, sets: row.sets || null, reps: row.reps || null },
      }, existingActivities);
      count += 1;
    }
    for (const row of weights) {
      await importActivity(uid, pageId, "weightLogs", row.id, {
        pageId, capability: "measurements", type: "measurement", title: "Weight",
        date: row.id, value: row.weightKg, unit: "kg", status: "completed",
        metadata: { migratedFrom: "weightLogs", sourceId: row.id },
      }, existingActivities);
      count += 1;
    }
    return count;
  });
}

async function readHabitList(uid) {
  const snapshot = await getDocFromServer(doc(db, ...userPath(uid, "meta", "habitList")));
  return snapshot.data()?.habits || [];
}

export async function getLegacyHabitCounts(uid, pageId = null) {
  if (!uid) throw new Error("uid is required.");
  const key = pageId ? `habits-to-${pageId}` : "habits-to-standalone";
  const [habits, marker] = await Promise.all([
    readHabitList(uid),
    getDocFromServer(doc(db, ...userPath(uid, "migrations", key))),
  ]);
  return { habits: habits.length, habitsImported: marker.data()?.status === "completed" };
}

export async function getLegacyCounts(uid, pageId = null) {
  if (!uid) throw new Error("uid is required.");
  const count = async name => (await getCountFromServer(collection(db, ...userPath(uid, name)))).data().count;
  const [pomodoro, tasks, exercise, weights, habits] = await Promise.all([
    count("pomodoroSessions"), count("tasks"), count("exerciseLogs"), count("weightLogs"),
    getLegacyHabitCounts(uid, pageId),
  ]);
  return { pomodoro, tasks, exercise, weights, ...habits };
}
