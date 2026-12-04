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
