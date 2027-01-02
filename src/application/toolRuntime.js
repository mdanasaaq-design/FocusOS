import { useState } from "react";
import { createActivityWriter } from "../application/activityAttempt.js";
import { createActivityOnce, createCapabilityActivityId } from "../data/capabilityActivity.js";

export const card = "rounded-xl border border-ink-700 bg-ink-800/40 p-4";
export const input = "w-full bg-ink-700 border border-ink-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-brass-500";
export const getConfiguredTimeZone = () => document.documentElement.dataset.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;

export function useActivityWriter() {
  const [write] = useState(() => createActivityWriter(createCapabilityActivityId, createActivityOnce));
  return write;
}
