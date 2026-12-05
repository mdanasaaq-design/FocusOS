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
assert.deepEqual(getUnmigratedLegacyRecords(null, imported, "habitList"), []);
console.log("dashboard metrics migration deduplication tests passed");
