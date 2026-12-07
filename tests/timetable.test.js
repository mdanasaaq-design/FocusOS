import assert from "node:assert/strict";
import {
  timeToMinutes,
  formatTime12,
  formatDuration,
  entryDuration,
  validateEntries,
  normalizeTimetableEntries,
} from "../src/lib/timetable.js";

assert.equal(timeToMinutes("00:00"), 0);
assert.equal(timeToMinutes("23:59"), 1439);
assert.equal(timeToMinutes("24:00"), null);
assert.equal(timeToMinutes("12:60"), null);
assert.equal(timeToMinutes(null), null);
assert.equal(formatTime12("00:00"), "12:00 AM");
assert.equal(formatTime12("13:05"), "01:05 PM");
assert.equal(formatTime12("invalid"), "—");
assert.equal(formatDuration(0), "0m");
assert.equal(formatDuration(90), "1h 30m");
assert.equal(entryDuration({ from: "09:00", to: "10:30" }), 90);
assert.equal(entryDuration({ from: "invalid", to: "10:30" }), null);
assert.equal(entryDuration({ from: "10:30", to: "10:30" }), null);

const valid = validateEntries([
  { id: "morning", from: "09:00", to: "10:00" },
  { id: "next", from: "10:00", to: "11:00" },
]);
assert.equal(valid.isValid, true);
assert.equal(valid.scheduledMinutes, 120);
assert.equal(valid.conflicts.length, 0);

const overlap = validateEntries([
  { id: "one", from: "09:00", to: "10:30" },
  { id: "two", from: "10:00", to: "11:00" },
]);
assert.equal(overlap.isValid, false);
assert.deepEqual([...overlap.conflictIds].sort(), ["one", "two"]);
assert.equal(overlap.conflicts.length, 1);

const malformed = validateEntries([
  { id: "bad-start", from: "25:00", to: "26:00" },
  { id: "bad-end", from: "09:00", to: "09:99" },
  { id: "missing", task: "legacy malformed record" },
]);
assert.equal(malformed.isValid, false);
assert.deepEqual([...malformed.invalidIds].sort(), ["bad-end", "bad-start", "missing"]);
assert.equal(validateEntries([]).isValid, true);
assert.equal(validateEntries(null).isValid, false, "non-array entry collections must fail closed");
assert.equal(validateEntries([null]).isValid, false, "null legacy rows must be invalid rather than throwing");
assert.deepEqual(normalizeTimetableEntries(null), []);
assert.deepEqual(normalizeTimetableEntries({ legacy: true }), [
  { id: "malformed-entry-0", from: "", to: "", task: "" },
]);
assert.deepEqual(normalizeTimetableEntries([null, { from: "09:00", to: "10:00", task: "Legacy row" }]), [
  { id: "malformed-entry-0", from: "", to: "", task: "" },
  { id: "malformed-entry-1", from: "09:00", to: "10:00", task: "Legacy row" },
]);

console.log("Timetable validation tests passed.");

const missingIdRepair = normalizeTimetableEntries([
  { from: "09:00", to: "10:00", task: "Legacy row without ID" },
]);
const missingIdValidation = validateEntries(missingIdRepair);
assert.equal(missingIdValidation.isValid, false, "missing IDs must remain visibly invalid until explicitly repaired");
assert.equal(missingIdValidation.canSave, true, "valid times with a missing ID may be repaired on explicit save");

const duplicateIdRepair = normalizeTimetableEntries([
  { id: "duplicate", from: "09:00", to: "10:00", task: "First row" },
  { id: "duplicate", from: "10:00", to: "11:00", task: "Second row" },
]);
assert.equal(duplicateIdRepair[0].id, "duplicate");
assert.match(duplicateIdRepair[1].id, /^malformed-entry-/);
assert.notEqual(duplicateIdRepair[0].id, duplicateIdRepair[1].id, "duplicate legacy IDs must be separated for editing");
const duplicateIdValidation = validateEntries(duplicateIdRepair);
assert.equal(duplicateIdValidation.isValid, false);
assert.equal(duplicateIdValidation.canSave, true, "non-overlapping rows with duplicate IDs may be repaired on explicit save");

const invalidCollectionValidation = validateEntries(null);
assert.equal(invalidCollectionValidation.canSave, false, "non-array legacy collections must not be saved as empty schedules");

const malformedPlaceholder = normalizeTimetableEntries([null]);
assert.equal(validateEntries(malformedPlaceholder).invalidIds.has("malformed-entry-0"), true, "normalized malformed rows must be highlighted by their repair placeholder ID");
