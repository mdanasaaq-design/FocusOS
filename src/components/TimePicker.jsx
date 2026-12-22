import { useId } from "react";
import { formatTimeValue, getMinuteOptions, parseTimeValue } from "../lib/timePicker";

const HOURS_12 = Array.from({ length: 12 }, (_, index) => index + 1);

const selectClass = "focusos-input focusos-time-select text-center text-xs appearance-none";

export default function TimePicker({ value, onChange, disabled = false, id }) {
  const generatedId = useId();
  const pickerId = id || generatedId;
  const { hour12, minute, period } = parseTimeValue(value);
  const minuteOptions = getMinuteOptions(minute);
  const update = (nextHour = hour12, nextMinute = minute, nextPeriod = period) => {
    if (typeof onChange === "function") {
      onChange(formatTimeValue(nextHour, nextMinute, nextPeriod));
    }
  };

  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label="Time">
      <select
        id={`${pickerId}-hour`}
        value={hour12}
        onChange={(event) => update(Number(event.target.value))}
        className={`${selectClass} w-14`}
        aria-label="Hour"
        disabled={disabled}
      >
        {HOURS_12.map((hour) => (
          <option key={hour} value={hour}>{hour}</option>
        ))}
      </select>
      <span className="px-0.5 text-sm text-parchment-300" aria-hidden="true">:</span>
      <select
        id={`${pickerId}-minute`}
        value={minute}
        onChange={(event) => update(hour12, Number(event.target.value))}
        className={`${selectClass} w-16`}
        aria-label="Minute"
        disabled={disabled}
      >
        {minuteOptions.map((option) => (
          <option key={option} value={option}>{String(option).padStart(2, "0")}</option>
        ))}
      </select>
      <div className="ml-1 inline-flex overflow-hidden rounded-control border border-ink-500" role="group" aria-label="AM or PM">
        {["AM", "PM"].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => update(hour12, minute, option)}
            className={`min-h-10 px-2 text-xs font-semibold focus-visible:outline-offset-[-2px] ${period === option ? "bg-brass-500 text-ink-950" : "bg-ink-700 text-parchment-200 hover:bg-ink-600"}`}
            aria-pressed={period === option}
            disabled={disabled}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
