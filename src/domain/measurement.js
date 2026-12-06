/**
 * Compare a measurement with its nearest earlier record of the same name
 * and unit. Future/newer records and unit changes are never used as baseline.
 */
export function getMeasurementDelta(entry, records = []) {
  if (!entry || typeof entry !== "object" || !Array.isArray(records)) return null;
  const date = String(entry.date || "");
  const name = String(entry.title || "").trim();
  const unit = String(entry.unit || "").trim();
  const value = Number(entry.value);
  if (!date || !name || !Number.isFinite(value)) return null;

  const previous = records
    .filter((candidate) => candidate && candidate.id !== entry.id
      && String(candidate.title || "").trim() === name
      && String(candidate.unit || "").trim() === unit
      && String(candidate.date || "") < date
      && Number.isFinite(Number(candidate.value)))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0];

  return previous ? value - Number(previous.value) : null;
}
