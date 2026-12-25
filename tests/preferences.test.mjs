import assert from "node:assert/strict";
import { DEFAULT_PREFERENCES, normalizePreferences, formatConfiguredDate, formatConfiguredTime, getConfiguredTimeGreeting } from "../src/lib/preferences.js";

const defaults = normalizePreferences();
assert.equal(defaults.timeFormat, "24h");
assert.equal(defaults.greeting.prefixText, "Assalamualaikum warahmatullahi wabarakatuhu");
assert.equal(defaults.clock.showSeconds, true);

const noPrefix = normalizePreferences({ greeting: { prefixText: "", prefixEnabled: true } });
assert.equal(noPrefix.greeting.prefixText, "");
assert.equal(noPrefix.greeting.prefixEnabled, false);

const time = formatConfiguredTime(new Date("2026-10-04T01:24:45+05:30"), defaults, { timeZone: "Asia/Kolkata", second: "2-digit" });
assert.match(time, /^01:24:45$/);

const noSeconds12h = normalizePreferences({ timeFormat: "12h", timeZone: "UTC", clock: { showSeconds: false } });
assert.equal(formatConfiguredTime(new Date("2026-01-01T00:00:00.000Z"), noSeconds12h), "12:00 AM");
assert.equal(formatConfiguredTime(new Date("2026-01-01T12:00:00.000Z"), noSeconds12h), "12:00 PM");
assert.equal(formatConfiguredTime(new Date("2026-01-01T23:59:00.000Z"), noSeconds12h), "11:59 PM");

const custom = normalizePreferences({
  timeFormat: "12h",
  language: "ur",
  greeting: { mode: "custom", text: "Khush aamdeed" },
});
assert.equal(custom.direction, "rtl");
assert.equal(getConfiguredTimeGreeting(new Date(), custom), "Khush aamdeed");
assert.equal(normalizePreferences({ calendar: { primary: "hijri" } }).calendar.primary, "gregorian");

const date = new Date("2026-01-01T12:00:00.000Z");
for (const style of ["short", "medium", "long", "full"]) {
  const configured = formatConfiguredDate(date, { locale: "en-US", timeZone: "UTC", dateFormat: style });
  const expected = new Intl.DateTimeFormat("en-US", { dateStyle: style, timeZone: "UTC" }).format(date);
  assert.equal(configured, expected, `dateFormat=${style} is applied by the shared formatter`);
}
assert.notEqual(
  formatConfiguredDate(date, { locale: "en-US", timeZone: "UTC", dateFormat: "short" }),
  formatConfiguredDate(date, { locale: "en-US", timeZone: "UTC", dateFormat: "full" })
);

assert.equal(formatConfiguredDate(new Date("invalid"), defaults), "—");
assert.equal(formatConfiguredDate(null, defaults), "—");
assert.equal(formatConfiguredTime(new Date("invalid"), defaults), "—");

const invalid = normalizePreferences({ locale: "%%", timeZone: "Not/AZone", language: "xx", direction: "rtl" });
assert.equal(invalid.locale, DEFAULT_PREFERENCES.locale);
assert.equal(invalid.timeZone, DEFAULT_PREFERENCES.timeZone);
assert.equal(invalid.language, "en");
assert.equal(invalid.direction, "ltr");

console.log("preferences tests passed");
