import { collection, query, where, or, getDocsFromServer, increment, doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase.js";
import { normalizeActivity } from "./capabilityActivity.js";
import { availability, checkPlan, scheduleOf } from "../domain/dayPlan.js";
import { isValidDateKey } from "../lib/dates.js";

function record(uid, id) {
  if (!uid || !id || id.includes("/")) throw new Error("Invalid planner record.");
  return doc(db, "users", uid, "activity", id);
}

export async function confirmPlan(uid, attempt, rows, today, zone) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(attempt) || !isValidDateKey(today)) throw new Error("Invalid plan.");
  const tasks = checkPlan(rows);
  const refs = tasks.map((_, i) => record(uid, "capture_" + attempt + "_" + i));
  await runTransaction(db, async tx => {
    const existing = await Promise.all(refs.map(ref => tx.get(ref)));
    if (existing.every(row => row.data()?.metadata?.captureId === attempt)) return;
    if (existing.some(row => row.exists())) throw new Error("Part of this plan already exists. Review your saved tasks.");
    await guardSchedule(tx, uid, tasks);
    tasks.forEach(({ title, day, start, minutes, priority }, index) => {
      const task = normalizeActivity({
        type: "task", capability: "tasks", source: "planner", title, priority, date: today,
        dueDate: day, status: "open",
        metadata: { captureId: attempt, startTime: start, estimateMinutes: minutes, timezone: zone, recurrence: "none" },
      });
      tx.set(refs[index], { ...task, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    });
  });
  return refs.map(ref => ref.id);
}

function orderRef(uid, day) {
  if (!isValidDateKey(day)) throw new Error("Choose a valid day.");
  return record(uid, "priority_order_" + day);
}

export function subscribeOrder(uid, day, cb, onError) {
  return onSnapshot(orderRef(uid, day), snapshot => cb(snapshot.data()?.taskIds ?? []), onError);
}

export async function saveOrder(uid, day, before, ids) {
  if (!Array.isArray(ids) || ids.length > 3 || new Set(ids).size !== ids.length) throw new Error("Choose up to three different tasks.");
  const ref = orderRef(uid, day);
  await runTransaction(db, async tx => {
    const existing = (await tx.get(ref)).data();
    if (existing && existing.type !== "priority_order") throw new Error("This day has an incompatible record.");
    const current = JSON.stringify(existing?.taskIds ?? []);
    if (current === JSON.stringify(ids)) return;
    if (current !== JSON.stringify(before)) throw new Error("Priorities changed elsewhere. Review the current order.");
    const tasks = await Promise.all(ids.map(id => tx.get(record(uid, id))));
    if (tasks.some(snapshot => {
      const task = snapshot.data();
      return task?.type !== "task" || task.deletedAt || task.dueDate !== day;
    })) throw new Error("A task moved or was deleted. Review this day.");
    tx.set(ref, { type: "priority_order", day, taskIds: ids, updatedAt: serverTimestamp() }, { merge: true });
  });
}

// Read day revisions before server queries. A competing planner write causes
// Firestore to retry this entire callback, including the occupancy queries.
async function guardSchedule(tx, uid, rows, exclude, oldDay) {
  const days = [...new Set(rows.map(row => row.day))];
  const refs = [...new Set([...days, ...(oldDay ? [oldDay] : [])])].map(day => orderRef(uid, day));
  const snapshots = await Promise.all(refs.map(ref => tx.get(ref)));
  if (snapshots.some(s => s.exists() && s.data().type !== "priority_order")) throw new Error("Incompatible day record.");
  const read = async (name, filter) => {
    const result = await getDocsFromServer(query(collection(db, "users", uid, name), filter));
    return result.docs.map(s => ({ ...s.data(), id: s.id }));
  };
  const [tasks, events] = await Promise.all([
    read("activity", where("dueDate", "in", days)),
    read("reminders", or(where("date", "in", days), where("repeat", "in", ["daily", "weekly", "monthly", "yearly"]))),
  ]);
  for (const row of rows) {
    const { conflicts, alternatives } = availability(tasks, events, row, exclude);
    if (conflicts.length) {
      const hint = alternatives.length ? " Try " + alternatives.join(" or ") + "." : " Choose another day.";
      throw Object.assign(new Error(row.title + " overlaps " + conflicts.map(b => b.title).join(", ") + "." + hint), { conflict: true });
    }
  }
  refs.forEach((ref, i) => {
    const day = days[i] ?? oldDay;
    const patch = { type: "priority_order", day, scheduleRevision: increment(1) };
    tx.set(ref, patch, { merge: true });
  });
}

export function moveTask(uid, id, before, after) {
  const ref = record(uid, id);
  return runTransaction(db, async tx => {
    const task = (await tx.get(ref)).data();
    if (task?.type !== "task" || task.deletedAt || task.status === "completed") throw new Error("Task is no longer open.");
    const current = scheduleOf(task);
    if (JSON.stringify(current) !== JSON.stringify(before)) throw new Error("Schedule changed elsewhere. Reopen this task.");
    if (after.start) checkPlan([{ ...after, title: task.title, priority: after.priority || "normal" }]);
    else if (!isValidDateKey(after.day)) throw new Error("Invalid day.");
    await guardSchedule(tx, uid, [{ ...after, title: task.title }], id, before.day);
    tx.update(ref, { dueDate: after.day, priority: after.priority, "metadata.startTime": after.start,
      "metadata.estimateMinutes": after.minutes, updatedAt: serverTimestamp() });
  });
}
