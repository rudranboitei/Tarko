import "server-only";
import { pickDailyIds } from "@/lib/daily-pick";
import { odiaResult, toPublic } from "@/lib/quiz";
import { db, must } from "@/lib/supabase/admin";
import type { AnswerResult, PublicQuestion } from "@/lib/types";
import { allRows } from "./all-rows";
import { forget } from "./memo";
import { fromRow, type QuestionRow } from "./questions";

export type Attempt = {
  id: string;
  user_id: string;
  day: string;
  question_ids: number[];
  started_at: string;
  finished_at: string | null;
  score: number | null;
  seconds: number | null;
};

export type DailyState = {
  attemptId: string;
  total: number;
  index: number;
  score: number;
  finished: boolean;
  question: PublicQuestion | null;
  /** Time left for `question`, and the full limit. Missing until supabase/timer.sql has been run. */
  secondsLeft?: number;
  limit?: number;
};

/** True when the database does not have the timer functions yet, so the quiz keeps working untimed. */
function noTimer(error: { code?: string } | null) {
  if (error?.code !== "PGRST202") return false;
  console.warn("Quiz timer is off. Run supabase/timer.sql in the Supabase SQL Editor.");
  return true;
}

export async function publishSet(day: string, ids: number[], origin: "ai" | "pool") {
  must(await db().from("daily_sets").upsert({ day, question_ids: ids, origin }, { onConflict: "day", ignoreDuplicates: true }));
  must(await db().from("questions").update({ used_on: day }).in("id", ids));
  forget(); // the practice pool must drop these questions now
}

/** Today's set. Built from the approved pool if the nightly job has not published one. */
export async function ensureDailySet(day: string): Promise<number[]> {
  const find = async () =>
    must(await db().from("daily_sets").select("question_ids").eq("day", day).maybeSingle())?.question_ids as
      | number[]
      | undefined;
  const existing = await find();
  if (existing) return existing;
  const pool = await allRows<{ id: number; used_on: string | null }>((from, to) =>
    db().from("questions").select("id, used_on").eq("status", "approved").order("id").range(from, to),
  );
  if (!pool.length) throw new Error("No approved questions. Run supabase/setup.sql.");
  await publishSet(day, pickDailyIds(pool), "pool");
  return (await find())!;
}

type Raw = Omit<DailyState, "question"> & { next: QuestionRow | null };
const toState = ({ next, ...s }: Raw): DailyState => ({ ...s, question: next ? toPublic(fromRow(next)) : null });

export async function dailyState(attemptId: string): Promise<DailyState> {
  const timed = await db().rpc("timed_state", { p_attempt: attemptId });
  const out = noTimer(timed.error) ? await db().rpc("play_state", { p_attempt: attemptId }) : timed;
  return toState(must(out) as Raw);
}

/** The next question of an unfinished attempt. Its clock starts now. */
export async function nextQuestion(userId: string, attemptId: string): Promise<DailyState | { error: string }> {
  const out = must(await db().rpc("timed_next", { p_attempt: attemptId, p_user: userId })) as Raw & { error?: string };
  return out.error ? { error: out.error } : toState(out);
}

/** One ranked attempt per account per day; returns the existing one so play can resume. */
export async function startAttempt(userId: string, day: string): Promise<DailyState> {
  const find = async () =>
    must(await db().from("attempts").select("id").eq("user_id", userId).eq("day", day).maybeSingle());
  let row = await find();
  if (!row) {
    const ids = await ensureDailySet(day);
    must(
      await db()
        .from("attempts")
        .upsert({ user_id: userId, day, question_ids: ids }, { onConflict: "user_id,day", ignoreDuplicates: true }),
    );
    row = await find();
  }
  return dailyState(row!.id);
}

export async function answerAttempt(
  userId: string,
  attemptId: string,
  questionId: number,
  choice: string,
): Promise<{ result: AnswerResult; state: DailyState } | { error: string }> {
  const args = { p_attempt: attemptId, p_user: userId, p_question: questionId, p_choice: choice };
  let { data, error } = await db().rpc("timed_answer", args);
  if (noTimer(error)) ({ data, error } = await db().rpc("play_answer", args));
  if (error) {
    const known = ["ATTEMPT_NOT_FOUND", "ATTEMPT_FINISHED", "NOT_CURRENT_QUESTION", "BAD_CHOICE"];
    const code = known.find((k) => error.message.includes(k));
    if (code) return { error: code };
    throw new Error(`Database: ${error.message}`);
  }
  const out = data as { error?: string; correct: boolean; timedOut?: boolean; row: QuestionRow; state: Raw };
  if (out.error) return { error: out.error };
  const { answer, explanation, fun_fact, source, odia } = out.row;
  return {
    result: { correct: out.correct, timedOut: out.timedOut, answer, explanation, funFact: fun_fact, source, ...odiaResult(odia) },
    state: toState(out.state),
  };
}
