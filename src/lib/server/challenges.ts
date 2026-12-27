import "server-only";
import { isUuid, type Challenge } from "@/lib/challenge";
import { configured } from "@/lib/env";
import { db, must } from "@/lib/supabase/admin";
import { memo } from "./memo";

export type ChallengeBoard = { running: Challenge[]; ended: Challenge[] };

const call = async <T>(id: string | null) => must(await db().rpc("challenge_board", { p_id: id })) as T;

/** One database round trip, shared for 45 seconds. Null means it could not be loaded, not that it is empty. */
export async function challengeBoard(): Promise<ChallengeBoard | null> {
  if (!configured()) return { running: [], ended: [] };
  return memo("challenges", 45_000, () => call<ChallengeBoard>(null)).catch((error: Error) => {
    console.error("Challenges did not load. Has supabase/tarko.sql been run?", error.message);
    return null;
  });
}

export async function challengeById(id: string): Promise<Challenge | null> {
  if (!isUuid(id) || !configured()) return null;
  return memo(`challenge:${id}`, 45_000, () => call<Challenge | null>(id));
}
