// FocusOS — user preferences
// Preferences are stored inside users/{uid}/config/main.
import { translations } from "./i18n.js";

const TIME_ZONE_ALIASES = { India: "Asia/Kolkata", "Asia/Calcutta": "Asia/Kolkata" };
const SUPPORTED_LANGUAGES = Object.keys(translations);

const canonicalizeTimeZone = (value) => {
  const normalized = typeof value === "string" ? value.trim() : "";
  return TIME_ZONE_ALIASES[normalized] || normalized;
};

const DEVICE_TIME_ZONE = (() => {
  try {
    return canonicalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone) || "Asia/Kolkata";
  } catch {
    return "Asia/Kolkata";
  }
})();

export const DEFAULT_PREFERENCES = {
  language: "en",
  locale: "en-IN",
  direction: "ltr",
  calendar: { primary: "gregorian", secondary: "hijri", showSecondary: true, hijriMethod: "tabular", additional: [] },
  dateFormat: "long",
  timeFormat: "24h",
  timeZone: DEVICE_TIME_ZONE,
  weekStartsOn: 0,
  greeting: {
    enabled: true,
    mode: "time",
    text: "Hello",
    includeName: true,
    prefixEnabled: true,
    prefixText: "Assalamualaikum warahmatullahi wabarakatuhu",
    timeMessages: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", night: "Good night" },
  },
  clock: { enabled: true, showSeconds: true, style: "digital" },
  accessibility: { scale: "normal", highContrast: false, reducedMotion: false, largeTargets: false, density: "comfortable" },
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function isValidTimeZone(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}

function isValidLocale(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    new Intl.DateTimeFormat(value).format();
    return true;
  } catch {
    return false;
  }
}

export function normalizePreferences(preferences = {}) {
  const source = preferences && typeof preferences === "object" && !Array.isArray(preferences) ? preferences : {};
  const calendar = source.calendar && typeof source.calendar === "object" && !Array.isArray(source.calendar) ? source.calendar : {};
  const greeting = source.greeting && typeof source.greeting === "object" && !Array.isArray(source.greeting) ? source.greeting : {};
  const timeMessages = greeting.timeMessages && typeof greeting.timeMessages === "object" && !Array.isArray(greeting.timeMessages) ? greeting.timeMessages : {};
  const clock = source.clock && typeof source.clock === "object" && !Array.isArray(source.clock) ? source.clock : {};
  const accessibility = source.accessibility && typeof source.accessibility === "object" && !Array.isArray(source.accessibility) ? source.accessibility : {};
  const next = {
    ...clone(DEFAULT_PREFERENCES),
    ...source,
    calendar: { ...DEFAULT_PREFERENCES.calendar, ...calendar, additional: Array.isArray(calendar.additional) ? calendar.additional : [] },
    greeting: { ...DEFAULT_PREFERENCES.greeting, ...greeting, timeMessages: { ...DEFAULT_PREFERENCES.greeting.timeMessages, ...timeMessages } },
    clock: { ...DEFAULT_PREFERENCES.clock, ...clock },
    accessibility: { ...DEFAULT_PREFERENCES.accessibility, ...accessibility },
  };

  if (!["ltr", "rtl"].includes(next.direction)) next.direction = "ltr";
  if (!["12h", "24h"].includes(next.timeFormat)) next.timeFormat = DEFAULT_PREFERENCES.timeFormat;
  const weekStartsOn = Number(next.weekStartsOn);
  next.weekStartsOn = Number.isInteger(weekStartsOn) && weekStartsOn >= 0 && weekStartsOn <= 6 ? weekStartsOn : DEFAULT_PREFERENCES.weekStartsOn;
  if (!isValidLocale(next.locale)) next.locale = DEFAULT_PREFERENCES.locale;
  next.timeZone = canonicalizeTimeZone(next.timeZone);
  if (!isValidTimeZone(next.timeZone)) next.timeZone = DEFAULT_PREFERENCES.timeZone;
  if (!SUPPORTED_LANGUAGES.includes(next.language)) next.language = "en";
  if (["ur", "ar"].includes(next.language)) next.direction = "rtl";
  else next.direction = "ltr";

  if (!["normal", "large", "extra-large"].includes(next.accessibility.scale)) next.accessibility.scale = "normal";
  if (!["comfortable", "compact", "spacious"].includes(next.accessibility.density)) next.accessibility.density = "comfortable";
  next.calendar.primary = "gregorian";
  if (!["tabular", "ummalqura"].includes(next.calendar.hijriMethod)) next.calendar.hijriMethod = "tabular";
  if (!["gregorian", "hijri", "none"].includes(next.calendar.secondary)) next.calendar.secondary = "hijri";
  next.calendar.showSecondary = next.calendar.secondary !== "none" && next.calendar.showSecondary !== false;

  if (!["custom", "time"].includes(next.greeting.mode)) next.greeting.mode = "time";
  next.greeting.enabled = next.greeting.enabled !== false;
  next.greeting.includeName = next.greeting.includeName !== false;
  next.greeting.prefixEnabled = next.greeting.prefixEnabled !== false;
  next.greeting.text = typeof next.greeting.text === "string" && next.greeting.text.trim() ? next.greeting.text.trim() : DEFAULT_PREFERENCES.greeting.text;
  if (typeof next.greeting.prefixText !== "string") next.greeting.prefixText = DEFAULT_PREFERENCES.greeting.prefixText;
  else next.greeting.prefixText = next.greeting.prefixText.trim();
  if (!next.greeting.prefixText) next.greeting.prefixEnabled = false;
  for (const key of ["morning", "afternoon", "evening", "night"]) {
    if (typeof next.greeting.timeMessages[key] !== "string" || !next.greeting.timeMessages[key].trim()) {
      next.greeting.timeMessages[key] = DEFAULT_PREFERENCES.greeting.timeMessages[key];
    }
  }

  next.clock.enabled = next.clock.enabled !== false;
  next.clock.showSeconds = next.clock.showSeconds === true;
  if (!["digital", "analog", "minimal", "flip", "binary"].includes(next.clock.style)) next.clock.style = "digital";
  next.calendar.additional = next.calendar.additional
    .filter((item) => item && typeof item.id === "string" && typeof item.name === "string")
    .slice(0, 10);
  return next;
}

