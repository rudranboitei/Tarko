import "server-only";
import { weekStart } from "@/lib/badges";
import { configured } from "@/lib/env";
import type { DistrictRow, Period, RankingBoards, RankRow } from "@/lib/ranking";
import { istDay } from "@/lib/streak";
import { db } from "@/lib/supabase/admin";
import { allRows } from "./all-rows";
import { cachedBattle, cachedBoard } from "./board";

const PERIODS: Period[] = ["today", "week", "all"];

const emptyBoards = (): RankingBoards => ({
  players: { today: [], week: [], all: [] },
  districts: { today: [], week: [], all: [] },
});

/** Answers right out of all answers given in the range, for the players on a board. */
async function accuracyFor(from: string, to: string, userIds: string[]) {
  const result = new Map<string, number>();
  if (!userIds.length) return result;

  const attempts = await allRows<{ id: string; user_id: string }>((a, b) =>
    db()
      .from("attempts")
      .select("id, user_id")
      .gte("day", from)
      .lte("day", to)
      .not("finished_at", "is", null)
      .in("user_id", userIds)
      .order("id")
      .range(a, b),
  );
  if (!attempts.length) return result;

  const owner = new Map(attempts.map((a) => [a.id, a.user_id]));
  const answerCount = new Map<string, { right: number; total: number }>();

  for (let i = 0; i < attempts.length; i += 100) {
    const chunk = attempts.slice(i, i + 100).map((a) => a.id);
    const answers = await allRows<{ attempt_id: string; correct: boolean }>((a, b) =>
      db()
        .from("answers")
        .select("attempt_id, correct")
        .in("attempt_id", chunk)
        .order("attempt_id")
        .order("question_id")
        .range(a, b),
    );
    for (const answer of answers) {
      const userId = owner.get(answer.attempt_id);
      if (!userId) continue;
      const count = answerCount.get(userId) ?? { right: 0, total: 0 };
      count.total++;
      if (answer.correct) count.right++;
      answerCount.set(userId, count);
    }
  }

  for (const userId of userIds) {
    const count = answerCount.get(userId) ?? { right: 0, total: 0 };
    result.set(userId, count.total ? Math.round((count.right / count.total) * 100) : 0);
  }
  return result;
}

/** District ranking: order and averages come from the database, total points from finished attempts. */
async function districtBoard(from: string, to: string): Promise<DistrictRow[]> {
  const [battle, attempts, profiles] = await Promise.all([
    cachedBattle(from, to),
    allRows<{ district: string | null; score: number | null; user_id: string }>((a, b) =>
      db()
        .from("attempts")
        .select("district, score, user_id")
        .gte("day", from)
        .lte("day", to)
        .not("finished_at", "is", null)
        .order("id")
        .range(a, b),
    ),
    allRows<{ id: string; blocked: boolean | null }>((a, b) =>
      db().from("profiles").select("id, blocked").order("id").range(a, b),
    ),
  ]);

  const blocked = new Set(profiles.filter((p) => p.blocked).map((p) => p.id));
  const totals = new Map<string, number>();
  for (const attempt of attempts) {
    if (!attempt.district || blocked.has(attempt.user_id)) continue;
    totals.set(attempt.district, (totals.get(attempt.district) ?? 0) + Number(attempt.score ?? 0));
  }

  return (battle ?? []).map((row, index) => ({
    rank: index + 1,
    district: row.district,
    players: Number(row.players) || 0,
    average: Number(row.average) || 0,
    score: totals.get(row.district) ?? 0,
  }));
}

/** All six boards for the Ranking screen. Any board that fails to load is left empty. */
export async function rankingBoards(me: string | null): Promise<RankingBoards> {
  if (!configured()) return emptyBoards();

  const today = istDay();
  const week = weekStart();
  const ranges: Record<Period, [string, string]> = {
    today: [today, today],
    week: [week, today],
    all: ["2000-01-01", today],
  };
  const boards = emptyBoards();

  await Promise.all(
    PERIODS.map(async (period) => {
      const [from, to] = ranges[period];
      try {
        const rows = await cachedBoard(from, to, null, me);
        let accuracy = new Map<string, number>();
        try {
          accuracy = await accuracyFor(from, to, [...new Set(rows.map((r) => r.userId))]);
        } catch (error) {
          console.error("Ranking accuracy did not load.", error);
        }
        boards.players[period] = rows.map(
          (row): RankRow => ({
            rank: row.rank,
            userId: row.userId,
            name: row.name,
            district: row.district,
            photo: row.photo,
            score: row.score,
            seconds: row.seconds,
            accuracy: accuracy.get(row.userId) ?? 0,
          }),
        );
      } catch (error) {
        console.error("Ranking players did not load.", error);
      }
      try {
        boards.districts[period] = await districtBoard(from, to);
      } catch (error) {
        console.error("Ranking districts did not load.", error);
      }
    }),
  );

  return boards;
}
