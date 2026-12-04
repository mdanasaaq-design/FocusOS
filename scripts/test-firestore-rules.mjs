const authBase = process.env.FIREBASE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099";
const firestoreBase = process.env.FIRESTORE_EMULATOR_URL || "http://127.0.0.1:8080";
const projectId = process.env.GCLOUD_PROJECT || "demo-focusos";
const apiKey = "demo-api-key";
const documentsBase = `${firestoreBase}/v1/projects/${projectId}/databases/(default)/documents`;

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

function authHeaders(token) {
  return {
    "content-type": "application/json",
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}
function documentUrl(uid, id = "probe") {
  return `${documentsBase}/users/${uid}/rulesTest/${id}`;
}
function collectionUrl(uid) {
  return `${documentsBase}/users/${uid}/rulesTest`;
}
function writeProbe(uid, token, verified = true, id = "probe") {
  return fetch(documentUrl(uid, id), {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ fields: { verified: { booleanValue: verified } } }),
  });
}
function readProbe(uid, token, id = "probe") {
  return fetch(documentUrl(uid, id), { headers: authHeaders(token) });
}
function listProbes(uid, token) {
  return fetch(collectionUrl(uid), { headers: authHeaders(token) });
}
function deleteProbe(uid, token, id = "probe") {
  return fetch(documentUrl(uid, id), { method: "DELETE", headers: authHeaders(token) });
}
async function expectAllowed(label, response) {
  if (!response.ok) throw new Error(`${label}: expected allowed, received ${response.status}: ${await response.text()}`);
}
async function expectDenied(label, response) {
  if (response.ok) throw new Error(`Security failure: ${label} unexpectedly succeeded.`);
}

const owner = await signUp(`rules-owner-${Date.now()}@focusos.test`);
const other = await signUp(`rules-other-${Date.now()}@focusos.test`);

// Both owners can create and read their own records.
await expectAllowed("owner A create", await writeProbe(owner.uid, owner.token));
await expectAllowed("owner B create", await writeProbe(other.uid, other.token));
await expectAllowed("owner A get", await readProbe(owner.uid, owner.token));
await expectAllowed("owner A list", await listProbes(owner.uid, owner.token));
await expectAllowed("owner B get", await readProbe(other.uid, other.token));
await expectAllowed("owner B list", await listProbes(other.uid, other.token));

// Owner A must not get, list, create, update or delete data in owner B's subtree.
await expectDenied("cross-owner get", await readProbe(other.uid, owner.token));
await expectDenied("cross-owner list", await listProbes(other.uid, owner.token));
await expectDenied("cross-owner create", await writeProbe(other.uid, owner.token, true, "foreign-create"));
await expectDenied("cross-owner update", await writeProbe(other.uid, owner.token, false));
await expectDenied("cross-owner delete", await deleteProbe(other.uid, owner.token));

// An unauthenticated caller must not read, list, create, update or delete user data.
await expectDenied("unauthenticated get", await readProbe(owner.uid, null));
await expectDenied("unauthenticated list", await listProbes(owner.uid, null));
await expectDenied("unauthenticated create", await writeProbe(`unauthenticated-${Date.now()}`, null));
await expectDenied("unauthenticated update", await writeProbe(owner.uid, null, false));
await expectDenied("unauthenticated delete", await deleteProbe(owner.uid, null));

// Owners retain full CRUD access to their own records.
await expectAllowed("owner update", await writeProbe(owner.uid, owner.token, false));
const updated = await (await readProbe(owner.uid, owner.token)).json();
if (updated.fields?.verified?.booleanValue !== false) throw new Error("Owner update did not persist.");
await expectAllowed("owner delete", await deleteProbe(owner.uid, owner.token));
await expectAllowed("owner B delete", await deleteProbe(other.uid, other.token));

console.log("Firestore ownership matrix passed: own CRUD allowed; cross-owner and unauthenticated get/list/create/update/delete denied.");
