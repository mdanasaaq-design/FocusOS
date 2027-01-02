import { occursOnDateKey } from "../lib/reminders.js";
import { isValidDateKey, shiftDateKey } from "../lib/dates.js";

const counts = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

export function minuteOfDay(clock) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)) return null;
  return Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
}

export function clockAt(minutes) {
  return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, "0")).join(":");
}

// Interpret an explicit date as context for following clauses. Leave ambiguous
// hours in the title for review instead of guessing morning or evening.
export function previewDay(text, today, selected = today) {
  let day = selected;
  return text.split(/[,;\n]+/).map(part => part.trim()).filter(Boolean).map(part => {
    let start = "";
    let minutes = 30;
    const title = part.replace(/\b(today|tomorrow|\d{4}-\d{2}-\d{2})\b/i, match => {
      day = match.toLowerCase() === "today" ? today : match.toLowerCase() === "tomorrow" ? shiftDateKey(today, 1) : match;
      return "";
    }).replace(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|\b(?:at\s+)?(\d{1,2}):(\d{2})\b/i,
      (match, hour, minute, period, h24, m24) => {
        if (period && (+hour < 1 || +hour > 12)) return match;
        const h = period ? +hour % 12 + (period.toLowerCase() === "pm" ? 12 : 0) : +h24;
        const clock = String(h).padStart(2, "0") + ":" + (minute || m24 || "00");
        if (minuteOfDay(clock) == null) return match;
        start = clock;
        return "";
      }).replace(/\b(?:for\s+)?(\d+|[a-z]+)\s*(hours?|hrs?|minutes?|mins?)\b/i, (match, count, unit) => {
        const n = /^\d+$/.test(count) ? Number(count) : counts.indexOf(count.toLowerCase());
        if (n < 0) return match;
        minutes = n * (/^h/i.test(unit) ? 60 : 1);
        return "";
      }).replace(/\s+/g, " ").trim();
    return { title, day, start, minutes, priority: "normal" };
  });
}

export function checkPlan(rows) {
  if (!rows.length || rows.length > 12) throw new Error("Plan between 1 and 12 entries at a time.");
  const checked = [];
  for (const item of rows) {
    const title = item.title.trim();
    if (!title) throw new Error("Give each task a title.");
    if (!isValidDateKey(item.day)) throw new Error("Choose a date for " + title + ".");
    const start = minuteOfDay(item.start);
    if (start == null) throw new Error("When should " + title + " start?");
    const minutes = Number(item.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || start + minutes > 1440) {
      throw new Error("Choose a duration that fits this day for " + title + ".");
    }
    if (!["low", "normal", "high"].includes(item.priority)) throw new Error("Choose a priority for " + title + ".");
    const clash = checked.find(other => other.day === item.day &&
      minuteOfDay(other.start) < start + minutes && minuteOfDay(other.start) + other.minutes > start);
    if (clash) throw new Error(title + " overlaps " + clash.title + ". Adjust the time or duration.");
    checked.push({ ...item, title, minutes });
  }
  return checked;
}

export function scheduleOf(task) {
  return {
    day: task.dueDate, start: task.metadata?.startTime || "",
    minutes: task.metadata?.estimateMinutes ?? null, priority: task.priority || "",
  };
}

export function availability(tasks, events, proposal, exclude) {
  const blocks = [];
  function add(item, time, duration) {
    const start = minuteOfDay(time);
    if (start === null) return;
    const size = Number.isInteger(duration) && duration > 0 ? duration : 30;
    blocks.push({ title: item.title, start, end: Math.min(1440, start + size) });
  }
  for (const task of tasks) {
    if (task.id !== exclude && task.type === "task" && task.dueDate === proposal.day && !task.deletedAt) {
      add(task, task.metadata?.startTime, task.metadata?.estimateMinutes);
    }
  }
  for (const event of events) {
    if (occursOnDateKey(event, proposal.day)) add(event, event.time, event.durationMinutes);
  }
  blocks.sort((a, b) => a.start - b.start);
  const gaps = [];
  let cursor = 0;
  for (const block of blocks) {
    if (block.start > cursor) gaps.push([cursor, block.start]);
    cursor = Math.max(cursor, block.end);
  }
  if (cursor < 1440) gaps.push([cursor, 1440]);
  const start = minuteOfDay(proposal.start);
  const size = Number(proposal.minutes);
  const conflicts = blocks.filter(b => start !== null && b.start < start + size && b.end > start);
  const alternatives = gaps.filter(([a, b]) => b - a >= size)
    .map(([a, b]) => Math.max(a, Math.min(start ?? 540, b - size)))
    .sort((a, b) => Math.abs(a - start) - Math.abs(b - start)).slice(0, 3).map(clockAt);
  return { blocks, conflicts, alternatives, free: gaps.reduce((sum, [a, b]) => sum + b - a, 0) };
}
