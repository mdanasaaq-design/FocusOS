// Plain-node verification for data/nodeValidation.js — run with:
//   node scripts/test-nodeValidation.mjs
//
// NOTE: this script tests pure Node validation helpers without Firebase.
// The real data-layer updateNode name-validation boundary is also exercised
// through Vite SSR and the fake Firestore adapter in
// scripts/test-pageLifecycle-data.mjs. This does not claim full CRUD or
// production Firestore coverage; emulator-backed owner rules and integration
// checks remain separate CI gates.

import {
  assertValidModuleKey,
  assertValidTracking,
  normalizeTracking,
  isValidNodeName,
  assertValidFields,
  getMissingRequiredFields,
} from "../src/data/nodeValidation.js";
import { NODE_MODULE_KEYS, MODULES } from "../src/modules/registry.js";
import { normalizeCapabilities, normalizeCapabilityConfig, normalizeCapabilityKeys } from "../src/modules/capabilities.js";

let failures = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) {
    failures++;
    console.error(`FAIL  ${label}\n      expected: ${JSON.stringify(expected)}\n      actual:   ${JSON.stringify(actual)}`);
  } else {
    console.log(`ok    ${label}`);
  }
}
function checkThrows(label, fn) {
  try {
    fn();
    failures++;
    console.error(`FAIL  ${label} (expected throw, none happened)`);
  } catch {
    console.log(`ok    ${label}`);
  }
}
function checkNoThrow(label, fn) {
  try {
    fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.error(`FAIL  ${label} (unexpected throw: ${e.message})`);
  }
}

// --- moduleKey validation ---
check("NODE_MODULE_KEYS includes the universal core namespace and legacy study namespace", NODE_MODULE_KEYS, ["core", "study"]);
checkNoThrow("assertValidModuleKey('core') does not throw", () => assertValidModuleKey("core"));
checkNoThrow("assertValidModuleKey('study') does not throw", () => assertValidModuleKey("study"));
checkThrows("assertValidModuleKey('pomodoro') throws — nav module, not a node module", () =>
  assertValidModuleKey("pomodoro")
);
checkThrows("assertValidModuleKey('goals') throws — not yet a registered node module", () =>
  assertValidModuleKey("goals")
);
checkThrows("assertValidModuleKey(undefined) throws", () => assertValidModuleKey(undefined));
checkThrows("assertValidModuleKey('') throws", () => assertValidModuleKey(""));

// sanity: the legacy Study module remains the only explicit legacy node-backed module
check(
  "legacy Study remains the only app-module key shared with the Node namespaces",
  MODULES.filter((m) => NODE_MODULE_KEYS.includes(m.key)).map((m) => m.key),
  ["study"]
);

// --- tracking type validation ---
for (const type of ["checkbox", "count", "duration", "target", "percentage", "manual", "derived"]) {
  checkNoThrow(`assertValidTracking accepts "${type}"`, () => assertValidTracking({ type }));
}
checkThrows("assertValidTracking rejects unknown type", () => assertValidTracking({ type: "nonsense" }));
checkThrows("assertValidTracking rejects missing type", () => assertValidTracking({}));

// --- tracking normalization (defaults + preservation) ---
check(
  "normalizeTracking fills target/unit=null, period=daily when omitted",
  normalizeTracking({ type: "checkbox" }),
  { type: "checkbox", target: null, unit: null, period: "daily" }
);
check(
  "normalizeTracking preserves explicit target/unit/period",
  normalizeTracking({ type: "count", target: 20, unit: "pages", period: "daily" }),
  { type: "count", target: 20, unit: "pages", period: "daily" }
);
check(
  "normalizeTracking preserves target: 0 (falsy but valid) rather than nulling it",
  normalizeTracking({ type: "duration", target: 0 }).target,
  0
);
checkThrows("normalizeTracking still validates type", () => normalizeTracking({ type: "bogus" }));