function toValidDate(value) {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

export function getDateTimeLocale(preferences) {
  return normalizePreferences(preferences).locale || "en-IN";
}

export function formatConfiguredDate(date, preferences, options = {}) {
  const validDate = toValidDate(date);
  if (!validDate) return "—";
  const normalized = normalizePreferences(preferences);
  const hasExplicitDateParts = ["weekday", "era", "year", "month", "day", "dayPeriod", "hour", "minute", "second", "timeZoneName"].some((key) => Object.hasOwn(options, key));
  const dateStyle = { short: "short", medium: "medium", long: "long", full: "full" }[normalized.dateFormat] || "long";
  const formatOptions = options.dateStyle || hasExplicitDateParts ? options : { dateStyle, ...options };
  return new Intl.DateTimeFormat(normalized.locale || "en-IN", {
    ...formatOptions,
    timeZone: options.timeZone || normalized.timeZone,
  }).format(validDate);
}

export function formatConfiguredTime(date, preferences, options = {}) {
  const validDate = toValidDate(date);
  if (!validDate) return "—";
  const normalized = normalizePreferences(preferences);
  const includeSeconds = Boolean(options.second || normalized.clock.showSeconds);
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    ...(includeSeconds ? { second: "2-digit" } : {}),
    hour12: normalized.timeFormat === "12h",
    hourCycle: normalized.timeFormat === "12h" ? "h12" : "h23",
    timeZone: options.timeZone || normalized.timeZone,
  }).formatToParts(validDate);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  const time = values.hour.padStart(2, "0") + ":" + values.minute.padStart(2, "0") + (includeSeconds ? ":" + values.second.padStart(2, "0") : "");
  return normalized.timeFormat === "12h" ? (time + " " + (values.dayPeriod || "")).trim() : time;
}

export function getConfiguredTimeGreeting(date = new Date(), preferences) {
  const validDate = toValidDate(date) || new Date();
  const normalized = normalizePreferences(preferences);
  if (normalized.greeting.mode === "custom") return normalized.greeting.text;
  const hour = Number(new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone: normalized.timeZone,
  }).format(validDate));
  let timeGreeting = normalized.greeting.timeMessages.night;
  if (hour >= 5 && hour < 12) timeGreeting = normalized.greeting.timeMessages.morning;
  else if (hour >= 12 && hour < 17) timeGreeting = normalized.greeting.timeMessages.afternoon;
  else if (hour >= 17 && hour < 21) timeGreeting = normalized.greeting.timeMessages.evening;
  return normalized.greeting.prefixEnabled && normalized.greeting.prefixText
    ? normalized.greeting.prefixText + ", " + timeGreeting
    : timeGreeting;
}

export function applyPreferencesToDocument(preferences) {
  const normalized = normalizePreferences(preferences);
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.lang = normalized.language || "en";
  root.dir = normalized.direction;
  root.dataset.uiScale = normalized.accessibility.scale;
  root.dataset.density = normalized.accessibility.density;
  root.dataset.timeZone = normalized.timeZone;
  root.classList.toggle("high-contrast", normalized.accessibility.highContrast);
  root.classList.toggle("reduced-motion", normalized.accessibility.reducedMotion);
  root.classList.toggle("large-targets", normalized.accessibility.largeTargets);
}
