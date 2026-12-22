export function parseTimeValue(value) {
  if (typeof value !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return { hour12: 9, minute: 0, period: "AM" };
  }

  const [hour24, minute] = value.split(":").map(Number);
  return {
    hour12: hour24 % 12 || 12,
    minute,
    period: hour24 >= 12 ? "PM" : "AM",
  };
}

export function formatTimeValue(hour12, minute, period) {
  const normalizedHour = Number(hour12);
  const normalizedMinute = Number(minute);
  if (!Number.isInteger(normalizedHour) || normalizedHour < 1 || normalizedHour > 12) {
    throw new RangeError("Hour must be an integer from 1 to 12.");
  }
  if (!Number.isInteger(normalizedMinute) || normalizedMinute < 0 || normalizedMinute > 59) {
    throw new RangeError("Minute must be an integer from 0 to 59.");
  }
  if (period !== "AM" && period !== "PM") {
    throw new RangeError("Period must be AM or PM.");
  }

  let hour24 = normalizedHour % 12;
  if (period === "PM") hour24 += 12;
  return `${String(hour24).padStart(2, "0")}:${String(normalizedMinute).padStart(2, "0")}`;
}

export function updateTimeValue(value, changes = {}) {
  const current = parseTimeValue(value);
  return formatTimeValue(
    changes.hour12 ?? current.hour12,
    changes.minute ?? current.minute,
    changes.period ?? current.period,
  );
}

export function getMinuteOptions(currentMinute) {
  const standardMinutes = Array.from({ length: 12 }, (_, index) => index * 5);
  if (!Number.isInteger(currentMinute) || currentMinute < 0 || currentMinute > 59) {
    return standardMinutes;
  }
  return [...new Set([...standardMinutes, currentMinute])].sort((a, b) => a - b);
}
