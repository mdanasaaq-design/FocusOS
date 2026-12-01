// Plain-Node tests for the pure Node validation and namespace contracts.
import { assertValidModuleKey, assertValidTracking, normalizeTracking, isValidNodeName } from "../src/data/nodeValidation.js";
import { TRACKING_TYPES } from "../src/domain/progress.js";
import { NODE_MODULE_KEYS, MODULES, isValidNodeModuleKey } from "../src/modules/registry.js";
let failures = 0;
function check(label, actual, expected) { if (JSON.stringify(actual) !== JSON.stringify(expected)) { failures++; console.error("FAIL " + label + ": expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual)); } else console.log("ok " + label); }
function throws(label, fn) { try { fn(); failures++; console.error("FAIL " + label + ": expected an exception"); } catch { console.log("ok " + label); } }
function noThrow(label, fn) { try { fn(); console.log("ok " + label); } catch (error) { failures++; console.error("FAIL " + label + ": " + error.message); } }
function errorMessage(fn) { try { fn(); } catch (error) { return error.message; } return ""; }
check("closed Node namespace set", NODE_MODULE_KEYS, ["core", "study"]);
check("Node namespace keys are unique", new Set(NODE_MODULE_KEYS).size, NODE_MODULE_KEYS.length);
for (const key of NODE_MODULE_KEYS) { check("isValidNodeModuleKey accepts " + key, isValidNodeModuleKey(key), true); noThrow("assertValidModuleKey accepts " + key, () => assertValidModuleKey(key)); }
const navigationOnly = MODULES.map((module) => module.key).filter((key) => !NODE_MODULE_KEYS.includes(key));
check("registry contains navigation keys outside Node namespaces", navigationOnly.length > 0, true);
for (const key of navigationOnly) { check("navigation key rejected as Node namespace: " + key, isValidNodeModuleKey(key), false); throws("assert rejects navigation key: " + key, () => assertValidModuleKey(key)); }
check("study is the only shared navigation/Node key", MODULES.map((module) => module.key).filter(isValidNodeModuleKey), ["study"]);
for (const [label, value] of [["missing", undefined], ["null", null], ["empty", ""], ["whitespace", " "], ["wrong case", "CORE"], ["padded", " core"], ["number", 0], ["boolean", true], ["array", ["core"]], ["object", { key: "core" }]]) { check("invalid namespace rejected: " + label, isValidNodeModuleKey(value), false); throws("assert rejects namespace: " + label, () => assertValidModuleKey(value)); }
const namespaceError = errorMessage(() => assertValidModuleKey("pomodoro"));
check("namespace error names invalid and valid keys", [namespaceError.includes("\"pomodoro\""), NODE_MODULE_KEYS.every((key) => namespaceError.includes(key))], [true, true]);
const expectedTypes = ["checkbox", "count", "duration", "target", "percentage", "manual", "derived"];
check("TRACKING_TYPES is the exact seven-type contract", [...TRACKING_TYPES].sort(), [...expectedTypes].sort());
for (const type of expectedTypes) noThrow("tracking accepts " + type, () => assertValidTracking({ type }));
for (const [label, value] of [["unknown", { type: "nonsense" }], ["missing type", {}], ["undefined", undefined], ["null", null], ["empty", { type: "" }], ["wrong case", { type: "Checkbox" }], ["padded", { type: " count" }], ["non-string", { type: 42 }]]) throws("tracking rejects " + label, () => assertValidTracking(value));
const trackingError = errorMessage(() => assertValidTracking({ type: "nonsense" }));
check("tracking error names invalid and supported types", [trackingError.includes("\"nonsense\""), TRACKING_TYPES.every((type) => trackingError.includes(type))], [true, true]);
check("normalization defaults", normalizeTracking({ type: "checkbox" }), { type: "checkbox", target: null, unit: null, period: "daily" });
check("normalization without arguments defaults to checkbox", normalizeTracking(), { type: "checkbox", target: null, unit: null, period: "daily" });
check("normalization preserves explicit values", normalizeTracking({ type: "count", target: 20, unit: "pages", period: "weekly" }), { type: "count", target: 20, unit: "pages", period: "weekly" });
check("normalization preserves target zero", normalizeTracking({ type: "count", target: 0 }).target, 0);
check("normalization preserves explicit null target", normalizeTracking({ type: "target", target: null }).target, null);
check("normalization drops unknown properties", Object.keys(normalizeTracking({ type: "count", target: 5, extra: true })).sort(), ["period", "target", "type", "unit"]);
for (const type of expectedTypes) check("normalization preserves type " + type, normalizeTracking({ type }).type, type);
const original = { type: "count" }; const normalized = normalizeTracking(original);
check("normalization returns a new object without mutating input", [original, normalized === original], [{ type: "count" }, false]);
throws("normalization validates invalid type", () => normalizeTracking({ type: "bogus" })); throws("normalization rejects missing type", () => normalizeTracking({})); throws("normalization rejects null", () => normalizeTracking(null));
check("valid ordinary node name", isValidNodeName("UPSC"), true);
check("valid punctuation and spaces", isValidNodeName("Semester 5 — AI"), true);
check("valid surrounding whitespace when content remains", isValidNodeName("  padded  "), true);
check("string zero is a valid name", isValidNodeName("0"), true);
for (const [label, value] of [["empty", ""], ["spaces", "   "], ["tab/newline", "\t\n"], ["non-breaking space", "\u00a0"], ["null", null], ["undefined", undefined], ["number", 42], ["numeric zero", 0], ["boolean", true], ["object", {}], ["array", ["UPSC"]]]) check("invalid node name rejected: " + label, isValidNodeName(value), false);
console.log("\n" + (failures === 0 ? "ALL PASS" : failures + " FAILURE(S)")); process.exit(failures === 0 ? 0 : 1);