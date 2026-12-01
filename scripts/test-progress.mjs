// Plain-Node regression tests for the shared Node progress contract.
import { calculateLeafProgress, aggregateChildrenProgress, computeNodeProgress, TRACKING_TYPES } from "../src/domain/progress.js";
let failures = 0;
function check(label, actual, expected) { if (JSON.stringify(actual) !== JSON.stringify(expected)) { failures++; console.error("FAIL " + label + ": expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual)); } else console.log("ok " + label); }
function throws(label, fn) { try { fn(); failures++; console.error("FAIL " + label + ": expected an exception"); } catch { console.log("ok " + label); } }
check("checkbox true", calculateLeafProgress({ type: "checkbox" }, true), 100);
check("checkbox false", calculateLeafProgress({ type: "checkbox" }, false), 0);
check("checkbox undefined", calculateLeafProgress({ type: "checkbox" }, undefined), 0);
check("count ratio", calculateLeafProgress({ type: "count", target: 10 }, 5), 50);
check("count at target", calculateLeafProgress({ type: "count", target: 10 }, 10), 100);
check("count clamps above target", calculateLeafProgress({ type: "count", target: 10 }, 15), 100);
check("duration ratio", calculateLeafProgress({ type: "duration", target: 60 }, 15), 25);
check("target missing target", calculateLeafProgress({ type: "target", target: null }, 5), 0);
check("zero target avoids division by zero", calculateLeafProgress({ type: "target", target: 0 }, 5), 0);
check("negative actual clamps to zero", calculateLeafProgress({ type: "count", target: 10 }, -5), 0);
check("percentage direct", calculateLeafProgress({ type: "percentage" }, 42), 42);
check("percentage clamps high", calculateLeafProgress({ type: "percentage" }, 150), 100);
check("percentage clamps low", calculateLeafProgress({ type: "percentage" }, -10), 0);
check("manual direct", calculateLeafProgress({ type: "manual" }, 77), 77);
check("manual clamps high", calculateLeafProgress({ type: "manual" }, 150), 100);
check("manual clamps low", calculateLeafProgress({ type: "manual" }, -10), 0);
check("non-numeric count value becomes zero", calculateLeafProgress({ type: "count", target: 10 }, "abc"), 0);
check("negative target becomes zero progress", calculateLeafProgress({ type: "count", target: -10 }, 5), 0);
throws("derived is not a leaf tracking type", () => calculateLeafProgress({ type: "derived" }, 50));
throws("unsupported type throws", () => calculateLeafProgress({ type: "nonsense" }, 1));
throws("missing type throws", () => calculateLeafProgress({}, 1));
throws("missing tracking throws", () => calculateLeafProgress(undefined, 1));
throws("null tracking throws", () => calculateLeafProgress(null, 1));
throws("node without tracking throws", () => computeNodeProgress({}, 1));
check("children average", aggregateChildrenProgress([100, 0, 50]), 50);
check("four of five children average to 80", aggregateChildrenProgress([100, 100, 100, 100, 0]), 80);
check("empty children aggregate to zero", aggregateChildrenProgress([]), 0);
check("non-array children aggregate to zero", aggregateChildrenProgress(null), 0);
check("child values are clamped before averaging", aggregateChildrenProgress([150, -50]), 50);
check("derived dispatch aggregates children", computeNodeProgress({ tracking: { type: "derived" } }, null, [100, 50]), 75);
check("leaf dispatch calculates own value", computeNodeProgress({ tracking: { type: "checkbox" } }, true, []), 100);
check("derived node with no children is zero", computeNodeProgress({ tracking: { type: "derived" } }, null, []), 0);
check("derived node ignores its own value", computeNodeProgress({ tracking: { type: "derived" } }, 100, [0]), 0);
check("leaf node ignores children progress", computeNodeProgress({ tracking: { type: "checkbox" } }, true, [0]), 100);
check("TRACKING_TYPES has seven entries", TRACKING_TYPES.length, 7);
check("TRACKING_TYPES is the exact supported set", [...TRACKING_TYPES].sort(), ["checkbox", "count", "derived", "duration", "manual", "percentage", "target"]);
for (const type of TRACKING_TYPES) { const node = { tracking: { type, target: 10 } }; const result = type === "derived" ? computeNodeProgress(node, null, [40]) : computeNodeProgress(node, 5); check("dispatch supports " + type + " with bounded numeric result", typeof result === "number" && result >= 0 && result <= 100, true); }
console.log("\n" + (failures === 0 ? "ALL PASS" : failures + " FAILURE(S)")); process.exit(failures === 0 ? 0 : 1);