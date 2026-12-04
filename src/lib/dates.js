// Central date helpers so every page agrees on "today" and day-math.

export function todayKey(d = new Date(), timeZone = typeof document !== "undefined" ? document.documentElement.dataset.timeZone : undefined) {
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  const options = { year: "numeric", month: "2-digit", day: "2-digit" };
  if (timeZone) options.timeZone = timeZone;
  const parts = new Intl.DateTimeFormat("en-CA", options).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return values.year && values.month && values.day ? `${values.year}-${values.month}-${values.day}` : "";
}

export function daysUntil(dateStr) {
  const target = new Date(dateStr + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffMs = target - now;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function last30Days(
  timeZone = typeof document !== "undefined" ? document.documentElement.dataset.timeZone : undefined,
  referenceDate = new Date()
) {
  const today = todayKey(referenceDate, timeZone);
  if (!today) return [];
  const days = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    days.push(shiftDateKey(today, -offset));
  }
  return days;
}

// Builds a 6x7 grid of Date objects for a calendar month view,
// padded with the trailing days of the previous month and leading
// days of the next month so every week row is complete.
export function getMonthGrid(year, month, weekStartsOn = 0) {
  const requestedStart = Number(weekStartsOn);
  const startDay = Number.isInteger(requestedStart) && requestedStart >= 0 && requestedStart <= 6 ? requestedStart : 0;
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = (firstOfMonth.getDay() - startDay + 7) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    cells.push({
      date: d,
      key: todayKey(d),
      inMonth: d.getMonth() === month,
    });
  }
  return cells;
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function timeOfDayGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

function shiftDateKey(dateKey, amount) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ""));
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + amount));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

// Daily streaks include the previous day when today's check-in is still
// pending. Date-key arithmetic is UTC-based so DST and host-zone changes
// cannot skip or duplicate a calendar day.
export function currentStreak(
  logs,
  habitId,
  timeZone = typeof document !== "undefined" ? document.documentElement.dataset.timeZone : undefined,
  referenceDate = new Date()
) {
  let cursor = todayKey(referenceDate, timeZone);
  if (!cursor) return 0;
  if (!logs[cursor]?.[habitId]) cursor = shiftDateKey(cursor, -1);
  let streak = 0;
  while (cursor && logs[cursor]?.[habitId]) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}


export function getWeekdayLabels(locale = "en-IN", weekStartsOn = 0) {
  const requestedStart = Number(weekStartsOn);
  const startDay = Number.isInteger(requestedStart) && requestedStart >= 0 && requestedStart <= 6 ? requestedStart : 0;
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const sunday = new Date(2026, 0, 4);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday);
    date.setDate(sunday.getDate() + ((startDay + index) % 7));
    return formatter.format(date);
  });
}
