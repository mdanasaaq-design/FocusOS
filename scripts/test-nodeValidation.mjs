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
  normalizeFieldValues,
  validateFieldSchema,
  assertRequiredFields,
  getMissingRequiredFields,
  assertValidModuleKey,
  assertValidTracking,
  normalizeTracking,
  isValidNodeName,
} from "../src/data/nodeValidation.js";
import { NODE_MODULE_KEYS, MODULES } from "../src/modules/registry.js";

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

const required = [{ id: "key", name: "Reference", required: true }, { id: "optional" }];
for (const blank of [null, undefined, "", " ", "\t\n", [], [" ", ""]]) {
  checkThrows("reject blank " + JSON.stringify(blank), () => assertRequiredFields(required, { key: blank }));
}
for (const value of [0, false, true, "  hello ", ["tag"]]) {
  check("accept " + JSON.stringify(value), getMissingRequiredFields(required, { key: value }), []);
}
checkThrows("ignore another capability's key", () => assertRequiredFields(required, { key: "other" }, "meal."));
checkNoThrow("use capability prefix", () => assertRequiredFields(required, { "meal.key": 0 }, "meal."));

const checkbox = [{ id: "ok", name: "Confirm", type: "checkbox", required: true }];
checkThrows("required checkbox must be checked", () => normalizeFieldValues(checkbox, { ok: false }));
check("checked required checkbox", normalizeFieldValues(checkbox, { ok: true }), { ok: true });
for (const schema of [null, [null], [...checkbox, ...checkbox],
  ...[{ name: " " }, { id: "__proto__" }, { type: "unknown" }, { required: "no" },
      { type: "select", options: [" ", "ok"] }, { type: "select", options: ["x", "x"] }]
    .map(patch => [{ ...checkbox[0], ...patch }])]) {
  checkThrows("malformed field definition", () => validateFieldSchema(schema));
}
const mapped = [
  ["date", "2028-02-29"], ["time", "00:00"], ["url", "https://example.org/a"],
  ["select", "valid"], ["text", "notes"], ["file", { reference: "legacy" }],
];
for (const [type, value] of mapped) {
  const schema = validateFieldSchema([{ name: type, id: "a", type, options: ["valid"] }]);
  check("round-trip " + type, normalizeFieldValues(schema, { a: value }), { a: value });
}

const typed = ["number", "percentage", "duration", "checkbox", "tags"].map(type => ({ id: type, type, required: type !== "checkbox" }));
check("typed values preserve false, zero and scoped keys", normalizeFieldValues(typed, {
  "a.number": "0", "a.percentage": "100", "a.duration": "1.5", "a.checkbox": false,
  "a.tags": " a, b , ", unrelated: true,
}, "a."), { "a.number": 0, "a.percentage": 100, "a.duration": 1.5, "a.checkbox": false, "a.tags": ["a", "b"] });
for (const [type, value] of [
  ["percentage", -1], ["percentage", "101"], ["number", "NaN"], ["number", Infinity],
  ["duration", -1], ["time", "25:01"], ["date", "2027-02-29"], ["url", "javascript:void(0)"],
  ["tags", " , "], ["select", "unknown"], ["checkbox", "false"],
]) {
  checkThrows("reject invalid " + type + " " + value, () =>
    normalizeFieldValues([{ type, id: "key", required: true, options: ["ok"] }], { key: value }));
}

console.log(`\n${failures === 0 ? "ALL PASS" : `${failures} FAILURE(S)`}`);
process.exit(failures === 0 ? 0 : 1);
