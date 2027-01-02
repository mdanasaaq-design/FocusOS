const CADENCES = new Set(["daily", "weekly", "monthly"]);
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function parseDateKey(dateKey) {
  if (typeof dateKey !== "string" || !DATE_KEY.test(dateKey)) return null;
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function formatDateKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function normalizeHabitCadence(value) {
  return CADENCES.has(value) ? value : "daily";
}

export function normalizeHabitTargetCount(cadence, value) {
  const normalizedCadence = normalizeHabitCadence(cadence);
  const max = normalizedCadence === "daily" ? 1 : normalizedCadence === "weekly" ? 7 : 31;
  const count = Number(value);
  return Number.isInteger(count) ? Math.min(max, Math.max(1, count)) : 1;
}

export function getHabitPeriodKey(dateKey, cadence, weekStartsOn = 0) {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  const normalizedCadence = normalizeHabitCadence(cadence);
  if (normalizedCadence === "daily") return dateKey;
  if (normalizedCadence === "monthly") return dateKey.slice(0, 7);
  const requestedStart = Number(weekStartsOn);
  const startDay = Number.isInteger(requestedStart) && requestedStart >= 0 && requestedStart <= 6 ? requestedStart : 0;
  const offset = (date.getUTCDay() - startDay + 7) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return formatDateKey(date);
}

export function shiftHabitPeriodKey(periodKey, cadence, amount = -1) {
  const normalizedCadence = normalizeHabitCadence(cadence);
  if (normalizedCadence === "monthly") {
    if (typeof periodKey !== "string" || !/^\d{4}-\d{2}$/.test(periodKey)) return null;
    const [year, month] = periodKey.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1 + amount, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  }
  const date = parseDateKey(periodKey);
  if (!date) return null;
  date.setUTCDate(date.getUTCDate() + amount * (normalizedCadence === "weekly" ? 7 : 1));
  return formatDateKey(date);
}

export function getHabitCheckinId(habitId, dateKey) {
  if (!habitId || !parseDateKey(dateKey)) throw new Error("habitId and a valid dateKey are required.");
  const encodedId = encodeURIComponent(String(habitId));
  return `habit_checkin_${encodedId.length}_${encodedId}_${dateKey}`;
}

export function getHabitPeriodProgress(checkins, habitId, cadence, dateKey, targetCount = 1, weekStartsOn = 0) {
  const periodKey = getHabitPeriodKey(dateKey, cadence, weekStartsOn);
  if (!periodKey) return { periodKey: null, count: 0, target: normalizeHabitTargetCount(cadence, targetCount), complete: false, checkedInToday: false };
  const normalizedCadence = normalizeHabitCadence(cadence);
  const target = normalizeHabitTargetCount(normalizedCadence, targetCount);
  const periodDates = new Set();
  let checkedInToday = false;
  for (const checkin of checkins || []) {
    if (checkin.metadata?.habitId !== habitId || !checkin.date) continue;
    if (getHabitPeriodKey(checkin.date, normalizedCadence, weekStartsOn) !== periodKey) continue;
    periodDates.add(checkin.date);
    if (checkin.date === dateKey) checkedInToday = true;
  }
  const count = periodDates.size;
  return { periodKey, count, target, complete: count >= target, checkedInToday };
}

export function getHabitHistoryPeriods(checkins, habitId, cadence, dateKey, targetCount = 1, limit = 30, weekStartsOn = 0) {
  let periodKey = getHabitPeriodKey(dateKey, cadence, weekStartsOn);
  if (!periodKey) return [];
  const normalizedCadence = normalizeHabitCadence(cadence);
  const target = normalizeHabitTargetCount(normalizedCadence, targetCount);
  const datesByPeriod = new Map();
  for (const checkin of checkins || []) {
    if (checkin.metadata?.habitId !== habitId || !checkin.date) continue;
    const key = getHabitPeriodKey(checkin.date, normalizedCadence, weekStartsOn);
    if (!key) continue;
    if (!datesByPeriod.has(key)) datesByPeriod.set(key, new Set());
    datesByPeriod.get(key).add(checkin.date);
  }
  const history = [];
  const countLimit = Math.max(1, Math.min(520, Number(limit) || 30));
  for (let index = 0; index < countLimit && periodKey; index += 1) {
    const count = datesByPeriod.get(periodKey)?.size || 0;
    history.push({
      periodKey,
      count,
      target,
      status: count >= target ? "complete" : index === 0 ? "pending" : "missed",
    });
    periodKey = shiftHabitPeriodKey(periodKey, normalizedCadence, -1);
  }
  return history;
}

export function calculateHabitStreak(checkins, habitId, cadence, dateKey, targetCount = 1, weekStartsOn = 0) {
  let periodKey = getHabitPeriodKey(dateKey, cadence, weekStartsOn);
  if (!periodKey) return 0;
  const normalizedCadence = normalizeHabitCadence(cadence);
  const target = normalizeHabitTargetCount(normalizedCadence, targetCount);
  const counts = new Map();
  for (const checkin of checkins || []) {
    if (checkin.metadata?.habitId !== habitId || !checkin.date) continue;
    const key = getHabitPeriodKey(checkin.date, normalizedCadence, weekStartsOn);
    if (!key) continue;
    if (!counts.has(key)) counts.set(key, new Set());
    counts.get(key).add(checkin.date);
  }
  const complete = (key) => (counts.get(key)?.size || 0) >= target;
  if (!complete(periodKey)) periodKey = shiftHabitPeriodKey(periodKey, normalizedCadence, -1);
  let streak = 0;
  while (periodKey && streak < counts.size && complete(periodKey)) {
    streak += 1;
    periodKey = shiftHabitPeriodKey(periodKey, normalizedCadence, -1);
  }
  return streak;
}
