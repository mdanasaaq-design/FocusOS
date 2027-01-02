import { todayKey, shiftDateKey, isValidDateKey } from "../lib/dates.js";

export const TARGET_TYPES = ["count", "duration", "value", "percentage"];
export const SCHEDULE_TYPES = ["none", "daily", "weekly", "monthly"];

export function createTarget({ title, target, unit = "", period = "open", type = "value" } = {}) {
  return { title: String(title || "").trim(), target: Number(target) || 0, unit: String(unit || ""), period: period || "open", type: TARGET_TYPES.includes(type) ? type : "value" };
}

export function createSchedule({ recurrence = "none", startDate, timezone = null } = {}) {
  const resolvedStartDate = startDate || todayKey(new Date(), timezone || undefined);
  return { recurrence: SCHEDULE_TYPES.includes(recurrence) ? recurrence : "none", startDate: resolvedStartDate, timezone };
}

export function periodStart(period, reference = new Date(), timeZone) {
  const date = new Date(reference);
  if (period === "daily") return todayKey(date, timeZone);
  if (period === "weekly") {
    const day = date.getDay();
    date.setDate(date.getDate() - day);
    return todayKey(date, timeZone);
  }
  if (period === "monthly") return todayKey(new Date(date.getFullYear(), date.getMonth(), 1), timeZone);
  return null;
}

export function periodEnd(period, reference = new Date(), timeZone) {
  const date = new Date(reference);
  if (period === "daily") return todayKey(date, timeZone);
  if (period === "weekly") {
    const day = date.getDay();
    date.setDate(date.getDate() + (6 - day));
    return todayKey(date, timeZone);
  }
  if (period === "monthly") return todayKey(new Date(date.getFullYear(), date.getMonth() + 1, 0), timeZone);
  return null;
}

export function isInTargetPeriod(date, period, reference = new Date(), timeZone) {
  if (!period || period === "open") return true;
  const key = todayKey(new Date(date), timeZone);
  const start = periodStart(period, reference, timeZone);
  const end = periodEnd(period, reference, timeZone);
  if (!key || !start || !end) return false;
  return key >= start && key <= end;
}

export function nextScheduledDate(currentDate, recurrence, timeZone, anchor) {
  const day = currentDate || todayKey(new Date(), timeZone);
  if (!isValidDateKey(day)) throw new Error("Invalid recurring task date.");
  if (recurrence === "daily") return shiftDateKey(day, 1);
  if (recurrence === "weekly") return shiftDateKey(day, 7);
  if (recurrence !== "monthly") return null;
  const next = new Date(day + "T00:00:00Z");
  const original = isValidDateKey(anchor) ? Number(anchor.slice(-2)) : next.getUTCDate();
  next.setUTCMonth(next.getUTCMonth() + 2, 0);
  next.setUTCDate(Math.min(original, next.getUTCDate()));
  return next.toISOString().slice(0, 10);
}

export function summarizeInsights(items = [], { range = 7, targetId = null, target = null, timeZone, reference = new Date() } = {}) {
  const days = Array.from({ length: range }, (_, index) => {
    const date = new Date(reference);
    date.setDate(date.getDate() - (range - 1 - index));
    const key = todayKey(date, timeZone);
    const dayItems = items.filter((item) => item.date === key && !item.deletedAt && (!targetId || item.targetId === targetId));
    return {
      date: key,
      count: dayItems.length,
      minutes: dayItems.reduce((sum, item) => sum + Number(item.durationMinutes || 0), 0),
      value: dayItems.reduce((sum, item) => sum + Number(item.value || 0), 0),
    };
  });
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const value = days.reduce((sum, day) => sum + day.value, 0);
  const minutes = days.reduce((sum, day) => sum + day.minutes, 0);
  return { days, total, value, minutes, target, percent: target ? Math.min(100, Math.round((value / Math.max(1, Number(target))) * 100)) : null };
}