// --- node name validation ---
check("isValidNodeName true for normal string", isValidNodeName("UPSC"), true);
check("isValidNodeName false for empty string", isValidNodeName(""), false);
check("isValidNodeName false for whitespace-only string", isValidNodeName("   "), false);
check("isValidNodeName false for null", isValidNodeName(null), false);
check("isValidNodeName false for undefined", isValidNodeName(undefined), false);
check("isValidNodeName false for a number", isValidNodeName(42), false);

const validFields = [{ id: "title", name: "Title", type: "text" }, { id: "status", name: "Status", type: "select", options: ["Todo", "Done"] }];
checkNoThrow("assertValidFields accepts valid text and select fields", () => assertValidFields(validFields));
checkNoThrow("assertValidFields accepts an empty schema", () => assertValidFields([]));
checkThrows("assertValidFields rejects a missing field name", () => assertValidFields([{ id: "a", name: " ", type: "text" }]));
checkThrows("assertValidFields rejects duplicate field IDs", () => assertValidFields([{ id: "a", name: "First", type: "text" }, { id: "a", name: "Second", type: "text" }]));
checkThrows("assertValidFields rejects duplicate field names ignoring case", () => assertValidFields([{ id: "a", name: "Status", type: "text" }, { id: "b", name: " status ", type: "text" }]));
checkThrows("assertValidFields rejects unsupported field types", () => assertValidFields([{ id: "a", name: "Bad", type: "arbitrary" }]));
checkThrows("assertValidFields rejects select fields without options", () => assertValidFields([{ id: "a", name: "Status", type: "select", options: [] }]));
checkThrows("assertValidFields rejects duplicate select options", () => assertValidFields([{ id: "a", name: "Status", type: "select", options: ["Open", "open"] }]));

check("getMissingRequiredFields identifies empty required values", getMissingRequiredFields([{ id: "title", name: "Title", required: true }, { id: "optional", name: "Optional" }], { title: "" }).map((field) => field.id), ["title"]);
check("getMissingRequiredFields treats false as missing for required checkboxes", getMissingRequiredFields([{ id: "done", name: "Done", type: "checkbox", required: true }], { done: false }).length, 1);
check("getMissingRequiredFields accepts a checked required checkbox", getMissingRequiredFields([{ id: "done", name: "Done", type: "checkbox", required: true }], { done: true }).length, 0);
check("getMissingRequiredFields accepts numeric zero", getMissingRequiredFields([{ id: "count", name: "Count", type: "number", required: true }], { count: 0 }).length, 0);
checkThrows("assertValidFields rejects required file fields while file storage is unavailable", () => assertValidFields([{ id: "file", name: "Attachment", type: "file", required: true }]));

checkThrows("assertValidFields reserves the progress value key", () => assertValidFields([{ id: "__progress", name: "Progress", type: "number" }]));

// --- capability and legacy config normalization ---
check(
  "normalizeCapabilityKeys trims, deduplicates and preserves unknown legacy strings",
  normalizeCapabilityKeys([" tasks ", null, "", "legacy:reading", "tasks", 7, {}]),
  ["tasks", "legacy:reading"]
);
check(
  "normalizeCapabilities keeps registered and custom keys while dropping malformed values",
  normalizeCapabilities(["tasks", "custom:reading", "legacy:unknown", null, 7, {}]),
  ["tasks", "custom:reading"]
);
check(
  "normalizeCapabilityConfig rejects malformed top-level values",
  normalizeCapabilityConfig(["legacy"]),
  {}
);
check(
  "normalizeCapabilityConfig drops malformed entries and preserves valid object configs",
  normalizeCapabilityConfig({
    tasks: { view: "board" },
    focus: null,
    workouts: ["invalid"],
    "custom:reading": { dailyGoal: 5 },
  }),
  { tasks: { view: "board" }, "custom:reading": { dailyGoal: 5 } }
);

console.log(`\n${failures === 0 ? "ALL PASS" : `${failures} FAILURE(S)`}`);
process.exitCode = failures === 0 ? 0 : 1;
