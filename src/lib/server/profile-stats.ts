import "server-only";
import { bestStreak } from "@/lib/badges";
import { TOPICS, type ProfileStats, type TopicId, type TopicStat } from "@/lib/profile";
import { istDay, streak } from "@/lib/streak";
import { db, must } from "@/lib/supabase/admin";
import { allRows } from "./all-rows";
import { cachedBattle } from "./board";
import { challengeBoard } from "./challenges";

const ART_TOPIC: Record<string, TopicId> = {
  history: "history",
  water: "geography",
  hills: "geography",
  dam: "geography",
  temple: "culture",
  culture: "culture",
  news: "current-affairs",
};

type AttemptRow = { id: string; day: string; score: number | null };
type AnswerRow = { attempt_id: string; question_id: number; correct: boolean; created_at: string };

async function questionArts(ids: number[]) {
  const arts = new Map<number, string>();
  const unique = [...new Set(ids)];
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100);
    const rows = must(
      await db().from("questions").select("id, art").in("id", chunk),
    ) as { id: number; art: string }[] | null;
    for (const row of rows ?? []) arts.set(Number(row.id), row.art);
  }
  return arts;
}

/** Everything the profile screen shows about a signed-in player, from real rounds. */
export async function profileStats(userId: string, district?: string | null): Promise<ProfileStats> {
  const attempts = await allRows<AttemptRow>((from, to) =>
    db()
      .from("attempts")
      .select("id, day, score")
      .eq("user_id", userId)
      .not("finished_at", "is", null)
      .order("day")
      .range(from, to),
  );

  const answers: AnswerRow[] = [];
  for (let i = 0; i < attempts.length; i += 100) {
    const chunk = attempts.slice(i, i + 100).map((a) => a.id);
    const rows = await allRows<AnswerRow>((from, to) =>
      db()
        .from("answers")
        .select("attempt_id, question_id, correct, created_at")
        .in("attempt_id", chunk)
        .order("attempt_id")
        .order("question_id")
        .range(from, to),
    );
    answers.push(...rows);
  }

  const totalAnswers = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  const accuracy = totalAnswers ? Math.round((correct / totalAnswers) * 100) : 0;
  const days = attempts.map((a) => a.day);
  const rounds = attempts.length;
  const bestScore = rounds ? Math.max(...attempts.map((a) => Number(a.score ?? 0))) : null;

  const wrong = new Set<number>();
  for (const answer of answers) if (!answer.correct) wrong.add(answer.question_id);

  let bestRun = 0;
  let run = 0;
  const ordered = [...answers].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || Number(a.question_id) - Number(b.question_id),
  );
  for (const answer of ordered) {
    run = answer.correct ? run + 1 : 0;
    bestRun = Math.max(bestRun, run);
  }

  const arts = answers.length ? await questionArts(answers.map((a) => a.question_id)) : new Map<number, string>();
  const byTopic = new Map<TopicId, { right: number; total: number }>();
  for (const answer of answers) {
    const art = arts.get(answer.question_id);
    const topic = art ? ART_TOPIC[art] : undefined;
    if (!topic) continue;
    const count = byTopic.get(topic) ?? { right: 0, total: 0 };
    count.total++;
    if (answer.correct) count.right++;
    byTopic.set(topic, count);
  }
  const topics: TopicStat[] = TOPICS.map((topic) => {
    const count = byTopic.get(topic.id) ?? { right: 0, total: 0 };
    return {
      id: topic.id,
      label: topic.label,
      accuracy: count.total ? Math.round((count.right / count.total) * 100) : 0,
      total: count.total,
    };
  });

  const board = await challengeBoard().catch(() => null);
  const allChallenges = [...(board?.running ?? []), ...(board?.ended ?? [])];
  const ledBattle = allChallenges.some((c) => c.top?.userId === userId);

  let home = district;
  if (home === undefined) {
    const row = must(await db().from("profiles").select("district").eq("id", userId).maybeSingle()) as {
      district: string | null;
    } | null;
    home = row?.district ?? null;
  }

  const today = istDay();
  let districtRank: ProfileStats["districtRank"] = null;
  if (home) {
    const battle = board?.running.find((c) => c.challenger === home || c.opponent === home);
    if (battle) {
      const own = battle.sides.find((side) => side.district === home);
      const other = battle.sides.find((side) => side.district !== home);
      if (own && other) {
        const points = attempts
          .filter((a) => a.day >= battle.startsOn && a.day <= battle.endsOn)
          .reduce((sum, a) => sum + Number(a.score ?? 0), 0);
        districtRank = {
          rank: own.average >= other.average ? 1 : 2,
          district: home,
          points,
          battle: true,
        };
      }
    }
    if (!districtRank) {
      try {
        const allTime = await cachedBattle("2000-01-01", today);
        const index = allTime.findIndex((row) => row.district === home);
        if (index >= 0) {
          const points = attempts.reduce((sum, a) => sum + Number(a.score ?? 0), 0);
          districtRank = { rank: index + 1, district: home, points, battle: false };
        }
      } catch {
        // A district rank is a bonus; the rest of the profile still works.
      }
    }
  }

  return {
    streak: streak(days),
    bestStreak: bestStreak(days),
    accuracy,
    correct,
    rounds,
    bestScore,
    mistakes: wrong.size,
    bestRun,
    ledBattle,
    topics,
    districtRank,
    playedToday: days.includes(today),
  };
}
