/**
 * Stable Firestore document ID for one user-initiated Goal progress attempt.
 * The caller retains attemptId across retries and creates a new one only
 * when the user changes the value or intentionally starts another log.
 */
export function getGoalProgressId(goalId, attemptId) {
  const goal = String(goalId || "").trim();
  const attempt = String(attemptId || "").trim();
  if (!goal) throw new Error("A Goal ID is required.");
  if (!attempt) throw new Error("A progress attempt ID is required.");
  return `goal-progress-${encodeURIComponent(goal)}-${encodeURIComponent(attempt)}`;
}
