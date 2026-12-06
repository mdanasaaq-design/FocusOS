/**
 * Build a stable owner-scoped Activity document ID for one create attempt.
 * The caller must retain attemptId while retrying that exact submission and
 * generate a fresh attemptId for a separate intentional record.
 */
export function getActivityAttemptDocumentId(recordType, attemptId) {
  const type = String(recordType || "").trim();
  const attempt = String(attemptId || "").trim();
  if (!type) throw new Error("An Activity record type is required.");
  if (!attempt) throw new Error("An Activity attempt ID is required.");
  return `activity-${encodeURIComponent(type)}-${encodeURIComponent(attempt)}`;
}
