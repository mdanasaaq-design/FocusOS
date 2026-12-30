import assert from "node:assert/strict";
import {
  secondsUntil, validDurations,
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
