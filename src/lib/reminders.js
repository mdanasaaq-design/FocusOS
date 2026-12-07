// Reminder recurrence is stored as structured data on a single document
// (title, anchor date, repeat rule) — never expanded into duplicate
// per-occurrence documents. These helpers compute occurrences on the fly.

const REMINDER_TYPES = [
  { id: "birthday", label: "Birthday" },
  { id: "anniversary", label: "Anniversary" },
  { id: "exam", label: "Exam" },
  { id: "assignment", label: "Assignment" },
  { id: "payment", label: "Payment" },
  { id: "personal", label: "Personal" },
  { id: "custom", label: "Custom" },
];

const REPEAT_OPTIONS = [
  { id: "never", label: "Never" },
  { id: "daily", label: "Every day" },
  { id: "weekly", label: "Every week" },
  { id: "monthly", label: "Every month" },
  { id: "yearly", label: "Every year" },
];

function atMidnight(d) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function dateKeyFromLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(dateKey) {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateKey ? null : date;
}

export function occursOnDateKey(reminder, dateKey) {
  const anchorKey = reminder?.date;
  const anchor = dateFromKey(anchorKey);
  const date = dateFromKey(dateKey);
  if (!anchor || !date || dateKey < anchorKey) return false;

  switch (reminder.repeat) {
    case "daily":
      return true;
    case "weekly":
      return date.getUTCDay() === anchor.getUTCDay();
    case "monthly":
      return date.getUTCDate() === anchor.getUTCDate();
    case "yearly":
      return date.getUTCDate() === anchor.getUTCDate() && date.getUTCMonth() === anchor.getUTCMonth();
    case "never":
    default:
      return dateKey === anchorKey;
  }
}

export function occursOnDate(reminder, date) {
  return occursOnDateKey(reminder, dateKeyFromLocalDate(date));
}

// Page and Node filters are independent view constraints. An empty filter
// leaves that dimension unrestricted; filtering never mutates reminder data.
export function matchesCalendarFilters(item, { pageId = "all", nodeId = "all" } = {}) {
  if (!item || typeof item !== "object") return false;
  if (pageId !== "all") {
    const associatedPageIds = Array.isArray(item.pageIds) ? item.pageIds : [];
    if ((item.pageId || "") !== pageId && !associatedPageIds.includes(pageId)) return false;
  }
  if (nodeId !== "all" && (item.nodeId || "") !== nodeId) return false;
  return true;
}

export function nextOccurrence(reminder, from = new Date()) {
  if (!reminder || typeof reminder !== "object" || Array.isArray(reminder)) return null;
  if (!dateFromKey(reminder.date)) return null;

  const startDate = from instanceof Date ? from : new Date(from);
  if (Number.isNaN(startDate.getTime())) return null;

  const anchor = atMidnight(new Date(reminder.date + "T00:00:00"));
  const start = atMidnight(startDate);

  if (reminder.repeat === "never" || !reminder.repeat) {
    return anchor >= start ? anchor : null;
  }

  const cursor = new Date(Math.max(anchor.getTime(), start.getTime()));
  for (let i = 0; i < 366 * 5; i++) {
    if (occursOnDate(reminder, cursor)) return new Date(cursor);
    cursor.setDate(cursor.getDate() + 1);
  }
  return null;
}

export { REMINDER_TYPES, REPEAT_OPTIONS };