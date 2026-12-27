import "server-only";
import { QUESTIONS } from "@/data/questions";
import { configured } from "@/lib/env";
import { istDay } from "@/lib/streak";
import { db } from "@/lib/supabase/admin";
import { allRows } from "./all-rows";
import { memo } from "./memo";
import type { Question } from "@/lib/types";

export type QuestionRow = {
  id: number;
  level: Question["level"];
  art: Question["art"];
  question: string;
  answer: string;
  wrong: string[];
  explanation: string;
  fun_fact: string;
  source: string;
  origin: "seed" | "ai" | "admin";
  status: "approved" | "hidden";
  used_on: string | null;
  odia?: Question["odia"];
};

export const fromRow = (r: QuestionRow): Question => ({
  id: r.id,
  level: r.level,
  art: r.art,
  question: r.question,
  answer: r.answer,
  wrong: r.wrong,
  explanation: r.explanation,
  funFact: r.fun_fact,
  source: r.source,
  odia: r.odia,
});

const approved = () =>
  allRows<QuestionRow>((from, to) =>
    db()
      .from("questions")
      // "*" works both before and after supabase/odia.sql has been run.
      .select("*")
      .eq("status", "approved")
      .order("id")
      .range(from, to),
  );

/**
 * Practice questions, held in server memory for a minute. Every question in today's ranked set is left out,
 * because practice reveals answers.
 */
export async function practicePool(): Promise<Question[]> {
  if (!configured()) return QUESTIONS;
  const rows = await memo("questions", 60_000, approved).catch((error: Error) => {
    console.error("Using built-in questions. Run supabase/setup.sql.", error.message);
    return [];
  });
  if (!rows.length) return QUESTIONS;
  const today = istDay();
  return rows.filter((r) => r.used_on !== today).map(fromRow);
}
