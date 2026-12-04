const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function parseDateKey(value) {
  if (typeof value !== "string" || !DATE_KEY.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

function dayNumber(value) {
  const date = parseDateKey(value);
  return date ? Math.floor(date.getTime() / 86400000) : null;
}

function monthNumber(value) {
  const date = parseDateKey(value);
  return date ? date.getUTCFullYear() * 12 + date.getUTCMonth() : null;
}

export function isHabitDue(lastCheckinDate, todayDate, cadence = "daily") {
  const today = dayNumber(todayDate);
  if (today === null) return false;
  if (!lastCheckinDate) return true;
  const last = dayNumber(lastCheckinDate);
  if (last === null) return true;
  if (last > today) return false;
  if (cadence === "monthly") {
    const currentMonth = monthNumber(todayDate);
    const previousMonth = monthNumber(lastCheckinDate);
    return currentMonth !== null && previousMonth !== null && currentMonth - previousMonth >= 1;
  }
  const intervalDays = cadence === "weekly" ? 7 : 1;
  return today - last >= intervalDays;
}

export function calculateHabitStreak(checkinDates, todayDate, cadence = "daily") {
  const dates = [...new Set((Array.isArray(checkinDates) ? checkinDates : []).filter((value) => dayNumber(value) !== null))].sort().reverse();
  if (!dates.length || dayNumber(todayDate) === null) return 0;

  if (cadence === "monthly") {
    const todayMonth = monthNumber(todayDate);
    const months = new Set(dates.map(monthNumber));
    if (!months.has(todayMonth)) return 0;
    let streak = 0;
    for (let month = todayMonth; months.has(month); month -= 1) streak += 1;
    return streak;
  }

  if (cadence === "weekly") {
    const latestGap = dayNumber(todayDate) - dayNumber(dates[0]);
    if (latestGap < 0 || latestGap > 7) return 0;
    let streak = 1;
    let previous = dayNumber(dates[0]);
    for (const date of dates.slice(1)) {
      const current = dayNumber(date);
      const gap = previous - current;
      if (gap < 7 || gap >= 14) break;
      streak += 1;
      previous = current;
    }
    return streak;
  }

  const checked = new Set(dates);
  if (!checked.has(todayDate)) return 0;
  let streak = 0;
  let cursor = parseDateKey(todayDate);
  while (checked.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
