import { Timestamp } from "firebase/firestore";

// v4 reserves $timestamp. Escape every user key starting with $ so ordinary
// maps, including timestamp lookalikes, survive the JSON round trip.
export function encodeValue(value) {
  if (value instanceof Timestamp) return { $timestamp: [value.seconds, value.nanoseconds] };
  if (Array.isArray(value)) return value.map(encodeValue);
  if (value && typeof value === "object") {
    if (Object.getPrototypeOf(value) !== Object.prototype) throw new Error("Unsupported backup field type.");
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key.startsWith("$") ? "$" + key : key, encodeValue(item)]));
  }
  if (typeof value === "number" && !Number.isFinite(value)) throw new Error("Cannot export a non-finite number.");
  return value;
}

export function decodeValue(value) {
  if (Array.isArray(value)) return value.map(decodeValue);
  if (!value || typeof value !== "object") return value;
  if (Object.hasOwn(value, "$timestamp")) {
    const parts = value.$timestamp;
    if (Object.keys(value).length !== 1 || !Array.isArray(parts) || parts.length !== 2 || !parts.every(Number.isInteger)) {
      throw new Error("Invalid backup timestamp.");
    }
    return new Timestamp(...parts);
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (key.startsWith("$") && !key.startsWith("$$")) throw new Error("Unknown backup field encoding.");
    return [key.startsWith("$") ? key.slice(1) : key, decodeValue(item)];
  }));
}

const encoder = new TextEncoder();
export const bytes = (text) => encoder.encode(text).length;

// Firestore storage accounting includes the document name, field names,
// nested map overhead and fixed-width numbers, even when JSON is compact.
export function documentBytes(uid, path, data) {
  const label = path.join("/");
  function size(value, depth) {
    if (depth > 20) throw new Error(label + " exceeds Firestore nesting limits.");
    if (value === null || typeof value === "boolean") return 1;
    if (value instanceof Timestamp || Number.isFinite(value)) return 8;
    if (typeof value === "string") return bytes(value) + 1;
    if (Array.isArray(value)) {
      if (value.some(Array.isArray)) throw new Error(label + " contains nested arrays.");
      return value.reduce((total, item) => total + size(item, depth + 1), 0);
    }
    if (!value || typeof value !== "object") throw new Error(label + " contains an invalid value.");
    let total = 32;
    for (const [key, item] of Object.entries(value)) {
      if (!key || bytes(key) > 1500 || /^__.*__$/s.test(key)) throw new Error(label + " contains an invalid field name.");
      total += bytes(key) + 1 + size(item, depth + 1);
    }
    return total;
  }
  if (data instanceof Timestamp) throw new Error(label + " must be a document.");
  const total = ["users", uid, ...path].reduce((n, part) => n + bytes(part) + 1, 16) + size(data, 0);
  if (total > 1024 * 1024) throw new Error(label + " is too large to restore safely.");
  return total;
}
