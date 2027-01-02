import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase.js";
import { normalizeActivity } from "./capabilityActivity.js";
import { checkPlan } from "../domain/dayPlan.js";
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
    tx.set(ref, { type: "priority_order", day, taskIds: ids, updatedAt: serverTimestamp() });
  });
}
