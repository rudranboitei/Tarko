import "server-only";
import { photoUrl } from "@/lib/env";
import { db, must } from "@/lib/supabase/admin";
import { memo } from "./memo";

export type Row = {
  rank: number;
  userId: string;
  name: string;
  district: string;
  photo: string | null;
  score: number;
  seconds: number;
};

export async function leaderboard(from: string, to: string, district: string | null, me: string | null, limit = 50) {
  const data = must(
    await db().rpc("leaderboard", { p_from: from, p_to: to, p_district: district, p_me: me, p_limit: limit }),
  ) as { rank: number; user_id: string; name: string | null; district: string | null; photo_path: string | null; score: number; seconds: number }[];
  return data.map(
    (r): Row => ({
      rank: r.rank,
      userId: r.user_id,
      name: r.name ?? "Player",
      district: r.district ?? "",
      photo: photoUrl(r.photo_path),
      score: r.score,
      seconds: r.seconds,
    }),
  );
}

/** Ranking page board: the top list is shared by everyone for 45 seconds. */
export async function cachedBoard(from: string, to: string, district: string | null, me: string | null) {
  const key = `board:${from}:${to}:${district}`;
  const top = await memo(key, 45_000, () => leaderboard(from, to, district, null));
  if (!me || top.some((r) => r.userId === me)) return top;
  // Outside the cached list: fetch this player's own row, also held for 45 seconds.
  const own = await memo(`${key}:${me}`, 45_000, async () =>
    (await leaderboard(from, to, district, me, 0)).find((r) => r.userId === me),
  );
  return own ? [...top, own].sort((a, b) => a.rank - b.rank) : top;
}

export const cachedBattle = (from: string, to: string) =>
  memo(`battle:${from}:${to}`, 45_000, () => districtBattle(from, to));

export async function districtBattle(from: string, to: string) {
  return must(await db().rpc("district_battle", { p_from: from, p_to: to })) as {
    district: string;
    players: number;
    average: number;
  }[];
}
