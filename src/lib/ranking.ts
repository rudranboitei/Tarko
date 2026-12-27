export type Period = "today" | "week" | "all";

export const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
];

export type RankRow = {
  rank: number;
  userId: string;
  name: string;
  district: string;
  photo: string | null;
  score: number;
  seconds: number;
  accuracy: number;
};

export type DistrictRow = {
  rank: number;
  district: string;
  players: number;
  average: number;
  score: number;
};

export type RankingBoards = {
  players: Record<Period, RankRow[]>;
  districts: Record<Period, DistrictRow[]>;
};
