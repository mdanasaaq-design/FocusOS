/**
 * Return a stable Activity document ID for one occurrence generated from a
 * recurring Task. Reopening/completing the source Task after an ambiguous
 * network result must upsert the same next occurrence, not create duplicates.
 */
export function getRecurringTaskId(sourceTaskId, dueDate) {
  const sourceId = String(sourceTaskId || "").trim();
  const date = String(dueDate || "").trim();
  if (!sourceId) throw new Error("A source Task ID is required.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("A valid next due date is required.");
  return `recurring-${encodeURIComponent(sourceId)}-${date}`;
}
