import "server-only";
import { weekStart } from "@/lib/badges";
import { configured } from "@/lib/env";
import { istDay } from "@/lib/streak";
import { db } from "@/lib/supabase/admin";
import { allRows } from "./all-rows";
import { cachedBattle } from "./board";
import { memo } from "./memo";

export type DistrictStat = { wins: number; players: number; average: number };

/** Battles won and this week's form for every district. */
export async function districtStats(): Promise<Record<string, DistrictStat>> {
  if (!configured()) return {};
  const stats: Record<string, DistrictStat> = {};
  const of = (d: string) => (stats[d] ??= { wins: 0, players: 0, average: 0 });
  try {
    const [ended, week] = await Promise.all([
      memo("district-wins", 60_000, () =>
        allRows<{ result: { winner?: string | null } | null }>((from, to) =>
          db().from("challenges").select("result").not("finalized_at", "is", null).order("id").range(from, to),
        ),
      ),
      cachedBattle(weekStart(), istDay()),
    ]);
    for (const c of ended) if (c.result?.winner) of(c.result.winner).wins++;
    for (const d of week) Object.assign(of(d.district), { players: d.players, average: Number(d.average) });
  } catch (error) {
    console.error("District stats did not load", (error as Error).message);
  }
  return stats;
}
