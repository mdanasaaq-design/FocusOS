import { isValidDateKey, shiftDateKey } from "../lib/dates.js";

export const areas = ["Chest", "Shoulders", "Back", "Arms", "Core", "Glutes", "Quads", "Hamstrings", "Calves"];

export function workoutWindow(records, today, days) {
  if (![1, 7, 30].includes(days) || !isValidDateKey(today)) throw new Error("Invalid training window.");
  const first = shiftDateKey(today, 1 - days);
  const logs = records.filter(row => row.type === "workout" && !row.deletedAt && isValidDateKey(row.date) &&
    row.date >= first && row.date <= today).sort((a, b) => b.date.localeCompare(a.date));
  const trained = new Set();
  let volume = 0;
  for (const log of logs) {
    const data = log.metadata ?? {};
    if (Array.isArray(data.areas)) data.areas.filter(area => areas.includes(area)).forEach(area => trained.add(area));
    if (data.loadUnit !== "kg") continue;
    const numbers = [data.sets, data.reps, data.load].map(Number);
    if (numbers.every(n => Number.isFinite(n) && n > 0)) volume += numbers.reduce((a, b) => a * b);
  }
  return { logs, trained: [...trained], days: new Set(logs.map(row => row.date)).size, volume: Number(volume.toFixed(3)) };
}
