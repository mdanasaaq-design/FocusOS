/**
 * Complete onboarding as a resumable sequence.
 *
 * The profile draft and attempt ID are persisted before dependent writes.
 * The completed flag is the final write. A stable Page ID makes a retry safe
 * when Firestore committed a write but the client did not receive its ACK.
 */
export async function completeOnboarding({
  uid,
  name,
  profile = null,
  attemptId,
  preferences,
  firstPageName = "",
  writeProfile,
  writeConfig,
  createPage,
  now = () => new Date().toISOString(),
}) {
  if (!uid) throw new Error("uid is required.");
  if (!String(name || "").trim()) throw new Error("name is required.");
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(String(attemptId || ""))) {
    throw new Error("attemptId must be a stable, valid identifier.");
  }
  if (typeof writeProfile !== "function" || typeof writeConfig !== "function" || typeof createPage !== "function") {
    throw new Error("onboarding persistence adapters are required.");
  }

  const trimmedName = String(name).trim();
  const trimmedPageName = String(firstPageName || "").trim();
  await writeProfile(uid, {
    name: trimmedName,
    hijriAdjustmentDays: profile?.hijriAdjustmentDays ?? 0,
    onboardingCompleted: false,
    onboardingAttemptId: attemptId,
    onboardingPreferences: preferences,
    onboardingFirstPageName: trimmedPageName,
    ...(profile?.createdAt ? {} : { createdAt: now() }),
  });
  await writeConfig(uid, { preferences });
  if (trimmedPageName) {
    await createPage(uid, { name: trimmedPageName, pageId: "onboarding-" + attemptId });
  }
  await writeProfile(uid, { onboardingCompleted: true });
}
