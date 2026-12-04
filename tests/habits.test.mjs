import assert from "node:assert/strict";
import { calculateHabitStreak, isHabitDue } from "../src/domain/habits.js";

assert.equal(isHabitDue(null, "2026-02-01", "daily"), true);
assert.equal(isHabitDue("2026-02-01", "2026-02-01", "daily"), false);
assert.equal(isHabitDue("2026-02-01", "2026-02-02", "daily"), true);
assert.equal(isHabitDue("2026-02-01", "2026-02-07", "weekly"), false);
assert.equal(isHabitDue("2026-02-01", "2026-02-08", "weekly"), true);
assert.equal(isHabitDue("2026-01-31", "2026-02-01", "monthly"), true, "monthly cadence follows calendar months, not a 28-day approximation");
assert.equal(isHabitDue("2026-02-01", "2026-02-28", "monthly"), false);
assert.equal(isHabitDue("2026-02-28", "2026-03-01", "monthly"), true);
assert.equal(isHabitDue("2026-03-11", "2026-03-10", "daily"), false, "future check-ins do not become due again");

assert.equal(calculateHabitStreak(["2026-03-10", "2026-03-09", "2026-03-08"], "2026-03-10", "daily"), 3);
assert.equal(calculateHabitStreak(["2026-03-10", "2026-03-08"], "2026-03-10", "daily"), 1, "a missed day breaks a daily streak");
assert.equal(calculateHabitStreak(["2026-03-10", "2026-03-02", "2026-02-23"], "2026-03-10", "weekly"), 3);
assert.equal(calculateHabitStreak(["2026-03-10", "2026-02-23"], "2026-03-10", "weekly"), 1, "a missed weekly interval breaks a weekly streak");
assert.equal(calculateHabitStreak(["2026-03-01", "2026-02-15", "2026-01-15"], "2026-03-10", "monthly"), 3);
assert.equal(calculateHabitStreak(["2026-03-01", "2026-01-15"], "2026-03-10", "monthly"), 1, "a missed month breaks a monthly streak");
assert.equal(calculateHabitStreak(["2026-03-09"], "2026-03-10", "daily"), 0, "daily streak requires today's check-in");
assert.equal(calculateHabitStreak(["not-a-date"], "2026-03-10", "daily"), 0);

console.log("Habit cadence and streak tests passed.");
