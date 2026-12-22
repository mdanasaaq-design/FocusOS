import assert from "node:assert/strict";
import { formatTimeValue, getMinuteOptions, parseTimeValue, updateTimeValue } from "../src/lib/timePicker.js";

const regressionCases = ["09:58", "09:59", "09:02", "12:58", "23:59"];
for (const value of regressionCases) {
  const parsed = parseTimeValue(value);
  assert.equal(formatTimeValue(parsed.hour12, parsed.minute, parsed.period), value, `round-trip failed for ${value}`);
}

for (let hour = 0; hour < 24; hour += 1) {
  for (let minute = 0; minute < 60; minute += 1) {
    const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const parsed = parseTimeValue(value);
    assert.equal(formatTimeValue(parsed.hour12, parsed.minute, parsed.period), value, `round-trip failed for ${value}`);
  }
}

assert.deepEqual(getMinuteOptions(58), [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 58]);
assert.deepEqual(getMinuteOptions(55), [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
assert.deepEqual(getMinuteOptions(2), [0, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);

assert.equal(updateTimeValue("09:58", { hour12: 10 }), "10:58");
assert.equal(updateTimeValue("09:59", { period: "PM" }), "21:59");
assert.equal(updateTimeValue("09:02", { period: "PM" }), "21:02");
assert.equal(updateTimeValue("12:58", { period: "AM" }), "00:58");
assert.equal(updateTimeValue("23:59", { hour12: 12 }), "12:59");
assert.deepEqual(parseTimeValue("invalid"), { hour12: 9, minute: 0, period: "AM" });
assert.throws(() => formatTimeValue(13, 0, "AM"), RangeError);
assert.throws(() => formatTimeValue(12, 60, "PM"), RangeError);

process.stdout.write("TimePicker contracts passed (1,440 valid HH:mm round-trips and edge cases).\n");
