import { getHabitPeriodKey } from "../data/habitRules.js";
import { isValidDateKey } from "../lib/dates.js";

function periodKey(date, period, weekStart) {
  if (!isValidDateKey(date)) return null;
  if (period === "yearly") return date.slice(0, 4);
  if (!period || period === "open") return "all";
  return getHabitPeriodKey(date, period, weekStart);
}

// Derive contributions from current records so re-opening a task reverses
// the contribution without a second write or a counter to repair.
export function goalProgress(goal, records, today, weekStart = 0) {
  const period = goal.metadata?.period ?? "open";
  const current = periodKey(today, period, weekStart);
  const thisWeek = periodKey(today, "weekly", weekStart);
  const unique = new Map(records.map(item => [item.id, item]));
  const steps = [];
  let value = 0, weekly = 0;
  for (const item of unique.values()) {
    if (item.deletedAt || (item.targetId || item.metadata?.goalId) !== goal.id) continue;
    const step = item.type === "task";
    if (!step && item.type !== "goal_progress") continue;
    if (step) steps.push(item);
    if (item.status !== "completed") continue;
    const date = step ? item.completedAt : item.date;
    const amount = Number(step ? item.metadata?.contribution : item.value);
    if (!Number.isFinite(amount) || !isValidDateKey(date) || date > today) continue;
    if (periodKey(date, period, weekStart) === current) value += amount;
    if (periodKey(date, "weekly", weekStart) === thisWeek) weekly += amount;
  }
  return { steps, done: steps.filter(s => s.status === "completed").length,
    value: Number(value.toFixed(6)), weekly: Number(weekly.toFixed(6)) };
}
