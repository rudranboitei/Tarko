export const DAILY_SIZE = 25;

/** Takes newly written questions and the ones unused the longest, then mixes their order. */
export function pickDailyIds(
  pool: { id: number; used_on: string | null }[],
  fresh: number[] = [],
  random: () => number = Math.random,
): number[] {
  const rest = pool
    .filter((q) => !fresh.includes(q.id))
    .map((q) => ({ ...q, r: random() }))
    .sort((a, b) => (a.used_on ?? "").localeCompare(b.used_on ?? "") || a.r - b.r)
    .map((q) => q.id);
  return [...fresh, ...rest]
    .slice(0, DAILY_SIZE)
    .map((id) => ({ id, r: random() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.id);
}
