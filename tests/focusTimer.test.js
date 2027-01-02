import assert from "node:assert/strict";
import {
  secondsUntil, validDurations, restAfterFocus,
  timerKey, recoverTimer, storeTimer, clearTimers,
  claimTimerCompletion,
  decrementTimer,
  resetTimerCompletion,
} from "../src/application/focusTimer.js";

assert.equal(decrementTimer(3), 2);
assert.equal(decrementTimer(1), 0);
assert.equal(decrementTimer(0), 0);
assert.equal(decrementTimer(-1), 0);
assert.equal(decrementTimer("invalid"), 0);

const completionGuard = { current: false };
assert.equal(claimTimerCompletion(completionGuard), true);
assert.equal(claimTimerCompletion(completionGuard), false);
assert.equal(completionGuard.current, true);

resetTimerCompletion(completionGuard);
assert.equal(completionGuard.current, false);
assert.equal(claimTimerCompletion(completionGuard), true);
assert.equal(claimTimerCompletion(completionGuard), false);

console.log("Focus timer lifecycle contract tests passed.");

assert.equal(secondsUntil(60000, 50123), 10);
assert.equal(secondsUntil(60000, 180000), 0);
assert.equal(validDurations(25, 5), true);
for (const invalid of [0, -1, 1.5, NaN, Infinity, 241]) assert.equal(validDurations(invalid, 5), false);
assert.equal(validDurations(30, 121), false);
assert.deepEqual(restAfterFocus(0, 5), { count: 1, phase: "break", seconds: 300 });
assert.deepEqual(restAfterFocus(3, 5), { count: 0, phase: "long", seconds: 900 });
assert.deepEqual(restAfterFocus(1, 2, 12, 2), { count: 0, phase: "long", seconds: 720 });
for (const bad of [0, 1.5, 13, Infinity]) assert.throws(() => restAfterFocus(0, 5, 15, bad));

const records = new Map();
const storage = {
  get length() { return records.size; },
  key: i => [...records.keys()][i],
  getItem: key => records.get(key) ?? null,
  removeItem: key => records.delete(key),
  setItem: (key, value) => records.set(key, value),
};
globalThis.window = { sessionStorage: storage };
const key = timerKey("tester", "page", null, "focus");
const session = { id: "A".repeat(20), label: "", started: 1000, focus: 1, rest: 2,
  phase: "focus", count: 0, left: 60, deadline: 61000 };
assert.equal(storeTimer(key, session), true);
assert.equal(recoverTimer(key, "focus", 11000).left, 50);
assert.equal(recoverTimer(key, "focus", 65000).left, 0);
assert.equal(recoverTimer(timerKey("other", "page", null, "focus"), "focus"), null);
storeTimer(key, { ...session, deadline: 0, left: 13 });
assert.equal(recoverTimer(key, "focus", 65000).left, 13);
storeTimer(key, { ...session, id: "../bad" });
assert.equal(recoverTimer(key, "focus", 11000), null);
storage.setItem("other", "keep");
clearTimers(storage);
assert.equal(storage.getItem(key), null);
assert.equal(storage.getItem("other"), "keep");
delete globalThis.window;
