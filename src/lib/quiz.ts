import { ROUNDS, roundSize, type RoundId } from "./rounds";
import type { AnswerResult, PublicQuestion, Question } from "./types";

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function toPublic(q: Question): PublicQuestion {
  const options = shuffle([q.answer, ...q.wrong]);
  const out: PublicQuestion = { id: q.id, level: q.level, question: q.question, art: q.art, options };
  if (q.odia) {
    const english = [q.answer, ...q.wrong];
    const odia = [q.odia.answer, ...q.odia.wrong];
    // Built in shuffled order, so the wording gives nothing away.
    out.odia = { question: q.odia.question, options: Object.fromEntries(options.map((o) => [o, odia[english.indexOf(o)] ?? o])) };
  }
  return out;
}

export const odiaResult = (o: Question["odia"]) =>
  o ? { odia: { answer: o.answer, explanation: o.explanation, funFact: o.funFact } } : {};

/** "mistakes" takes the player's missed ids; every other round filters by level or topic. */
export function buildRound(all: Question[], id: RoundId, missed: number[] = []): PublicQuestion[] {
  if (id === "mistakes") return shuffle(all.filter((q) => missed.includes(q.id))).map(toPublic);
  const round: { level?: string; art?: string[]; mixed?: boolean } = ROUNDS[id];
  const pool = all.filter((q) => round.mixed || (round.level ? q.level === round.level : round.art?.includes(q.art)));
  return shuffle(pool).slice(0, roundSize(id)).map(toPublic);
}

/** Returns null for an unknown question or a choice that was never offered. */
export function checkAnswer(all: Question[], questionId: number, choice: string): AnswerResult | null {
  const q = all.find((x) => x.id === questionId);
  if (!q || ![q.answer, ...q.wrong].includes(choice)) return null;
  return {
    correct: choice === q.answer,
    answer: q.answer,
    explanation: q.explanation,
    funFact: q.funFact,
    source: q.source,
    ...odiaResult(q.odia),
  };
}
