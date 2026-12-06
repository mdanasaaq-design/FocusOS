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
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : null;
  }
  return value instanceof Date && !Number.isNaN(value.getTime()) ? todayKey(value, timeZone) : null;
}

function shiftDateKey(dateKey, amount) {
  if (typeof dateKey !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(dateKey)) return null;
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey) return null;
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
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

export function nextScheduledDate(currentDate, recurrence, timeZone, anchorDate = currentDate) {
  const currentKey = asDateKey(currentDate || new Date(), timeZone);
  if (!currentKey) return null;
  const next = new Date(`${currentKey}T00:00:00.000Z`);
  if (recurrence === "daily") next.setUTCDate(next.getUTCDate() + 1);
  else if (recurrence === "weekly") next.setUTCDate(next.getUTCDate() + 7);
  else if (recurrence === "monthly") {
    const anchorKey = asDateKey(anchorDate || currentDate, timeZone) || currentKey;
    const anchorDay = Number(anchorKey.slice(8, 10));
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
    next.setUTCDate(Math.min(anchorDay, lastDay));
  } else return null;
  return next.toISOString().slice(0, 10);
}

export function summarizeInsights(items = [], { range = 7, targetId = null, target = null, timeZone, reference = new Date() } = {}) {
  const requestedRange = Number(range);
  const dayCount = Number.isInteger(requestedRange) ? Math.min(366, Math.max(1, requestedRange)) : 7;
  const anchorKey = todayKey(reference, timeZone);
  const days = Array.from({ length: dayCount }, (_, index) => {
    const key = anchorKey ? shiftDateKey(anchorKey, index - (dayCount - 1)) : null;
    const dayItems = items.filter((item) => key && item.date === key && !item.deletedAt && (!targetId || item.targetId === targetId));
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
