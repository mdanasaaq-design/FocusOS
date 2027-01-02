import { workoutWindow } from "../src/domain/workout.js";
import { goalProgress } from "../src/domain/goalProgress.js";
import { availability, previewDay, checkPlan, minuteOfDay, clockAt } from "../src/domain/dayPlan.js";
import { taskDraftStore } from "../src/domain/taskDraft.js";
import assert from "node:assert/strict";
import { createTarget, createSchedule, nextScheduledDate, summarizeInsights } from "../src/data/planning.js";

assert.equal(createTarget({ title: "Study", target: 10, unit: "hours", period: "weekly" }).target, 10);
assert.equal(createSchedule({ recurrence: "daily", startDate: "2026-10-03" }).recurrence, "daily");
assert.equal(nextScheduledDate("2026-10-03", "daily"), "2026-10-04");
assert.equal(nextScheduledDate("2026-10-03", "weekly"), "2026-10-10");
assert.equal(nextScheduledDate("2026-12-31", "daily", "America/New_York"), "2027-01-01");
assert.equal(nextScheduledDate("2028-01-31", "monthly", "Pacific/Auckland"), "2028-02-29");

const insights = summarizeInsights([
  { date: "2026-10-02", value: 3, durationMinutes: 20 },
  { date: "2026-10-03", value: 2, durationMinutes: 10 },
], { range: 2, target: 10, reference: new Date("2026-10-03T12:00:00Z") });
assert.equal(insights.total, 2);
assert.equal(insights.value, 5);
assert.equal(insights.minutes, 30);
assert.equal(insights.percent, 50);

console.log("Planning contract tests passed.");

const entries = new Map();
const storage = {
  get length() { return entries.size; },
  key: i => [...entries.keys()][i],
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key),
};
const editor = taskDraftStore(storage, "a", "page", "first");
const second = taskDraftStore(storage, "a", "page", "second");
const other = taskDraftStore(storage, "ab", "page", "first");
const fields = { title: "Review", priority: "normal", pageIds: ["page"], estimate: "10", reminder: "none" };
const pending = { id: "abcdef01234567890123", date: "2027-01-01", zone: "Asia/Kolkata" };
assert.throws(() => editor.save(null, { fields }), /disabled/);
assert.equal(entries.size, 0);
editor.enable();
const first = editor.save(null, { fields });
assert.equal(second.read(), null);
assert.equal(other.read(), null);
editor.save(first, { fields, pending });
assert.deepEqual(taskDraftStore(storage, "a", "page", "first").read().pending, pending);
assert.throws(() => editor.save(first, null), /Another tab/);
other.enable();
other.save(null, { fields });
editor.clear();
assert.equal(editor.read(), null);
assert.equal(second.trusted(), false);
assert.deepEqual(other.read().fields, fields);
console.log("PASS trusted draft isolation, stale removal, stable retry and owner clearing");

const preview = previewDay("Gym tomorrow at 7 am, study for two hours, call Ahmed at 4 pm", "2026-12-31");
assert.deepEqual(preview.map(row => [row.title, row.day, row.start, row.minutes]), [
  ["Gym", "2027-01-01", "07:00", 30], ["study", "2027-01-01", "", 120], ["call Ahmed", "2027-01-01", "16:00", 30],
]);
assert.throws(() => checkPlan(preview), /When should study start/);
preview[1].start = "07:20";
assert.throws(() => checkPlan(preview), /overlaps Gym/);
preview[1].start = "07:30";
assert.equal(checkPlan(preview).length, 3);
assert.equal(previewDay("Read at 12 am", "2027-01-01")[0].start, "00:00");
assert.equal(previewDay("Lunch at 12 pm", "2027-01-01")[0].start, "12:00");
assert.equal(previewDay("Meet at 7", "2027-01-01")[0].start, "");
assert.throws(() => checkPlan(previewDay("Study at 23:30 for one hour", "2027-01-01")), /fits this day/);
for (let i = 0; i < 1440; i++) assert.equal(minuteOfDay(clockAt(i)), i);
console.log("PASS local planner capture, missing start, overnight, collision and year boundary");

const slot = availability([], [
  { date: "2027-01-01", time: "09:00", title: "Daily", repeat: "daily" },
  { date: "2027-01-02", time: "09:15", title: "Call" },
], { day: "2027-01-02", start: "09:30", minutes: 30 });
assert.equal(slot.free, 1440 - 45);
assert.deepEqual(slot.conflicts.map(b => b.title), ["Call"]);
assert.deepEqual(slot.alternatives, ["09:45", "08:30"]);
for (const [year, end] of [["2027", "28"], ["2028", "29"]]) {
  const anchor = year + "-01-31";
  const feb = nextScheduledDate(anchor, "monthly", "Asia/Kolkata");
  assert.equal(feb, year + "-02-" + end);
  assert.equal(nextScheduledDate(feb, "monthly", "Asia/Kolkata", anchor), year + "-03-31");
}

const targetGoal = { id: "goal", metadata: { period: "yearly" } };
const linked = { id: "step", type: "task", targetId: "goal", status: "completed",
  metadata: { contribution: 3 }, completedAt: "2027-01-01" };
const previousYear = { id: "manual", type: "goal_progress", metadata: { goalId: "goal" },
  status: "completed", value: 5, date: "2026-12-31" };
const achievement = goalProgress(targetGoal, [linked, linked, previousYear], "2027-01-02", 1);
assert.equal(achievement.value, 3);
assert.equal(achievement.weekly, 8);
assert.equal(achievement.done, 1);
assert.equal(goalProgress(targetGoal, [{ ...linked, status: "open" }], "2027-01-02").value, 0);
assert.equal(goalProgress(targetGoal, [{ ...linked, deletedAt: true }], "2027-01-02").steps.length, 0);

const lift = { type: "workout", date: "2026-12-31", metadata: { areas: ["Quads", "Glutes"], sets: 3, reps: 8, load: 12.5, loadUnit: "kg" } };
const history = [lift, { ...lift, date: "2027-01-07" }, { ...lift, type: "workout_routine" }];
assert.equal(workoutWindow(history, "2027-01-06", 7).volume, 300);
assert.equal(workoutWindow(history, "2027-01-07", 7).volume, 300);
assert.equal(workoutWindow(history, "2027-01-07", 30).volume, 600);
assert.equal(workoutWindow(history, "2027-01-01", 1).volume, 0);
assert.deepEqual(workoutWindow(history, "2027-01-07", 30).trained, ["Quads", "Glutes"]);
