import assert from "node:assert/strict";
import { getProfileAccessMessage } from "../src/application/profileAccess.js";

assert.match(getProfileAccessMessage({ code: "permission-denied" }), /access this profile/i);
assert.match(getProfileAccessMessage({ code: "unauthenticated" }), /sign out and sign in again/i);
assert.match(getProfileAccessMessage({ code: "unavailable" }), /connection and try again/i);
assert.match(getProfileAccessMessage({ code: "network-request-failed" }), /connection and try again/i);
assert.match(getProfileAccessMessage({ code: "internal" }), /Try again, or sign out/i);

console.log("Profile access recovery message tests passed.");
