import { istDay } from "./streak";

export const BADGES = [
  { days: 3, name: "Spark" },
  { days: 7, name: "Flame" },
  { days: 30, name: "Blaze" },
  { days: 100, name: "Legend" },
];

/** Longest run of consecutive YYYY-MM-DD days. */
export function bestStreak(days: string[]): number {
  const stamps = [...new Set(days)].map((d) => Date.parse(`${d}T00:00:00Z`)).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  stamps.forEach((t, i) => {
    run = i && t - stamps[i - 1] === 864e5 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/** Monday of the current week in India. */
export function weekStart(now = Date.now()): string {
  const today = istDay(0, now);
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  return istDay(weekday, now);
}
