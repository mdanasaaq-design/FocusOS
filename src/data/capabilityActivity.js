import { isValidDateKey } from "../lib/dates.js";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit as firestoreLimit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { subscribeById } from "./livePages.js";
import { nextScheduledDate } from "./planning.js";
import { db } from "../lib/firebase";

const path = (uid) => ["users", uid, "activity"];

export function normalizeActivity(activity = {}) {
  const pageIds = [...new Set([
    ...(Array.isArray(activity.pageIds) ? activity.pageIds : []),
    ...(activity.pageId ? [activity.pageId] : []),
  ].filter((id) => typeof id === "string" && id.trim()))];
  return {
    pageId: activity.pageId || pageIds[0] || null,
    pageIds,
    nodeId: activity.nodeId || null,
    capability: activity.capability || "activity",
    type: activity.type || "activity",
    title: String(activity.title || "").trim(),
    date: activity.date || null,
    status: activity.status || "completed",
    durationMinutes: Number.isFinite(Number(activity.durationMinutes)) ? Number(activity.durationMinutes) : null,
    dueDate: activity.dueDate || null,
    priority: activity.priority || null,
    value: activity.value ?? null,
    unit: activity.unit || null,
    metadata: activity.metadata && typeof activity.metadata === "object" && !Array.isArray(activity.metadata) ? activity.metadata : {},
    targetId: activity.targetId || null,
    scheduleId: activity.scheduleId || null,
    source: activity.source || "page",
    deletedAt: activity.deletedAt || null,
  };
}

export function createCapabilityActivityId(uid) {
  if (!uid) throw new Error("uid is required.");
  return doc(collection(db, ...path(uid))).id;
}

