import { z } from "zod";
import { DISTRICTS } from "./districts";

export const ProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "At least 2 letters")
    .max(40, "At most 40 letters")
    .regex(/^[\p{L}\p{M}\p{N} .'-]+$/u, "Letters, numbers, spaces and . ' - only"),
  age: z.number({ error: "Enter your age" }).int("Enter your age").min(10, "Age must be 10 to 100").max(100, "Age must be 10 to 100"),
  gender: z.enum(["male", "female"], { error: "Choose male or female" }),
  district: z.enum(DISTRICTS, { error: "Choose your district" }),
});
export type ProfileInput = z.infer<typeof ProfileSchema>;

export type TopicId = "history" | "geography" | "culture" | "current-affairs";

export type TopicStat = { id: TopicId; label: string; accuracy: number; total: number };

export type DistrictRankInfo = { rank: number; district: string; points: number; battle: boolean };

export type ProfileStats = {
  streak: number;
  bestStreak: number;
  accuracy: number;
  correct: number;
  rounds: number;
  bestScore: number | null;
  mistakes: number;
  bestRun: number;
  ledBattle: boolean;
  topics: TopicStat[];
  districtRank: DistrictRankInfo | null;
  playedToday: boolean;
};

export const TOPICS: { id: TopicId; label: string }[] = [
  { id: "history", label: "History" },
  { id: "geography", label: "Geography" },
  { id: "culture", label: "Culture" },
  { id: "current-affairs", label: "In the news" },
];
