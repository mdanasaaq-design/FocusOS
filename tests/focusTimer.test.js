import assert from "node:assert/strict";
import {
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
