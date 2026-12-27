import type { Art, Level } from "./types";

export const ROUND_SIZE = 5;

/** Seconds per question in the ranked daily quiz, for the wording. The real limit is question_limit() in supabase/timer.sql. */
export const RANKED_SECONDS = 15;

type Round = { title: string; level?: Level; art?: Art[]; mixed?: boolean; size?: number };

export const ROUNDS = {
  easy: { title: "Easy", level: "Easy" },
  medium: { title: "Medium", level: "Medium" },
  hard: { title: "Hard", level: "Hard" },
  history: { title: "History", art: ["history"] },
  geography: { title: "Geography", art: ["water", "hills", "dam"] },
  culture: { title: "Temples and culture", art: ["temple", "culture"] },
  "current-affairs": { title: "Current affairs", art: ["news"] },
  mistakes: { title: "Mistakes" },
  /** The free taste of the daily quiz for people who have not signed in. */
  trial: { title: "Free trial", mixed: true, size: 10 },
} satisfies Record<string, Round>;

export type RoundId = keyof typeof ROUNDS;

export const roundSize = (id: RoundId) => (ROUNDS[id] as Round).size ?? ROUND_SIZE;
export const isRoundId = (id: string): id is RoundId => Object.hasOwn(ROUNDS, id);
