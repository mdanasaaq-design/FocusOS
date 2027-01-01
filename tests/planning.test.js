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
