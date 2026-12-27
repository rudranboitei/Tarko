import "server-only";
import { db, must } from "@/lib/supabase/admin";
import type { QuestionRow } from "./questions";

export type Reviewed = {
  id: number;
  correct: boolean;
  question: string;
  yours: string;
  answer: string;
  explanation: string;
  odia?: { question: string; yours: string; answer: string; explanation: string };
};

/** The attempt in the order asked. Only ever shown to the player who owns it. */
export async function attemptReview(attemptId: string): Promise<Reviewed[]> {
  const [attempt, answers] = await Promise.all([
    db().from("attempts").select("question_ids, finished_at").eq("id", attemptId).maybeSingle(),
    db().from("answers").select("question_id, correct, choice").eq("attempt_id", attemptId),
  ]);
  if (!must(attempt)?.finished_at) return [];
  const ids = ((must(attempt)!.question_ids ?? []) as number[]).map(Number);
  const given = new Map((must(answers) ?? []).map((a) => [Number(a.question_id), a]));
  const rows = (must(await db().from("questions").select("*").in("id", ids)) ?? []) as QuestionRow[];
  const byId = new Map(rows.map((q) => [Number(q.id), q]));
  return ids.flatMap((id) => {
    const q = byId.get(id);
    const a = given.get(id);
    if (!q || !a) return [];
    const yours = String(a.choice);
    const odia = q.odia
      ? {
          question: q.odia.question,
          yours: yours === q.answer ? q.odia.answer : (q.odia.wrong[q.wrong.indexOf(yours)] ?? yours),
          answer: q.odia.answer,
          explanation: q.odia.explanation,
        }
      : undefined;
    return [{ id, correct: Boolean(a.correct), question: q.question, yours, answer: q.answer, explanation: q.explanation, odia }];
  });
}
