// FocusOS — Node validation rules
// =====================================================================
// Pure validation/normalization logic used by data/nodes.js.

import { isValidDateKey } from "../lib/dates.js";
import { TRACKING_TYPES } from "../domain/progress.js";
import { isValidNodeModuleKey, NODE_MODULE_KEYS } from "../modules/registry.js";

export const FIELD_TYPES = [
  "text",
  "number",
  "checkbox",
  "date",
  "time",
  "duration",
  "percentage",
  "select",
  "tags",
  "url",
  "file",
];

export function assertValidModuleKey(moduleKey) {
  if (!isValidNodeModuleKey(moduleKey)) {
    throw new Error(
      `Invalid moduleKey "${moduleKey}". Must be one of: ${NODE_MODULE_KEYS.join(", ")}.`
    );
  }
}

export function assertValidTracking(tracking) {
  const type = tracking?.type;
  if (!TRACKING_TYPES.includes(type)) {
    throw new Error(
      `Invalid tracking.type "${type}". Must be one of: ${TRACKING_TYPES.join(", ")}.`
    );
  }
}

export function normalizeTracking(tracking = { type: "checkbox" }) {
  assertValidTracking(tracking);
  return {
    type: tracking.type,
    target: tracking.target ?? null,
    unit: tracking.unit ?? null,
    period: tracking.period ?? "daily",
  };
}

export const DEFAULT_NODE_COLOR = "#428475";
export const DEFAULT_NODE_ICON = "◆";

export function normalizeNodePresentation(data = {}) {
  const source = data.presentation && typeof data.presentation === "object" ? data.presentation : data;
  return {
    showInNavigation: source.showInNavigation === true,
    showOnDashboard: source.showOnDashboard === true,
    navigationOrder: Number.isFinite(source.navigationOrder) ? Math.max(0, source.navigationOrder) : 0,
    dashboardOrder: Number.isFinite(source.dashboardOrder) ? Math.max(0, source.dashboardOrder) : 0,
    collapsedByDefault: source.collapsedByDefault === true,
  };
}

export function normalizeNodeIdentity(data = {}) {
  return {
    description: typeof data.description === "string" ? data.description.trim() : "",
    icon: typeof data.icon === "string" && data.icon.trim() ? data.icon.trim() : DEFAULT_NODE_ICON,
    color: typeof data.color === "string" && /^#[0-9A-Fa-f]{6}$/.test(data.color) ? data.color : DEFAULT_NODE_COLOR,
  };
}

export function isValidNodeName(name) {
  return typeof name === "string" && name.trim().length > 0;
}

export function isValidFieldType(type) {
  return FIELD_TYPES.includes(type);
}

export function normalizeField(field, index = 0) {
  const type = isValidFieldType(field?.type) ? field.type : "text";
  return {
    id: typeof field?.id === "string" && field.id.trim() ? field.id : `field_${index + 1}`,
    name: typeof field?.name === "string" && field.name.trim() ? field.name.trim() : `Field ${index + 1}`,
    type,
    required: field?.required === true,
    options: type === "select" && Array.isArray(field?.options) ? field.options.filter((option) => typeof option === "string") : [],
    unit: typeof field?.unit === "string" ? field.unit : "",
  };
}

export function normalizeFields(fields) {
  if (!Array.isArray(fields)) return [];
  return fields.map(normalizeField);
}

// Preserve optional false and numeric zero. Required checkboxes must be checked.
export function isEmptyFieldValue(value) {
  return value == null || (typeof value === "string" && !value.trim()) ||
    (Array.isArray(value) && value.every(isEmptyFieldValue));
}

export function getMissingRequiredFields(fields = [], values = {}, prefix = "") {
  return fields.filter(field => field.required && (field.type === "checkbox"
    ? values[prefix + field.id] !== true : isEmptyFieldValue(values[prefix + field.id])));
}

export function assertRequiredFields(fields, values, prefix) {
  const missing = getMissingRequiredFields(fields, values, prefix);
  if (missing.length) throw new Error("Complete required fields: " + missing.map(field => field.name).join(", "));
}

export function validateFieldSchema(fields) {
  if (!Array.isArray(fields)) throw new Error("Fields must be a list.");
  const ids = new Set();
  for (const field of fields) {
    if (!field || typeof field.id !== "string" || !field.id.trim() || ids.has(field.id) ||
        ["__proto__", "constructor", "prototype"].includes(field.id)) {
      throw new Error("Fields need unique, stable IDs.");
    }
    ids.add(field.id);
    if (typeof field.name !== "string" || !field.name.trim()) throw new Error("Give each field a name.");
    if (!isValidFieldType(field.type)) throw new Error("Choose a supported field type.");
    if (field.required !== undefined && typeof field.required !== "boolean") throw new Error("Invalid required field setting.");
    if (field.type === "select" && (!Array.isArray(field.options) || !field.options.length ||
        field.options.some(option => typeof option !== "string" || !option.trim()) ||
        new Set(field.options.map(option => option.trim())).size !== field.options.length)) {
      throw new Error("Provide unique, nonempty Select options.");
    }
  }
  return fields;
}

// Keep incomplete input (including trailing commas) editable until save.
export function normalizeFieldValues(fields, values, prefix = "") {
  const entries = [];
  for (const field of fields) {
    const key = prefix + field.id;
    if (!Object.hasOwn(values, key)) continue;
    let value = values[key];
    const invalid = () => { throw new Error(`Check ${field.name || field.id} (${field.type}).`); };
    if (field.type === "tags") {
      const tags = Array.isArray(value) ? value : String(value ?? "").split(",");
      value = tags.map(tag => tag.trim()).filter(Boolean);
    } else if (field.type === "file") {
      // Historical references are read-only.
    } else if (isEmptyFieldValue(value)) {
      value = "";
    } else if (["number", "percentage", "duration"].includes(field.type)) {
      if (!["number", "string"].includes(typeof value)) invalid();
      value = Number(value);
      if (!Number.isFinite(value) || (field.type === "percentage" && (value < 0 || value > 100)) ||
        (field.type === "duration" && value < 0)) invalid();
    } else if (field.type === "checkbox") {
      if (typeof value !== "boolean") invalid();
    } else {
      if (typeof value !== "string") invalid();
      if (field.type === "date" && !isValidDateKey(value)) invalid();
      if (field.type === "time" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) invalid();
      if (field.type === "select" && !field.options?.includes(value)) invalid();
      if (field.type === "url" && (!URL.canParse(value) || !/^https?:\/\//i.test(value))) invalid();
    }
    entries.push([key, value]);
  }
  const result = Object.fromEntries(entries);
  assertRequiredFields(fields, result, prefix);
  return result;
}
