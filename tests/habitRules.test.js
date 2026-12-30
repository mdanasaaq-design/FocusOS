import assert from "node:assert/strict";
import {
  calculateHabitStreak,
  getHabitCheckinId,
  getHabitHistoryPeriods,
  getHabitPeriodKey,
  getHabitPeriodProgress,
  normalizeHabitTargetCount,
  shiftHabitPeriodKey,
} from "../src/data/habitRules.js";
import { currentStreak, last30Days, shiftDateKey } from "../src/lib/dates.js";

assert.equal(getHabitPeriodKey("2026-12-04", "daily"), "2026-12-04");
assert.equal(getHabitPeriodKey("2026-12-04", "weekly"), "2026-11-29");
assert.equal(getHabitPeriodKey("2026-12-04", "weekly", 1), "2026-11-30");
assert.equal(getHabitPeriodKey("2026-12-04", "monthly"), "2026-12");
assert.equal(shiftHabitPeriodKey("2026-03", "monthly", -1), "2026-02");
assert.equal(shiftHabitPeriodKey("2026-01", "monthly", -1), "2025-12");
assert.equal(shiftHabitPeriodKey("2026-03-01", "daily", -1), "2026-02-28");
assert.equal(shiftHabitPeriodKey("2024-03-01", "daily", -1), "2024-02-29");
assert.equal(normalizeHabitTargetCount("daily", 4), 1);
assert.equal(normalizeHabitTargetCount("weekly", 99), 7);
assert.equal(normalizeHabitTargetCount("monthly", 0), 1);

const habitId = "habit/a";
assert.equal(getHabitCheckinId(habitId, "2026-12-04"), getHabitCheckinId(habitId, "2026-12-04"));
assert.notEqual(getHabitCheckinId(habitId, "2026-12-04"), getHabitCheckinId(habitId, "2026-12-05"));

const weeklyCheckins = [
  { date: "2026-11-30", metadata: { habitId } },
  { date: "2026-12-02", metadata: { habitId } },
  { date: "2026-11-24", metadata: { habitId } },
];
assert.deepEqual(getHabitPeriodProgress(weeklyCheckins, habitId, "weekly", "2026-12-04", 2), {
  periodKey: "2026-11-29", count: 2, target: 2, complete: true, checkedInToday: false,
});
assert.equal(calculateHabitStreak(weeklyCheckins, habitId, "weekly", "2026-12-04", 2), 1);
assert.deepEqual(
  getHabitHistoryPeriods(weeklyCheckins, habitId, "weekly", "2026-12-04", 2, 2).map((period) => period.status),
  ["complete", "missed"],
);
assert.equal(calculateHabitStreak(weeklyCheckins, habitId, "weekly", "2026-12-04", 2, 1), 1);

const monthlyCheckins = [
  { date: "2026-12-01", metadata: { habitId } },
  { date: "2026-12-04", metadata: { habitId } },
  { date: "2026-11-02", metadata: { habitId } },
  { date: "2026-11-18", metadata: { habitId } },
];
assert.equal(calculateHabitStreak(monthlyCheckins, habitId, "monthly", "2026-12-04", 2), 2);
const todayProgress = getHabitPeriodProgress(monthlyCheckins, habitId, "monthly", "2026-12-04", 2);
assert.equal(todayProgress.complete, true);
assert.equal(todayProgress.checkedInToday, true);

const dailyLogs = {
  "2026-12-04": { walk: true },
  "2026-12-03": { walk: true },
  "2026-12-02": { walk: true },
};
assert.equal(currentStreak(dailyLogs, "walk", "UTC", new Date("2026-12-04T12:00:00Z")), 3);
assert.equal(currentStreak({ "2026-12-03": { walk: true }, "2026-12-02": { walk: true } }, "walk", "UTC", new Date("2026-12-04T12:00:00Z")), 2);
assert.equal(currentStreak({ "2026-12-02": { walk: true } }, "walk", "UTC", new Date("2026-12-04T12:00:00Z")), 0);
const februaryHistory = last30Days("UTC", new Date("2024-03-01T12:00:00Z"));
assert.equal(februaryHistory.length, 30);
assert.equal(februaryHistory[0], "2024-02-01");
assert.equal(februaryHistory.at(-1), "2024-03-01");

console.log("Habit cadence, target, check-in identity and streak tests passed.");

const longHistory = Array.from({ length: 550 }, (_, index) => ({
  date: shiftDateKey("2026-12-31", -index), metadata: { habitId },
}));
assert.equal(calculateHabitStreak(longHistory, habitId, "daily", "2026-12-31"), 550);
