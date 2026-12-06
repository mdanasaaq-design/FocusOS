import { getRecurringTaskId } from "../src/domain/taskSchedule.js";
import { getGoalProgressId } from "../src/domain/goalProgress.js";
import { getActivityAttemptDocumentId } from "../src/domain/activityAttempt.js";
import { getMeasurementDelta } from "../src/domain/measurement.js";
import assert from "node:assert/strict";
import { createTarget, createSchedule, nextScheduledDate, summarizeInsights, periodStart, periodEnd, isInTargetPeriod } from "../src/data/planning.js";

assert.equal(createTarget({ title: "Study", target: 10, unit: "hours", period: "weekly" }).target, 10);
assert.equal(createSchedule({ recurrence: "daily", startDate: "2026-10-03" }).recurrence, "daily");
assert.equal(nextScheduledDate("2026-10-03", "daily"), "2026-10-04");
assert.equal(nextScheduledDate("2026-10-03", "weekly"), "2026-10-10");
assert.equal(nextScheduledDate("2026-01-31", "monthly", "UTC"), "2026-02-28");
assert.equal(nextScheduledDate("2026-02-28", "monthly", "UTC", "2026-01-31"), "2026-03-31");
assert.equal(nextScheduledDate("2026-03-31", "monthly", "America/Los_Angeles", "2026-01-31"), "2026-04-30");
assert.equal(nextScheduledDate("2026-03-07", "daily", "America/Los_Angeles"), "2026-03-08");
assert.equal(nextScheduledDate("not-a-date", "daily", "UTC"), null);
assert.equal(nextScheduledDate("2026-02-30", "daily", "UTC"), null);
assert.equal(periodStart("weekly", new Date("2026-10-07T12:00:00.000Z"), "UTC", 1), "2026-10-05");
assert.equal(periodEnd("weekly", new Date("2026-10-07T12:00:00.000Z"), "UTC", 1), "2026-10-11");
assert.equal(periodStart("monthly", new Date("2026-10-07T12:00:00.000Z"), "UTC"), "2026-10-01");
assert.equal(periodEnd("monthly", new Date("2026-10-07T12:00:00.000Z"), "UTC"), "2026-10-31");
assert.equal(isInTargetPeriod("2026-10-05", "weekly", new Date("2026-10-07T12:00:00.000Z"), "UTC", 1), true);
assert.equal(isInTargetPeriod("2026-10-04", "weekly", new Date("2026-10-07T12:00:00.000Z"), "UTC", 1), false);

const insights = summarizeInsights([
  { date: "2026-10-02", value: 3, durationMinutes: 20 },
  { date: "2026-10-03", value: 2, durationMinutes: 10 },
], { range: 2, target: 10, reference: new Date("2026-10-03T12:00:00Z") });
assert.equal(insights.total, 2);
assert.equal(insights.value, 5);
assert.equal(insights.minutes, 30);
assert.equal(insights.percent, 50);

const dstInsights = summarizeInsights([
  { date: "2026-03-06", value: 1 },
  { date: "2026-03-07", value: 2 },
  { date: "2026-03-08", value: 3 },
], {
  range: 3,
  timeZone: "America/Los_Angeles",
  reference: new Date("2026-03-09T06:30:00.000Z"),
});
assert.deepEqual(dstInsights.days.map((day) => day.date), ["2026-03-06", "2026-03-07", "2026-03-08"]);
assert.equal(dstInsights.value, 6, "analytics day ranges use timezone-local date keys across DST transitions");
assert.equal(summarizeInsights([], { range: 0 }).days.length, 1, "analytics range is clamped to at least one day");

console.log("Planning contract tests passed.");

assert.equal(getRecurringTaskId("task-123", "2026-12-07"), "recurring-task-123-2026-12-07");
assert.equal(getRecurringTaskId("task/legacy", "2026-12-07"), "recurring-task%2Flegacy-2026-12-07");
assert.equal(getRecurringTaskId("task-123", "2026-12-07"), getRecurringTaskId("task-123", "2026-12-07"), "retry IDs must be deterministic");
assert.throws(() => getRecurringTaskId("", "2026-12-07"), /source Task ID/);
assert.throws(() => getRecurringTaskId("task-123", "not-a-date"), /valid next due date/);

assert.equal(getGoalProgressId("goal-123", "attempt-456"), "goal-progress-goal-123-attempt-456");
assert.equal(getGoalProgressId("goal/legacy", "attempt/one"), "goal-progress-goal%2Flegacy-attempt%2Fone");
assert.notEqual(getGoalProgressId("goal-123", "attempt-456"), getGoalProgressId("goal-123", "attempt-789"), "separate user progress logs must remain separate");
assert.throws(() => getGoalProgressId("", "attempt-456"), /Goal ID/);
assert.throws(() => getGoalProgressId("goal-123", ""), /attempt ID/);

assert.equal(getActivityAttemptDocumentId("workout", "attempt-1"), "activity-workout-attempt-1");
assert.equal(getActivityAttemptDocumentId("measurement", "attempt/1"), "activity-measurement-attempt%2F1");
assert.notEqual(getActivityAttemptDocumentId("workout", "attempt-1"), getActivityAttemptDocumentId("workout", "attempt-2"));
assert.throws(() => getActivityAttemptDocumentId("", "attempt-1"), /record type/);
assert.throws(() => getActivityAttemptDocumentId("workout", ""), /attempt ID/);

const measurementHistory = [
  { id: "m3", title: "Weight", unit: "kg", date: "2026-12-06", value: 70 },
  { id: "m2", title: "Weight", unit: "kg", date: "2026-12-05", value: 71 },
  { id: "m1", title: "Weight", unit: "kg", date: "2026-12-01", value: 72 },
  { id: "m4", title: "Weight", unit: "lb", date: "2026-12-04", value: 160 },
  { id: "m5", title: "Body Fat", unit: "%", date: "2026-12-05", value: 18 },
  { id: "m6", title: "Weight", unit: "kg", date: "2026-99-99", value: 60 },
];
assert.equal(getMeasurementDelta(measurementHistory[0], measurementHistory), -1, "latest entry compares with nearest earlier same-unit entry");
assert.equal(getMeasurementDelta(measurementHistory[1], measurementHistory), -1, "older entry must not compare against a newer record");
assert.equal(getMeasurementDelta(measurementHistory[3], measurementHistory), null, "unit changes must not be compared");
assert.equal(getMeasurementDelta(measurementHistory[4], measurementHistory), null, "different measurements must not be compared");
assert.equal(getMeasurementDelta({ id: "bad", title: "Weight", date: "bad", value: 70 }, measurementHistory), null);

assert.equal(getMeasurementDelta({ id: "m7", title: "Weight", unit: "kg", date: "2026-12-07", value: 69 }, measurementHistory), -1, "malformed candidate dates are ignored");
assert.equal(getMeasurementDelta({ id: "m8", title: "Weight", unit: "kg", date: "2026-12-07", value: null }, measurementHistory), null, "missing measurement values are not coerced to zero");
