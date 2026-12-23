import { useId } from "react";
import { getMinuteOptions, parseTimeValue, updateTimeValue } from "../lib/timePicker";
import { usePreferences } from "./PreferenceRuntime";

const HOURS_12 = Array.from({ length: 12 }, (_, index) => index + 1);
const HOURS_24 = Array.from({ length: 24 }, (_, index) => index);
const selectClass = "focusos-input focusos-time-select text-center text-xs appearance-none";

export default function TimePicker({ value, onChange, disabled = false, id }) {
  const generatedId = useId();
  const pickerId = id || generatedId;
  const { preferences } = usePreferences();
  const is24Hour = preferences.timeFormat === "24h";
  const parsed = parseTimeValue(value);
  const [hour24, minute24] = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || "") ? value.split(":").map(Number) : [9, 0];
  const minuteOptions = getMinuteOptions(parsed.minute);

  const update = (changes) => {
    if (typeof onChange !== "function") return;
    if (is24Hour) {
      const nextHour = changes.hour24 ?? hour24;
      const nextMinute = changes.minute ?? minute24;
      onChange(`${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`);
      return;
    }
    onChange(updateTimeValue(value, changes));
  };

  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={is24Hour ? "Time, 24-hour format" : "Time, 12-hour format"}>
      <select
        id={`${pickerId}-hour`}
        value={is24Hour ? String(hour24).padStart(2, "0") : parsed.hour12}
        onChange={(event) => update(is24Hour ? { hour24: Number(event.target.value) } : { hour12: Number(event.target.value) })}
        className={`${selectClass} w-14`}
        aria-label="Hour"
        disabled={disabled}
      >
        {(is24Hour ? HOURS_24 : HOURS_12).map((hour) => (
          <option key={hour} value={is24Hour ? String(hour).padStart(2, "0") : hour}>{is24Hour ? String(hour).padStart(2, "0") : hour}</option>
        ))}
      </select>
      <span className="px-0.5 text-sm text-parchment-300" aria-hidden="true">:</span>
      <select
        id={`${pickerId}-minute`}
        value={is24Hour ? minute24 : parsed.minute}
        onChange={(event) => update({ minute: Number(event.target.value) })}
        className={`${selectClass} w-16`}
        aria-label="Minute"
        disabled={disabled}
      >
        {minuteOptions.map((option) => (
          <option key={option} value={option}>{String(option).padStart(2, "0")}</option>
        ))}
      </select>
      {!is24Hour && (
        <div className="ms-1 inline-flex overflow-hidden rounded-control border border-ink-500" role="group" aria-label="AM or PM">
          {["AM", "PM"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => update({ period: option })}
              className={`min-h-10 px-2 text-xs font-semibold focus-visible:outline-offset-[-2px] ${parsed.period === option ? "bg-brass-500 text-ink-950" : "bg-ink-700 text-parchment-200 hover:bg-ink-600"}`}
              aria-pressed={parsed.period === option}
              disabled={disabled}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
