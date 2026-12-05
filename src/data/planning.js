import { todayKey } from "../lib/dates.js";

export const TARGET_TYPES = ["count", "duration", "value", "percentage"];
export const SCHEDULE_TYPES = ["none", "daily", "weekly", "monthly"];

export function createTarget({ title, target, unit = "", period = "open", type = "value" } = {}) {
  return { title: String(title || "").trim(), target: Number(target) || 0, unit: String(unit || ""), period: period || "open", type: TARGET_TYPES.includes(type) ? type : "value" };
}

export function createSchedule({ recurrence = "none", startDate, timezone = null } = {}) {
  const resolvedStartDate = startDate || todayKey(new Date(), timezone || undefined);
  return { recurrence: SCHEDULE_TYPES.includes(recurrence) ? recurrence : "none", startDate: resolvedStartDate, timezone };
}

function asDateKey(value, timeZone) {
  if (typeof value === "string" && /^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return value;
  return value instanceof Date && !Number.isNaN(value.getTime()) ? todayKey(value, timeZone) : null;
}

function normalizedWeekStart(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 6 ? number : 0;
}

export function periodStart(period, reference = new Date(), timeZone, weekStartsOn = 0) {
  const key = asDateKey(reference, timeZone);
  if (!key) return null;
  if (period === "daily") return key;
  const date = new Date(`${key}T00:00:00.000Z`);
  if (period === "weekly") {
    const day = date.getUTCDay();
    date.setUTCDate(date.getUTCDate() - ((day - normalizedWeekStart(weekStartsOn) + 7) % 7));
    return date.toISOString().slice(0, 10);
  }
  if (period === "monthly") return `${key.slice(0, 7)}-01`;
  return null;
}

export function periodEnd(period, reference = new Date(), timeZone, weekStartsOn = 0) {
  const key = asDateKey(reference, timeZone);
  if (!key) return null;
  if (period === "daily") return key;
  const date = new Date(`${key}T00:00:00.000Z`);
  if (period === "weekly") {
    const day = date.getUTCDay();
    date.setUTCDate(date.getUTCDate() + (6 - ((day - normalizedWeekStart(weekStartsOn) + 7) % 7)));
    return date.toISOString().slice(0, 10);
  }
  if (period === "monthly") {
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + 1);
    date.setUTCDate(0);
    return date.toISOString().slice(0, 10);
  }
  return null;
}

export function isInTargetPeriod(date, period, reference = new Date(), timeZone, weekStartsOn = 0) {
  if (!period || period === "open") return true;
  const key = asDateKey(date, timeZone);
  const start = periodStart(period, reference, timeZone, weekStartsOn);
  const end = periodEnd(period, reference, timeZone, weekStartsOn);
  if (!key || !start || !end) return false;
  return key >= start && key <= end;
}

export function nextScheduledDate(currentDate, recurrence, timeZone) {
  const next = new Date(currentDate || new Date());
  if (recurrence === "daily") next.setDate(next.getDate() + 1);
  else if (recurrence === "weekly") next.setDate(next.getDate() + 7);
  else if (recurrence === "monthly") next.setMonth(next.getMonth() + 1);
  else return null;
  return todayKey(next, timeZone);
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
