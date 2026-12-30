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
