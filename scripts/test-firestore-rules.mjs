const authBase = process.env.FIREBASE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099";
const firestoreBase = process.env.FIRESTORE_EMULATOR_URL || "http://127.0.0.1:8080";
const projectId = process.env.GCLOUD_PROJECT || "demo-focusos";
const apiKey = "demo-api-key";

async function signUp(email) {
  const response = await fetch(
    `${authBase}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password: "FocusOS-rules-test-2026!", returnSecureToken: true }),
    }
  );
  const payload = await response.json();
  if (!response.ok || !payload.localId || !payload.idToken) {
    throw new Error(`Unable to create Firestore rules test user: ${JSON.stringify(payload)}`);
  }
  return { uid: payload.localId, token: payload.idToken };
}

function documentUrl(uid) {
  return `${firestoreBase}/v1/projects/${projectId}/databases/(default)/documents/users/${uid}/rulesTest/probe`;
}

function collectionUrl(uid) {
  return `${firestoreBase}/v1/projects/${projectId}/databases/(default)/documents/users/${uid}/rulesTest`;
}

async function request(url, method, token, fields) {
  return fetch(url, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(fields ? { body: JSON.stringify({ fields }) } : {}),
  });
}

async function expectAllowed(response, label) {
  if (!response.ok) throw new Error(`Expected ${label} to be allowed; received ${response.status}: ${await response.text()}`);
}

async function expectDenied(response, label) {
  if (response.ok) throw new Error(`Security failure: ${label} was allowed.`);
}

const owner = await signUp(`rules-owner-${Date.now()}@focusos.test`);
const other = await signUp(`rules-other-${Date.now()}@focusos.test`);

// Owner CRUD: create, get, list, update and delete must remain available.
await expectAllowed(
  await request(documentUrl(owner.uid), "PATCH", owner.token, { verified: { booleanValue: true } }),
  "owner create"
);
await expectAllowed(await request(documentUrl(owner.uid), "GET", owner.token), "owner get");
await expectAllowed(await request(collectionUrl(owner.uid), "GET", owner.token), "owner list");
await expectAllowed(
  await request(`${documentUrl(owner.uid)}?updateMask.fieldPaths=verified`, "PATCH", owner.token, { verified: { booleanValue: false } }),
  "owner update"
);

// A different authenticated user must be denied every document operation,
// including reads and collection listing (not just writes).
await expectDenied(await request(documentUrl(owner.uid), "GET", other.token), "cross-owner get");
await expectDenied(await request(collectionUrl(owner.uid), "GET", other.token), "cross-owner list");
await expectDenied(
  await request(`${documentUrl(owner.uid)}?updateMask.fieldPaths=verified`, "PATCH", other.token, { verified: { booleanValue: false } }),
  "cross-owner update"
);
await expectDenied(await request(documentUrl(owner.uid), "DELETE", other.token), "cross-owner delete");
await expectDenied(
  await request(documentUrl(other.uid), "PATCH", owner.token, { verified: { booleanValue: true } }),
  "cross-owner create"
);

// Unauthenticated users must not read, list, create, update or delete.
await expectDenied(await request(documentUrl(owner.uid), "GET", null), "unauthenticated get");
await expectDenied(await request(collectionUrl(owner.uid), "GET", null), "unauthenticated list");
await expectDenied(
  await request(documentUrl(`unauthenticated-${Date.now()}`), "PATCH", null, { verified: { booleanValue: true } }),
  "unauthenticated create"
);
await expectDenied(
  await request(`${documentUrl(owner.uid)}?updateMask.fieldPaths=verified`, "PATCH", null, { verified: { booleanValue: false } }),
  "unauthenticated update"
);
await expectDenied(await request(documentUrl(owner.uid), "DELETE", null), "unauthenticated delete");

await expectAllowed(await request(documentUrl(owner.uid), "DELETE", owner.token), "owner delete");
console.log("Firestore ownership rules passed: owner CRUD allowed; cross-owner and unauthenticated get/list/create/update/delete denied.");
