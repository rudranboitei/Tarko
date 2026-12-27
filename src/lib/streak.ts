const IST = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });

/** YYYY-MM-DD in India, `back` days before `now`. */
export const istDay = (back = 0, now = Date.now()) => IST.format(new Date(now - back * 864e5));

/** Consecutive days played, ending today (or yesterday if today is not played yet). */
export function streak(days: string[], now = Date.now()): number {
  const played = new Set(days);
  let i = played.has(istDay(0, now)) ? 0 : 1;
  let count = 0;
  while (played.has(istDay(i++, now))) count++;
  return count;
}

export type WeekDay = { day: string; label: string; today: boolean; past: boolean };

/** Monday to Sunday of this week in India. */
export function weekDays(now = Date.now()): WeekDay[] {
  const today = istDay(0, now);
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  return "MTWTFSS".split("").map((label, i) => {
    const day = istDay(weekday - i, now);
    return { day, label, today: i === weekday, past: i < weekday };
  });
}
