import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { setImportedCapabilityActivity } from "./capabilityActivity";
import { normalizeTracking, normalizeFields, normalizeNodeIdentity, normalizeNodePresentation } from "./nodeValidation";
import { normalizeCapabilities } from "../modules/capabilities";

const userPath = (uid, ...segments) => ["users", uid, ...segments];

async function getCollection(uid, name) {
  const snap = await getDocs(collection(db, ...userPath(uid, name)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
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
  const existing = await getDoc(ref);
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
  if (existing) {
    if (pageId) {
      const pageIds = [...new Set([
        ...(Array.isArray(existing.pageIds) ? existing.pageIds : []),
        ...(existing.pageId ? [existing.pageId] : []),
        pageId,
      ])];
      const primaryPageId = existing.pageId || pageId;
      if (primaryPageId !== existing.pageId || pageIds.length !== (existing.pageIds || []).length) {
        await setImportedCapabilityActivity(uid, existing.id, { ...existing, pageId: primaryPageId, pageIds });
        existing.pageId = primaryPageId;
        existing.pageIds = pageIds;
      }
    }
    return existing.id;
  }

  const id = legacyMigrationActivityId(sourceCollection, pageId, sourceId, relatedId ?? "");
  await setImportedCapabilityActivity(uid, id, activity);
  existingActivities.push({ id, ...activity });
  return id;
}

export async function migratePomodoro(uid, pageId) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  const rows = await getCollection(uid, "pomodoroSessions");
  return migrateOnce(uid, `pomodoro-to-${pageId}`, async () => {
    const existingActivities = await getCollection(uid, "activity");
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
  const rows = await getCollection(uid, "tasks");
  return migrateOnce(uid, `tasks-to-${pageId}`, async () => {
    const existingActivities = await getCollection(uid, "activity");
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
  const habits = await getCollection(uid, "meta");
  const habitList = habits.find((row) => row.id === "habitList")?.habits || [];
  const logs = await getCollection(uid, "habitLogs");
  const migrationKey = targetPageId ? `habits-to-${targetPageId}` : "habits-to-standalone";
  return migrateOnce(uid, migrationKey, async () => {
    const existingActivities = await getCollection(uid, "activity");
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
  const exercises = await getCollection(uid, "exerciseLogs");
  const weights = await getCollection(uid, "weightLogs");
  return migrateOnce(uid, `fitness-to-${pageId}`, async () => {
    const existingActivities = await getCollection(uid, "activity");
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

function studyNodeName(row, collectionName) {
  return String(row.name || row.title || row.label || row.subjectName || row.programName || row.contentName || (collectionName + " " + row.id)).trim();
}

function studyParentReference(collectionName, row, sourceKeys, existingNodes) {
  const directParentId = row.parentId || row.parentNodeId || row.parent_id || null;
  if (directParentId) {
    if (existingNodes.some((node) => node.id === directParentId && node.moduleKey === "study")) return { nodeId: directParentId };
    for (const candidate of ["studyPrograms", "subjects", "studySubjects", "studyContents", "study"]) {
      const key = candidate + ":" + directParentId;
      if (sourceKeys.has(key)) return { sourceKey: key };
    }
  }

  const candidates = [];
  if (collectionName === "subjects") {
    candidates.push(["programId", "studyPrograms"], ["studyProgramId", "studyPrograms"]);
  } else if (collectionName === "studySubjects") {
    candidates.push(["studyProgramId", "studyPrograms"], ["programId", "studyPrograms"], ["subjectId", "subjects"]);
  } else if (collectionName === "studyContents") {
    candidates.push(["studySubjectId", "studySubjects"], ["study_subject_id", "studySubjects"], ["subjectId", "studySubjects"], ["subjectId", "subjects"]);
  } else if (collectionName === "study") {
    candidates.push(["studyProgramId", "studyPrograms"], ["programId", "studyPrograms"], ["studySubjectId", "studySubjects"], ["subjectId", "studySubjects"], ["subjectId", "subjects"]);
  }

  for (const [field, targetCollection] of candidates) {
    const value = row[field];
    if (value === undefined || value === null || value === "") continue;
    const key = targetCollection + ":" + String(value);
    if (sourceKeys.has(key)) return { sourceKey: key };
  }
  return null;
}

async function importStudyNode(uid, row, sourceCollection, nodeId, parentId, parentNode) {
  const ref = doc(db, ...userPath(uid, "nodes", nodeId));
  const existing = await getDoc(ref);
  if (existing.exists()) {
    if (existing.data()?.moduleKey !== "study") throw new Error("Study import target ID is already used by a non-study Node.");
    return false;
  }

  const rawOrder = Number(row.order ?? row.sortOrder ?? row.position ?? 0);
  const data = {
    moduleKey: "study",
    pageId: null,
    parentId: parentId || null,
    path: parentNode ? [...(Array.isArray(parentNode.path) ? parentNode.path : []), parentNode.id] : [],
    name: studyNodeName(row, sourceCollection),
    ...normalizeNodeIdentity({
      description: row.description || row.details || row.notes || "",
      icon: row.icon,
      color: row.color,
    }),
    order: Number.isFinite(rawOrder) ? rawOrder : 0,
    archived: Boolean(row.archived || row.isArchived),
    tracking: normalizeTracking(row.tracking),
    capabilities: normalizeCapabilities(Array.isArray(row.capabilities) ? row.capabilities : []),
    capabilityConfig: row.capabilityConfig && typeof row.capabilityConfig === "object" && !Array.isArray(row.capabilityConfig) ? row.capabilityConfig : {},
    presentation: normalizeNodePresentation(row.presentation),
    fields: normalizeFields(Array.isArray(row.fields) ? row.fields : []),
    createdAt: row.createdAt || serverTimestamp(),
    updatedAt: row.updatedAt || serverTimestamp(),
    legacySourceCollection: sourceCollection,
    legacySourceId: String(row.id),
    legacyData: row,
  };
  await setDoc(ref, data);
  return true;
}

/**
 * Import legacy Study/Work collections into the generic "study" Node namespace.
 * Source collections are never changed or deleted. Deterministic IDs and a
 * completion marker make partial runs safe to retry.
 */
export async function migrateStudyWork(uid) {
  if (!uid) throw new Error("uid is required.");
  const collectionNames = ["studyPrograms", "subjects", "studySubjects", "studyContents", "study"];
  const collections = await Promise.all(collectionNames.map(async (name) => [name, await getCollection(uid, name)]));
  const sourceCollections = Object.fromEntries(collections);
  const sourceRows = collectionNames.flatMap((name) => sourceCollections[name].map((row) => ({ sourceCollection: name, row })));
  return migrateOnce(uid, "study-to-nodes", async () => {
    const existingNodes = await getCollection(uid, "nodes");
    const studyNodes = existingNodes.filter((node) => node.moduleKey === "study");
    const nodeById = new Map(studyNodes.map((node) => [node.id, node]));
    const sourceKeys = new Set(sourceRows.map(({ sourceCollection, row }) => sourceCollection + ":" + String(row.id)));
    const nodeIdBySourceKey = new Map(sourceRows.map(({ sourceCollection, row }) => [
      sourceCollection + ":" + String(row.id),
      legacyMigrationActivityId("study-node", sourceCollection, row.id),
    ]));
    const pending = [...sourceRows];
    let importedCount = 0;
    let madeProgress = true;

    while (pending.length && madeProgress) {
      madeProgress = false;
      for (let index = pending.length - 1; index >= 0; index -= 1) {
        const entry = pending[index];
        const sourceKey = entry.sourceCollection + ":" + String(entry.row.id);
        const parentReference = studyParentReference(entry.sourceCollection, entry.row, sourceKeys, studyNodes);
        let parentId = null;
        let parentNode = null;
        if (parentReference?.nodeId) {
          parentId = parentReference.nodeId;
          parentNode = nodeById.get(parentId) || null;
        } else if (parentReference?.sourceKey) {
          parentId = nodeIdBySourceKey.get(parentReference.sourceKey) || null;
          parentNode = parentId ? nodeById.get(parentId) || null : null;
          if (!parentNode) continue;
        }

        const nodeId = nodeIdBySourceKey.get(sourceKey);
        await importStudyNode(uid, entry.row, entry.sourceCollection, nodeId, parentId, parentNode);
        const node = (await getDoc(doc(db, ...userPath(uid, "nodes", nodeId)))).data();
        nodeById.set(nodeId, { id: nodeId, ...node });
        pending.splice(index, 1);
        importedCount += 1;
        madeProgress = true;
      }
    }

    // Broken or cyclic legacy parent references are preserved in legacyData;
    // import the affected records at the root rather than losing the source.
    for (const entry of pending) {
      const sourceKey = entry.sourceCollection + ":" + String(entry.row.id);
      const nodeId = nodeIdBySourceKey.get(sourceKey);
      await importStudyNode(uid, entry.row, entry.sourceCollection, nodeId, null, null);
      const node = (await getDoc(doc(db, ...userPath(uid, "nodes", nodeId)))).data();
      nodeById.set(nodeId, { id: nodeId, ...node });
      importedCount += 1;
    }
    return importedCount;
  });
}

export async function getLegacyCounts(uid, pageId = null) {
  if (!uid) throw new Error("uid is required.");
  const migrationKey = pageId ? `habits-to-${pageId}` : "habits-to-standalone";
  const [pomodoro, tasks, exercise, weights, habits, habitsMigration, studyPrograms, subjects, studySubjects, studyContents, study] = await Promise.all([
    getCollection(uid, "pomodoroSessions"),
    getCollection(uid, "tasks"),
    getCollection(uid, "exerciseLogs"),
    getCollection(uid, "weightLogs"),
    getCollection(uid, "meta"),
    getDoc(doc(db, ...userPath(uid, "migrations", migrationKey))),
    getCollection(uid, "studyPrograms"),
    getCollection(uid, "subjects"),
    getCollection(uid, "studySubjects"),
    getCollection(uid, "studyContents"),
    getCollection(uid, "study"),
  ]);
  return {
    pomodoro: pomodoro.length,
    tasks: tasks.length,
    exercise: exercise.length,
    weights: weights.length,
    habits: habits.find((row) => row.id === "habitList")?.habits?.length || 0,
    habitsImported: habitsMigration.exists() && habitsMigration.data()?.status === "completed",
    study: studyPrograms.length + subjects.length + studySubjects.length + studyContents.length + study.length,
  };
}
