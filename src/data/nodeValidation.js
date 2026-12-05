// FocusOS — Node validation rules
// =====================================================================
// Pure validation/normalization logic used by data/nodes.js.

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

export function getMissingRequiredFields(fields, values, getValueKey = (field) => field.id) {
  if (!Array.isArray(fields)) return [];
  const source = values && typeof values === "object" && !Array.isArray(values) ? values : {};
  return fields.filter((field) => {
    if (!field?.required) return false;
    const value = source[getValueKey(field)];
    if (field.type === "checkbox") return value !== true;
    return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
  });
}

export function assertValidFields(fields) {
  if (!Array.isArray(fields)) throw new Error("Node fields must be an array.");
  const ids = new Set(); const names = new Set();
  fields.forEach((field, index) => {
    if (!field || typeof field !== "object" || Array.isArray(field)) throw new Error(`Node field ${index + 1} is invalid.`);
    if (typeof field.id !== "string" || !field.id.trim()) throw new Error(`Node field ${index + 1} needs a stable ID.`);
    if (field.id === "__progress") throw new Error("Node field ID __progress is reserved for tracking values.");
    if (ids.has(field.id)) throw new Error(`Duplicate Node field ID: ${field.id}.`);
    ids.add(field.id);
    if (typeof field.name !== "string" || !field.name.trim()) throw new Error(`Node field ${index + 1} needs a name.`);
    const name = field.name.trim().toLocaleLowerCase();
    if (names.has(name)) throw new Error(`Node field names must be unique: ${field.name.trim()}.`);
    names.add(name);
    if (!isValidFieldType(field.type)) throw new Error(`Unsupported Node field type: ${field.type}.`);
    if (field.type === "file" && field.required) throw new Error(`File field "${field.name.trim()}" cannot be required until file storage is supported.`);
    if (field.type === "select") {
      const options = Array.isArray(field.options) ? field.options.map((option) => typeof option === "string" ? option.trim() : "") : [];
      if (!options.length || options.some((option) => !option)) throw new Error(`Select field "${field.name.trim()}" needs non-empty options.`);
      if (new Set(options.map((option) => option.toLocaleLowerCase())).size !== options.length) throw new Error(`Select field "${field.name.trim()}" has duplicate options.`);
    }
  });
  return fields;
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
