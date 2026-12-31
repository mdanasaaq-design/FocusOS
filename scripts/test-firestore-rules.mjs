import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const authBase = process.env.FIREBASE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099";
const firestoreBase = process.env.FIRESTORE_EMULATOR_URL || "http://127.0.0.1:8080";
const projectId = process.env.GCLOUD_PROJECT || "demo-focusos";
const apiKey = "demo-api-key";
const suffix = randomUUID();
const documentsUrl = firestoreBase + "/v1/projects/" + projectId + "/databases/(default)/documents";

async function signUp(email) {
  const response = await fetch(
    authBase + "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + apiKey,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password: "FocusOS-rules-test-2026!", returnSecureToken: true }),
    }
  );
  const payload = await response.json();
  if (!response.ok || !payload.localId || !payload.idToken) {
    throw new Error("Unable to create Firestore rules test user: " + JSON.stringify(payload));
  }
  return { uid: payload.localId, token: payload.idToken };
}

async function request(method, url, token, fields) {
  return fetch(url, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: "Bearer " + token } : {}),
    },
    ...(fields ? { body: JSON.stringify({ fields }) } : {}),
  });
}

function documentUrl(uid, id) {
  return documentsUrl + "/users/" + uid + "/rulesTest/" + id;
}

function collectionUrl(uid) {
  return documentsUrl + "/users/" + uid + "/rulesTest";
}

async function expectAllowed(response, label) {
  const detail = response.ok ? "" : await response.text();
  assert.equal(response.ok, true, label + " should be allowed; received " + response.status + " " + detail);
}

async function expectDenied(response, label) {
  const detail = response.status === 403 || response.status === 401 ? "" : await response.text();
  assert.ok(
    response.status === 403 || response.status === 401,
    label + " should be denied; received " + response.status + " " + detail
  );
}

const owner = await signUp("rules-owner-" + suffix + "@focusos.test");
const other = await signUp("rules-other-" + suffix + "@focusos.test");
const ownerDoc = documentUrl(owner.uid, "probe");
const otherDoc = documentUrl(other.uid, "probe");

await expectAllowed(
  await request("PATCH", ownerDoc, owner.token, { verified: { booleanValue: true }, ownerMarker: { stringValue: "owner" } }),
  "Owner create"
);
await expectAllowed(await request("GET", ownerDoc, owner.token), "Owner read");
await expectAllowed(await request("GET", collectionUrl(owner.uid), owner.token), "Owner list");
await expectAllowed(
  await request("PATCH", ownerDoc, owner.token, { verified: { booleanValue: false }, ownerMarker: { stringValue: "updated" } }),
  "Owner update"
);
const updatedOwnerDoc = await request("GET", ownerDoc, owner.token);
await expectAllowed(updatedOwnerDoc, "Owner read after update");
const updatedPayload = await updatedOwnerDoc.json();
assert.equal(updatedPayload.fields.verified.booleanValue, false);
assert.equal(updatedPayload.fields.ownerMarker.stringValue, "updated");

await expectAllowed(
  await request("PATCH", otherDoc, other.token, { verified: { booleanValue: true }, ownerMarker: { stringValue: "other" } }),
  "Second owner create in own subtree"
);
await expectAllowed(await request("GET", otherDoc, other.token), "Second owner read in own subtree");
await expectAllowed(await request("GET", collectionUrl(other.uid), other.token), "Second owner list in own subtree");

const dayCollection = documentsUrl + "/users/" + owner.uid + "/pages/planner/values";
const dayUrl = dayCollection + "/2026-12-31";
const dayFields = { values: { mapValue: { fields: { score: { integerValue: "3" } } } } };
await expectAllowed(await request("PATCH", dayUrl, owner.token, dayFields), "Owner Page day");
for (const token of [other.token, null]) {
  await expectDenied(await request("GET", dayUrl, token), "Private Page day");
  await expectDenied(await request("GET", dayCollection, token), "Private Page history");
  await expectDenied(await request("PATCH", dayUrl, token, dayFields), "Protected Page day");
  await expectDenied(await request("DELETE", dayUrl, token), "Protected Page history");
}
await expectAllowed(await request("DELETE", dayUrl, owner.token), "Owner Page day removal");

// A signed-in second user must not read, list, create, update or delete data
// under the first user's UID, even when the target document already exists.
await expectDenied(await request("GET", ownerDoc, other.token), "Cross-user read");
await expectDenied(await request("GET", collectionUrl(owner.uid), other.token), "Cross-user list");
await expectDenied(
  await request("PATCH", documentUrl(owner.uid, "foreign-create"), other.token, { verified: { booleanValue: true } }),
  "Cross-user create"
);
await expectDenied(
  await request("PATCH", ownerDoc, other.token, { verified: { booleanValue: false } }),
  "Cross-user update"
);
await expectDenied(await request("DELETE", ownerDoc, other.token), "Cross-user delete");
const ownerAfterDeniedAttempts = await request("GET", ownerDoc, owner.token);
await expectAllowed(ownerAfterDeniedAttempts, "Owner read after denied cross-user operations");
assert.equal((await ownerAfterDeniedAttempts.json()).fields.ownerMarker.stringValue, "updated");

// Unauthenticated clients must be denied for every operation as well.
await expectDenied(await request("GET", ownerDoc, null), "Unauthenticated read");
await expectDenied(await request("GET", collectionUrl(owner.uid), null), "Unauthenticated list");
await expectDenied(
  await request("PATCH", documentUrl(owner.uid, "unauthenticated-create"), null, { verified: { booleanValue: true } }),
  "Unauthenticated create"
);
await expectDenied(
  await request("PATCH", ownerDoc, null, { verified: { booleanValue: false } }),
  "Unauthenticated update"
);
await expectDenied(await request("DELETE", ownerDoc, null), "Unauthenticated delete");

await expectAllowed(await request("DELETE", ownerDoc, owner.token), "Owner delete");
const ownerAfterDelete = await request("GET", ownerDoc, owner.token);
assert.equal(ownerAfterDelete.status, 404, "Owner should be able to delete the document from their own subtree");

console.log("Firestore ownership rules passed: own CRUD/list allowed; cross-user and unauthenticated read/list/create/update/delete denied.");
