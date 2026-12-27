export type Level = "Easy" | "Medium" | "Hard";
export type Art = "temple" | "water" | "hills" | "dam" | "history" | "news" | "culture";

/** Odia text for a question. `wrong` is in the same order as the English one. */
export type Odia = { question: string; answer: string; wrong: string[]; explanation: string; funFact: string };

/** Full record. Server only. */
export type Question = {
  id: number;
  level: Level;
  question: string;
  answer: string;
  wrong: string[];
  explanation: string;
  funFact: string;
  art: Art;
  source: string;
  odia?: Odia | null;
};

/** What the browser gets before answering: no answer, no explanation. */
export type PublicQuestion = {
  id: number;
  level: Level;
  question: string;
  options: string[];
  art: Art;
  /** Odia wording, keyed by the English option so answers are still checked in English. */
  odia?: { question: string; options: Record<string, string> };
};

export type AnswerResult = {
  correct: boolean;
  /** Ranked quiz only: the time ran out before an answer arrived. */
  timedOut?: boolean;
  answer: string;
  explanation: string;
  funFact: string;
  source: string;
  odia?: { answer: string; explanation: string; funFact: string };
};