// A repeated create after an unknown commit result must never overwrite
// edits made between the first write and the retry.
export async function createActivityOnce(uid, id, activity) {
  if (!uid || !id || !activity?.type) throw new Error("Missing activity identity.");
  const ref = doc(db, ...path(uid), id);
  await runTransaction(db, async (transaction) => {
    const previous = (await transaction.get(ref)).data();
    if (previous) {
      if (previous.type !== activity.type) throw new Error("This save ID belongs to another record.");
      return;
    }
    if (activity.type === "task") {
      if (activity.targetId) {
        const goal = (await transaction.get(doc(db, ...path(uid), activity.targetId))).data();
        if (goal?.type !== "goal" || goal.deletedAt || goal.status === "archived") throw new Error("Goal unavailable.");
      }
      for (const pageId of normalizeActivity(activity).pageIds) {
        const page = (await transaction.get(doc(db, "users", uid, "pages", pageId))).data();
        if (!page || page.trashedAt || page.archived) throw new Error("A selected Page is unavailable. Check your links before retrying.");
      }
    }
    transaction.set(ref, { ...normalizeActivity(activity), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  });
  return ref;
}

export async function addCapabilityActivity(uid, activity = {}) {
  if (!uid) throw new Error("uid is required.");
  if (!activity.type) throw new Error("activity.type is required.");
  return addDoc(collection(db, ...path(uid)), { ...normalizeActivity(activity), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}

// Migration retries may attach a Page, never replace the user's current fields.
export async function setImportedCapabilityActivity(uid, activityId, activity, expectedExisting = false) {
  if (!uid || !activityId || !activity?.type) throw new Error("Missing import identity.");
  const ref = doc(db, ...path(uid), activityId);
  await runTransaction(db, async tx => {
    const current = (await tx.get(ref)).data();
    if (!current) {
      if (expectedExisting) throw new Error("The imported record was removed. Refresh before retrying.");
      tx.set(ref, { ...normalizeActivity(activity), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      return;
    }
    const source = activity.metadata;
    if (current.type !== activity.type || current.metadata?.migratedFrom !== source.migratedFrom ||
        String(current.metadata?.sourceId) !== String(source.sourceId) ||
        (activity.type === "habit_checkin" && current.metadata?.habitId !== source.habitId)) {
      throw new Error("Import stopped because a different record uses this ID.");
    }
    if (!activity.pageId || current.deletedAt) return;
    const links = Array.isArray(current.pageIds) ? current.pageIds : [];
    const pageIds = [...new Set([...links, current.pageId, activity.pageId].filter(Boolean))];
    if (!current.pageId || pageIds.some(id => !links.includes(id))) {
      tx.update(ref, { pageId: current.pageId || activity.pageId, pageIds, updatedAt: serverTimestamp() });
    }
  });
}

export async function setCapabilityActivity(uid, activityId, activity = {}) {
  if (!uid || !activityId) throw new Error("uid and activityId are required.");
  const ref = doc(db, ...path(uid), activityId);
  const existing = await getDoc(ref);
  const data = { ...normalizeActivity(activity), updatedAt: serverTimestamp() };
  if (!existing.exists()) data.createdAt = serverTimestamp();
  return setDoc(ref, data, { merge: true });
}

// A deadline belongs to its due date even if the task was created years ago.
export function subscribeDueTasks(uid, first, last, cb, onError) {
  const window = query(collection(db, ...path(uid)), where("dueDate", ">=", first), where("dueDate", "<=", last));
  return onSnapshot(window, (snapshot) => cb(snapshot.docs.map((entry) =>
    ({ ...entry.data(), id: entry.id })).filter((item) => !item.deletedAt && item.type === "task")), onError);
}

export function subscribeCapabilityActivity(uid, { pageId, capabilities, limit = 0, sinceDate = null, onError } = {}, cb) {
  if (!uid) return () => {};
  let primaryItems = null;
  let associatedItems = pageId ? null : [];

  const emit = () => {
    if (!primaryItems || !associatedItems) return;
    const merged = new Map();
    [...primaryItems, ...associatedItems].forEach((item) => merged.set(item.id, item));
    let items = [...merged.values()];
    if (Array.isArray(capabilities) && capabilities.length) {
      const allowed = new Set(capabilities);
      items = items.filter((item) => allowed.has(item.capability));
    }
    items = items.filter((item) => item.type !== "priority_order" && !item.deletedAt && (!sinceDate || String(item.date || "") >= sinceDate));
    items.sort((a, b) => String(b.date || b.dueDate || "").localeCompare(String(a.date || a.dueDate || "")));
    cb(limit > 0 ? items.slice(0, limit) : items);
  };

  if (pageId) {
    const base = collection(db, ...path(uid));
    function stop() {
      stopPrimary();
      stopAssociated();
    }
    function failed(error) {
      stop();
      onError?.(error);
    }
    const stopPrimary = subscribeById(query(base, where("pageId", "==", pageId)), rows => {
      primaryItems = rows;
      emit();
    }, failed);
    const stopAssociated = subscribeById(query(base, where("pageIds", "array-contains", pageId)), rows => {
      associatedItems = rows;
      emit();
    }, failed);
    return stop;
  }

  if (!sinceDate && !limit) {
    const base = collection(db, ...path(uid));
    const keys = Array.isArray(capabilities) ? [...new Set(capabilities)] : [];
    const source = keys.length && keys.length <= 30 ? query(base, where("capability", "in", keys)) : base;
    return subscribeById(source, rows => {
      primaryItems = rows;
      emit();
    }, onError);
  }

  const constraints = [];
  if (sinceDate) constraints.push(where("date", ">=", sinceDate));
  constraints.push(orderBy("date", "desc"));
  if (limit > 0) constraints.push(firestoreLimit(limit));
  return onSnapshot(query(collection(db, ...path(uid)), ...constraints), (snap) => {
    primaryItems = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
    associatedItems = [];
    emit();
  }, onError);
}

export async function updateCapabilityActivity(uid, activityId, patch = {}) {
  if (!uid || !activityId) throw new Error("updateCapabilityActivity: uid and activityId are required.");
  return updateDoc(doc(db, ...path(uid), activityId), { ...patch, updatedAt: serverTimestamp() });
}


export async function restoreCapabilityActivity(uid, activityId) {
  if (!uid || !activityId) throw new Error("restoreCapabilityActivity: uid and activityId are required.");
  return updateDoc(doc(db, ...path(uid), activityId), { deletedAt: null, updatedAt: serverTimestamp() });
}

export async function softDeleteCapabilityActivity(uid, activityId) {
  if (!uid || !activityId) throw new Error("softDeleteCapabilityActivity: uid and activityId are required.");
  return updateDoc(doc(db, ...path(uid), activityId), { deletedAt: serverTimestamp(), updatedAt: serverTimestamp() });
}

export async function deleteCapabilityActivity(uid, activityId) {
  if (!uid || !activityId) throw new Error("deleteCapabilityActivity: uid and activityId are required.");
  return deleteDoc(doc(db, ...path(uid), activityId));
}

// A transaction publishes the completed state only after the successor, if
// required, has also been committed. Keep its ID through reopen/retry cycles.
export async function setTaskCompletion(uid, id, completedAt, timeZone) {
  if (!uid || !id) throw new Error("Missing task identity.");
  const records = collection(db, ...path(uid));
  const ref = doc(records, id);
  const successor = doc(records);
  // Older recurring tasks linked only from child to parent. Look up that
  // link before reopening, without modifying any existing successor.
  const legacy = completedAt ? null : await getDocs(query(records, where("scheduleId", "==", id), firestoreLimit(2)));
  await runTransaction(db, async tx => {
    const task = (await tx.get(ref)).data();
    if (task?.type !== "task" || task.deletedAt) throw new Error("Task no longer available.");
    const status = completedAt ? "completed" : "open";
    if (task.status === status) return;
    const patch = { status, completedAt, updatedAt: serverTimestamp() };
    if (legacy && !task.nextOccurrenceId) {
      const previous = legacy.docs.find(entry => entry.data().metadata?.generatedFrom === id);
      if (previous) patch.nextOccurrenceId = previous.id;
    }
    const recurrence = task.metadata?.recurrence;
    if (completedAt && recurrence && recurrence !== "none" && !task.nextOccurrenceId) {
      const dueDate = nextScheduledDate(task.dueDate || completedAt, recurrence, timeZone, task.metadata.startDate);
      if (!dueDate) throw new Error("Unknown task recurrence.");
      const next = normalizeActivity({
        ...task, date: completedAt, dueDate, status: "open", scheduleId: id,
        metadata: { ...task.metadata, startDate: task.metadata.startDate || task.dueDate || completedAt, generatedFrom: id },
      });
      tx.set(successor, { ...next, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      patch.nextOccurrenceId = successor.id;
    }
    tx.update(ref, patch);
  });
}

// Details and placement links have separate editors. Only compare the
// editable projection captured on first input, never a later live snapshot.
export function taskRevision(task, group) {
  if (group === "links") {
    const pageIds = Array.isArray(task.pageIds) ? task.pageIds : (task.pageId ? [task.pageId] : []);
    return { pageId: task.pageId || null, pageIds: [...new Set(pageIds)].sort() };
  }
  if (group === "details") {
    return { title: task.title || "", dueDate: task.dueDate || null, priority: task.priority || "" };
  }
  throw new Error("Unknown task editor.");
}

export function saveTaskRevision(uid, id, group, baseline, proposal) {
  if (!uid || !id || !baseline) throw new Error("Missing original task.");
  const ref = doc(db, ...path(uid), id);
  const next = taskRevision(proposal, group);
  if (group === "details") {
    next.title = next.title.trim();
    if (!next.title) throw new Error("Task title is required.");
    if (next.dueDate && !isValidDateKey(next.dueDate)) throw new Error("Choose a valid due date.");
    if (!["", "low", "normal", "high"].includes(next.priority)) throw new Error("Choose a valid priority.");
  } else if ((next.pageIds.length && !next.pageIds.includes(next.pageId)) ||
      (!next.pageIds.length && next.pageId)) throw new Error("Check the primary Page.");
  return runTransaction(db, async tx => {
    const task = (await tx.get(ref)).data();
    if (!task || task.deletedAt || task.type !== "task") throw new Error("Task no longer available.");
    const current = taskRevision(task, group);
    if (group === "details" && task.metadata?.startTime && next.dueDate !== current.dueDate) {
      throw new Error("Move timed tasks in Calendar Day view to check for conflicts.");
    }
    if (JSON.stringify(current) === JSON.stringify(next)) return;
    if (JSON.stringify(current) !== JSON.stringify(taskRevision(baseline, group))) {
      throw new Error("Task changed elsewhere. Copy your draft, then cancel to see the saved version.");
    }
    if (group === "links") {
      for (const pageId of next.pageIds) {
        if (current.pageIds.includes(pageId)) continue;
        const page = (await tx.get(doc(db, "users", uid, "pages", pageId))).data();
        if (!page || page.trashedAt || page.archived) throw new Error("A selected Page is unavailable.");
      }
    }
    tx.update(ref, { ...next, updatedAt: serverTimestamp() });
  });
}

// Include steps even when a task's Page links later change.
export function subscribeGoalLinks(uid, cb, onError) {
  return subscribeById(query(collection(db, ...path(uid)), where("source", "==", "goal")), cb, onError);
}
