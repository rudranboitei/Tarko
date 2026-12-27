import "server-only";
import { bestStreak } from "@/lib/badges";
import { isUuid } from "@/lib/challenge";
import { photoUrl } from "@/lib/env";
import { streak } from "@/lib/streak";
import { db, must } from "@/lib/supabase/admin";
import { challengeBoard } from "./challenges";

/** Only these fields ever leave the server for someone else's profile. */
export async function publicProfile(id: string, viewerId: string) {
  if (!isUuid(id)) return null;
  // "*" so this still works before supabase/players.sql has added "hidden".
  const row = must(await db().from("profiles").select("*").eq("id", id).maybeSingle());
  if (!row || row.blocked || !row.name || !row.district) return null;
  if (row.hidden && id !== viewerId) return { hidden: true as const };

  const [attempts, rank, board] = await Promise.all([
    db().from("attempts").select("day, score").eq("user_id", id).not("finished_at", "is", null).order("day", { ascending: false }).limit(1000),
    db().rpc("player_best_rank", { p_user: id }),
    challengeBoard(),
  ]);
  const played = must(attempts) ?? [];
  const days = played.map((a) => a.day as string);
  const scores = played.map((a) => Number(a.score));
  return {
    hidden: false as const,
    id,
    name: row.name as string,
    district: row.district as string,
    photo: photoUrl(row.photo_path as string | null),
    streak: streak(days),
    bestStreak: bestStreak(days),
    points: scores.reduce((a, b) => a + b, 0),
    bestScore: Math.max(0, ...scores),
    days: days.length,
    bestRank: rank.error ? null : (rank.data as number | null),
    topped: [...(board?.running ?? []), ...(board?.ended ?? [])].filter((c) => c.top?.userId === id).length,
  };
}
