import assert from "node:assert/strict";
import { completeOnboarding } from "../src/application/onboarding.js";

const preferences = { timeFormat: "24h" };
const base = {
  uid: "user-1",
  name: "  Anas  ",
  attemptId: "attempt-123",
  preferences,
  firstPageName: "Personal",
  now: () => "2026-12-24T00:00:00.000Z",
};

{
  const operations = [];
  await completeOnboarding({
    ...base,
    writeProfile: async (uid, data) => operations.push(["profile", uid, data]),
    writeConfig: async (uid, data) => operations.push(["config", uid, data]),
    createPage: async (uid, data) => operations.push(["page", uid, data]),
  });
  assert.deepEqual(operations.map(([type]) => type), ["profile", "config", "page", "profile"]);
  assert.equal(operations[0][2].onboardingCompleted, false);
  assert.equal(operations[0][2].onboardingAttemptId, "attempt-123");
  assert.equal(operations[0][2].name, "Anas");
  assert.equal(operations[0][2].createdAt, "2026-12-24T00:00:00.000Z");
  assert.deepEqual(operations[1][2], { preferences });
  assert.deepEqual(operations[2][2], { name: "Personal", pageId: "onboarding-attempt-123" });
  assert.deepEqual(operations[3][2], { onboardingCompleted: true });
}

{
  const pages = new Map();
  const profiles = [];
  let failAfterPageCommit = true;
  const adapters = {
    writeProfile: async (uid, data) => profiles.push({ uid, ...data }),
    writeConfig: async () => {},
    createPage: async (uid, data) => {
      // Simulate Firestore committing the deterministic document before the
      // client receives a network error. A retry upserts the same identity.
      pages.set(data.pageId, { uid, ...data });
      if (failAfterPageCommit) {
        failAfterPageCommit = false;
        throw new Error("simulated lost acknowledgement");
      }
    },
  };

  await assert.rejects(() => completeOnboarding({ ...base, ...adapters }), /lost acknowledgement/);
  assert.equal(profiles.at(-1).onboardingCompleted, false);
  assert.equal(pages.size, 1);
  await completeOnboarding({ ...base, ...adapters });
  assert.equal(pages.size, 1, "retry must not create a duplicate first Page");
  assert.equal(pages.get("onboarding-attempt-123").name, "Personal");
  assert.equal(profiles.at(-1).onboardingCompleted, true);
}

{
  const operations = [];
  await assert.rejects(() => completeOnboarding({
    ...base,
    writeProfile: async (uid, data) => operations.push(["profile", data]),
    writeConfig: async () => { throw new Error("config write failed"); },
    createPage: async () => operations.push(["page"]),
  }), /config write failed/);
  assert.equal(operations.length, 1);
  assert.equal(operations[0][1].onboardingCompleted, false);
}

{
  const operations = [];
  await completeOnboarding({
    ...base,
    firstPageName: " ",
    writeProfile: async (uid, data) => operations.push(["profile", data]),
    writeConfig: async () => operations.push(["config"]),
    createPage: async () => operations.push(["page"]),
  });
  assert.deepEqual(operations.map(([type]) => type), ["profile", "config", "profile"]);
}

await assert.rejects(() => completeOnboarding({
  ...base,
  attemptId: "../invalid",
  writeProfile: async () => {},
  writeConfig: async () => {},
  createPage: async () => {},
}), /stable, valid identifier/);

console.log("Onboarding recovery and idempotency tests passed.");
