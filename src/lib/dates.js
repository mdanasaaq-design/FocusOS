// Shared date contracts for persisted date-only values and configured user time zones.
// Date keys are canonical Gregorian YYYY-MM-DD strings, not UTC timestamps.

const getDefaultTimeZone = () => typeof document !== "undefined"
  ? document.documentElement.dataset.timeZone || undefined
  : undefined;

function keyFromParts(year, month, day) {
  return String(year).padStart(4, "0") + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

function utcDateFromParts(year, month, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

export function parseDateKey(value) {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = utcDateFromParts(year, month, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { year, month, day, ordinal: Math.floor(date.getTime() / 86400000) };
}

export function isValidDateKey(value) {
  return parseDateKey(value) !== null;
}

export function todayKey(value = new Date(), timeZone = getDefaultTimeZone()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const options = { year: "numeric", month: "2-digit", day: "2-digit" };
  if (timeZone) options.timeZone = timeZone;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", options).formatToParts(date);
    const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
    const key = values.year && values.month && values.day ? keyFromParts(values.year, values.month, values.day) : "";
    return isValidDateKey(key) ? key : "";
  } catch {
    return "";
  }
}

export function shiftDateKey(dateKey, amount) {
  const parsed = parseDateKey(dateKey);
  const offset = Number(amount);
  if (!parsed || !Number.isSafeInteger(offset)) return "";
  const date = utcDateFromParts(parsed.year, parsed.month, parsed.day + offset);
  if (Number.isNaN(date.getTime())) return "";
  const shiftedKey = keyFromParts(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  return isValidDateKey(shiftedKey) ? shiftedKey : "";
}

export function daysBetweenDateKeys(startDateKey, endDateKey) {
  const start = parseDateKey(startDateKey);
  const end = parseDateKey(endDateKey);
  if (!start || !end) return null;
  return end.ordinal - start.ordinal;
}

function asDateKey(value, timeZone) {
  if (isValidDateKey(value)) return value;
  return todayKey(value, timeZone);
}

export function daysUntil(dateValue, referenceDate = new Date(), timeZone = getDefaultTimeZone()) {
  const targetKey = asDateKey(dateValue, timeZone);
  const referenceKey = isValidDateKey(referenceDate) ? referenceDate : todayKey(referenceDate, timeZone);
  if (!targetKey || !referenceKey) return Number.NaN;
  return daysBetweenDateKeys(referenceKey, targetKey);
}

export function formatDate(value, locale = "en-IN", timeZone = getDefaultTimeZone(), options = {}) {
  let date;
  let effectiveTimeZone = timeZone;
  const parsed = parseDateKey(value);
  if (parsed) {
    date = utcDateFromParts(parsed.year, parsed.month, parsed.day);
    date.setUTCHours(12, 0, 0, 0);
    effectiveTimeZone = "UTC";
  } else {
    date = value instanceof Date ? value : new Date(value);
  }
  if (Number.isNaN(date.getTime())) return "";
  const formatOptions = { day: "2-digit", month: "short", year: "numeric", ...options };
  if (effectiveTimeZone) formatOptions.timeZone = effectiveTimeZone;
  try {
    return new Intl.DateTimeFormat(locale || "en-IN", formatOptions).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat("en-IN", formatOptions).format(date);
    } catch {
      return new Intl.DateTimeFormat("en-IN", { ...formatOptions, timeZone: "UTC" }).format(date);
    }
  }
}

export function last30Days(timeZone = getDefaultTimeZone(), referenceDate = new Date()) {
  const today = todayKey(referenceDate, timeZone);
  if (!today) return [];
  return Array.from({ length: 30 }, (_, index) => shiftDateKey(today, index - 29));
}

// Returned Date objects remain local-noon cells for existing UI compatibility.
// Their canonical date-only identity is the key field.
export function getMonthGrid(year, month, weekStartsOn = 0) {
  const requestedStart = Number(weekStartsOn);
  const startDay = Number.isInteger(requestedStart) && requestedStart >= 0 && requestedStart <= 6 ? requestedStart : 0;
  if (!Number.isInteger(Number(year)) || !Number.isInteger(Number(month)) || Number(month) < 0 || Number(month) > 11) return [];
  const firstOfMonth = new Date(0);
  firstOfMonth.setHours(12, 0, 0, 0);
  firstOfMonth.setFullYear(Number(year), Number(month), 1);
  const resolvedYear = firstOfMonth.getFullYear();
  const resolvedMonth = firstOfMonth.getMonth();
  const startOffset = (firstOfMonth.getDay() - startDay + 7) % 7;
  const gridStart = new Date(resolvedYear, resolvedMonth, 1 - startOffset, 12, 0, 0, 0);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    date.setHours(12, 0, 0, 0);
    const key = keyFromParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return { date, key, inMonth: date.getFullYear() === resolvedYear && date.getMonth() === resolvedMonth };
  });
}

function localDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return keyFromParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function isSameDay(a, b, timeZone) {
  // Preserve legacy host-local behavior for existing callers that have not
  // yet migrated to explicit timezone/date-key inputs.
  const first = timeZone ? asDateKey(a, timeZone) : (isValidDateKey(a) ? a : localDateKey(a));
  const second = timeZone ? asDateKey(b, timeZone) : (isValidDateKey(b) ? b : localDateKey(b));
  return Boolean(first && second && first === second);
}

export function timeOfDayGreeting(date = new Date(), timeZone = getDefaultTimeZone()) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) return "Good night";
  let hour;
  try {
    hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", ...(timeZone ? { timeZone } : {}) }).format(value));
  } catch {
    hour = value.getHours();
  }
  if (hour < 5 || hour >= 21) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Daily streaks include the previous day while today's check-in is still pending.
// Date-key arithmetic uses UTC ordinals, independent of DST and host time zone.
export function currentStreak(logs = {}, habitId, timeZone = getDefaultTimeZone(), referenceDate = new Date()) {
  let cursor = todayKey(referenceDate, timeZone);
  if (!cursor) return 0;
  if (!logs?.[cursor]?.[habitId]) cursor = shiftDateKey(cursor, -1);
  let streak = 0;
  while (cursor && logs?.[cursor]?.[habitId]) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function getWeekdayLabels(locale = "en-IN", weekStartsOn = 0) {
  const requestedStart = Number(weekStartsOn);
  const startDay = Number.isInteger(requestedStart) && requestedStart >= 0 && requestedStart <= 6 ? requestedStart : 0;
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat(locale || "en-IN", { weekday: "short", timeZone: "UTC" });
  } catch {
    formatter = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });
  }
  const sunday = utcDateFromParts(2026, 1, 4).getTime();
  return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(sunday + ((startDay + index) % 7) * 86400000)));
}
