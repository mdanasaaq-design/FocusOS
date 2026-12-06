/**
 * Compare a measurement with its nearest earlier record of the same name
 * and unit. Future/newer records and unit changes are never used as baseline.
 */
function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function finiteValue(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function getMeasurementDelta(entry, records = []) {
  if (!entry || typeof entry !== "object" || !Array.isArray(records)) return null;
  const date = entry.date;
  const name = String(entry.title || "").trim();
  const unit = String(entry.unit || "").trim();
  const value = finiteValue(entry.value);
  if (!isValidDateKey(date) || !name || value === null) return null;

  const previous = records
    .filter((candidate) => candidate && candidate.id !== entry.id
      && String(candidate.title || "").trim() === name
      && String(candidate.unit || "").trim() === unit
      && isValidDateKey(candidate.date)
      && candidate.date < date
      && finiteValue(candidate.value) !== null)
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  return previous ? value - finiteValue(previous.value) : null;
}
