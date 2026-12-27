import "server-only";
import { cache } from "react";
import { isUuid } from "@/lib/challenge";
import { configured } from "@/lib/env";
import { db, must } from "@/lib/supabase/admin";

export type ResultCard = {
  id: string;
  userId: string;
  name: string;
  district: string;
  day: string;
  score: number;
  total: number;
  seconds: number;
  streak: number;
  rank: number;
};

/** A finished daily attempt, for result, duel and card pages. One round trip. */
export const resultCard = cache(async (id: string): Promise<ResultCard | null> => {
  if (!isUuid(id) || !configured()) return null;
  return (must(await db().rpc("result_card", { p_id: id })) as ResultCard | null) ?? null;
});
