/** Shared challenge shapes and wording. Winners are decided in SQL (supabase/tarko.sql). */
export const MIN_PLAYERS = 5;

export type Side = { district: string; players: number; average: number };
export type Challenge = {
  id: string;
  challenger: string;
  opponent: string;
  days: 5 | 7;
  startsOn: string;
  endsOn: string;
  final: boolean;
  sides: [Side, Side];
  outcome: "won" | "draw" | "short" | null;
  winner: string | null;
  top: { userId: string; name: string; district: string; score: number; streak: number } | null;
  creator: { name: string; district: string; score: number | null; streak: number } | null;
};

/** The district shown as ahead: the official winner once final, otherwise the higher average. */
export function leader(c: Pick<Challenge, "final" | "winner" | "sides">): string | null {
  if (c.final) return c.winner;
  const [a, b] = c.sides;
  if (a.average === b.average) return null;
  return a.average > b.average ? a.district : b.district;
}

/** `today` is YYYY-MM-DD in India. "counting" covers the half hour after the last day. */
export function timeLabel(c: Pick<Challenge, "final" | "endsOn">, today: string): string {
  if (c.final) return "Ended";
  const left = Math.round((Date.parse(c.endsOn) - Date.parse(today)) / 864e5) + 1;
  if (left <= 0) return "Counting results";
  return left === 1 ? "Last day" : `${left} days left`;
}

export function outcomeText(c: Pick<Challenge, "outcome" | "winner">): string {
  if (c.outcome === "won") return `${c.winner} wins`;
  if (c.outcome === "draw") return "It’s a draw";
  return `No winner: each district needs ${MIN_PLAYERS} players`;
}

export const needs = (players: number) =>
  players >= MIN_PLAYERS ? `${players} players` : `${players} of ${MIN_PLAYERS} players needed`;

export const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
