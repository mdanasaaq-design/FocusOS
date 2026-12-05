import assert from "node:assert/strict";
import { getUnmigratedLegacyRecords } from "../src/domain/dashboardMetrics.js";

const legacy = [{ id: "one", value: 10 }, { id: "two", value: 20 }];
const imported = [
  { id: "activity-one", metadata: { migratedFrom: "habitList", sourceId: "one" } },
  { id: "unrelated", metadata: { migratedFrom: "exerciseLogs", sourceId: "two" } },
];
assert.deepEqual(getUnmigratedLegacyRecords(legacy, imported, "habitList"), [{ id: "two", value: 20 }]);
assert.deepEqual(getUnmigratedLegacyRecords(legacy, imported, "exerciseLogs"), [{ id: "one", value: 10 }]);
assert.deepEqual(getUnmigratedLegacyRecords(legacy, [], "habitList"), legacy);
const focusSessions = [{ id: "session-a", durationMinutes: 25 }, { id: "session-b", durationMinutes: 50 }];
const importedFocus = [{ id: "activity-session-a", metadata: { migratedFrom: "pomodoroSessions", sourceId: "session-a" } }];
assert.deepEqual(getUnmigratedLegacyRecords(focusSessions, importedFocus, "pomodoroSessions"), [{ id: "session-b", durationMinutes: 50 }]);
assert.deepEqual(getUnmigratedLegacyRecords(null, imported, "habitList"), []);
console.log("dashboard metrics migration deduplication tests passed");
