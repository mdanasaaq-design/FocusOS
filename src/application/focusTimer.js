export function decrementTimer(remaining) {
  const seconds = Number(remaining);
  if (!Number.isFinite(seconds)) return 0;
  return Math.max(0, Math.floor(seconds) - 1);
}

export function claimTimerCompletion(guard) {
  if (guard.current) return false;
  guard.current = true;
  return true;
}

export function resetTimerCompletion(guard) {
  guard.current = false;
}

// Background tabs may skip interval callbacks. Use the clock on every tick.
export function secondsUntil(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function validDurations(focus, rest) {
  return Number.isInteger(focus) && focus >= 1 && focus <= 240 &&
    Number.isInteger(rest) && rest >= 1 && rest <= 120;
}

export function restAfterFocus(count, shortMinutes, longMinutes = 15, cycle = 4) {
  if (!validDurations(1, shortMinutes) || !validDurations(1, longMinutes) ||
      !Number.isInteger(cycle) || cycle < 2 || cycle > 12 ||
      !Number.isInteger(count) || count < 0) throw new Error("Invalid focus cycle.");
  return count + 1 >= cycle
    ? { count: 0, phase: "long", seconds: longMinutes * 60 }
    : { count: count + 1, phase: "break", seconds: shortMinutes * 60 };
}

const prefix = "clarity:timer:";
export function timerKey(uid, pageId, placementId, tool) {
  return prefix + JSON.stringify([uid, pageId ?? null, placementId ?? null, tool]);
}

export function clearTimers(storage) {
  for (let i = storage.length - 1; i >= 0; i--) {
    const key = storage.key(i);
    if (key?.startsWith(prefix)) storage.removeItem(key);
  }
}

export function recoverTimer(key, tool, now = Date.now()) {
  try {
    const data = JSON.parse(window.sessionStorage.getItem(key));
    if (!data || typeof data.label !== "string" || !Number.isSafeInteger(data.started) ||
        data.started > now || data.started <= 0 || !/^[A-Za-z0-9]{20}$/.test(data.id)) return null;
    if (tool === "timer") return data;
    if (!validDurations(data.focus, data.rest) || !["focus", "break", "long"].includes(data.phase) ||
        !Number.isInteger(data.count) || data.count < 0 || data.count > 11 ||
        !Number.isSafeInteger(data.left) || data.left < 0 || data.left > 14400 ||
        !Number.isSafeInteger(data.deadline) || data.deadline < 0 || data.deadline > now + 14400000) return null;
    return { ...data, left: data.deadline ? secondsUntil(data.deadline, now) : data.left };
  } catch { return null; }
}

export function storeTimer(key, data) {
  try {
    if (data) window.sessionStorage.setItem(key, JSON.stringify(data));
    else window.sessionStorage.removeItem(key);
    return true;
  } catch { return false; }
}
