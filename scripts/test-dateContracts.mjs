import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  currentStreak,
  daysBetweenDateKeys,
  daysUntil,
  formatDate,
  getMonthGrid,
  getWeekdayLabels,
  isSameDay,
  isValidDateKey,
  last30Days,
  parseDateKey,
  shiftDateKey,
  timeOfDayGreeting,
  todayKey,
} from "../src/lib/dates.js";
import { DEFAULT_PREFERENCES, normalizePreferences } from "../src/lib/preferences.js";

assert.equal(isValidDateKey("2024-02-29"), true);
assert.equal(isValidDateKey("2025-02-29"), false);
assert.equal(isValidDateKey("2026-13-01"), false);
assert.equal(parseDateKey("2026-01-02").ordinal, parseDateKey("2026-01-01").ordinal + 1);
assert.equal(shiftDateKey("2024-02-28", 1), "2024-02-29");
assert.equal(shiftDateKey("2024-02-29", 1), "2024-03-01");
assert.equal(shiftDateKey("2026-12-31", 1), "2027-01-01");
assert.equal(shiftDateKey("0000-01-01", -1), "");
assert.equal(shiftDateKey("9999-12-31", 1), "");
assert.equal(shiftDateKey("invalid", 1), "");
assert.equal(daysBetweenDateKeys("2026-01-01", "2026-01-02"), 1);
assert.equal(daysBetweenDateKeys("2026-01-02", "2026-01-01"), -1);
assert.equal(daysBetweenDateKeys("invalid", "2026-01-01"), null);

const boundaryInstant = new Date("2026-01-01T23:30:00.000Z");
assert.equal(todayKey(boundaryInstant, "Asia/Kolkata"), "2026-01-02");
assert.equal(todayKey(boundaryInstant, "UTC"), "2026-01-01");
assert.equal(todayKey(boundaryInstant, "Not/AZone"), "");
assert.equal(daysUntil("2026-01-02", boundaryInstant, "Asia/Kolkata"), 0);
assert.equal(daysUntil("2026-01-03", boundaryInstant, "Asia/Kolkata"), 1);
assert.equal(daysUntil("2026-01-02", boundaryInstant, "UTC"), 1);
assert.equal(Number.isNaN(daysUntil("not-a-date", boundaryInstant, "UTC")), true);

assert.equal(isSameDay(new Date("2026-01-01T23:30:00.000Z"), new Date("2026-01-02T00:30:00.000Z"), "Asia/Kolkata"), true);
assert.equal(isSameDay(new Date("2026-01-01T23:30:00.000Z"), new Date("2026-01-02T00:30:00.000Z"), "UTC"), false);
assert.equal(isSameDay(new Date(2026, 0, 2, 1), new Date(2026, 0, 2, 23)), true);
assert.equal(timeOfDayGreeting(boundaryInstant, "Asia/Kolkata"), "Good morning");
assert.equal(timeOfDayGreeting(boundaryInstant, "UTC"), "Good night");
assert.match(formatDate("2026-01-02", "en-GB"), /^02 Jan 2026$/);
assert.equal(
  formatDate(new Date("2026-01-01T23:30:00.000Z"), "not-a-locale", "Asia/Kolkata"),
  formatDate(new Date("2026-01-01T23:30:00.000Z"), "en-IN", "Asia/Kolkata")
);
assert.equal(formatDate("invalid", "en-IN"), "");

const month = getMonthGrid(2026, 5, 1);
assert.equal(month.length, 42);
assert.equal(month[0].key, "2026-06-01");
assert.equal(month[0].inMonth, true);
assert.equal(month.at(-1).key, "2026-07-12");
assert.deepEqual(getWeekdayLabels("en-US", 1), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
assert.deepEqual(getWeekdayLabels("en-US", 0), ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);

assert.deepEqual(
  last30Days("Asia/Kolkata", new Date("2026-01-01T23:30:00.000Z")).slice(0, 2),
  ["2025-12-04", "2025-12-05"]
);
assert.equal(
  last30Days("Asia/Kolkata", new Date("2026-01-01T23:30:00.000Z")).at(-1),
  "2026-01-02"
);
assert.equal(currentStreak({
  "2026-01-01": { habit: true },
  "2026-01-02": { habit: true },
}, "habit", "Asia/Kolkata", boundaryInstant), 2);

assert.equal(normalizePreferences({ language: "te" }).language, "te");
assert.equal(normalizePreferences({ language: "hi" }).language, "hi");
assert.equal(normalizePreferences({ language: "ur" }).direction, "rtl");
assert.equal(normalizePreferences({ language: "ar" }).direction, "rtl");
assert.equal(normalizePreferences({ language: "unsupported" }).language, "en");
assert.equal(normalizePreferences({ timeZone: "Asia/Calcutta" }).timeZone, "Asia/Kolkata");
assert.equal(normalizePreferences({ timeZone: "Asia/Kolkata" }).timeZone, "Asia/Kolkata");
assert.ok(new Intl.DateTimeFormat("en-US", { timeZone: DEFAULT_PREFERENCES.timeZone }));

const datesUrl = new URL("../src/lib/dates.js", import.meta.url).href;
const probe = [
  "import { daysUntil, formatDate, getMonthGrid, todayKey } from " + JSON.stringify(datesUrl) + ";",
  "const instant = new Date('2026-01-01T23:30:00.000Z');",
  "console.log(JSON.stringify({ today: todayKey(instant, 'Asia/Kolkata'), days: daysUntil('2026-01-03', instant, 'Asia/Kolkata'), date: formatDate('2026-01-02', 'en-GB'), month: getMonthGrid(2026, 5, 1).map((cell) => cell.key) }));",
].join("\n");
const outputs = ["UTC", "America/Los_Angeles", "Pacific/Kiritimati"].map((TZ) => {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", probe], {
    encoding: "utf8",
    env: { ...process.env, TZ },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
});
assert.equal(outputs[0], outputs[1]);
assert.equal(outputs[1], outputs[2]);

console.log("Phase 1 date, timezone and preference contracts passed.");
