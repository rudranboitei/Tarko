import { describe, expect, it, vi } from "vitest";
import { POST as startChallenge } from "@/app/api/challenges/route";
import { GET as duel } from "@/app/api/cards/duel/route";
import { GET as scorePicture } from "@/app/api/cards/score/[id]/route";
import { leader, outcomeText, timeLabel, type Challenge } from "@/lib/challenge";
import { QUESTIONS } from "@/data/questions";
import { challengeCard, duelCard, png, scoreCard } from "@/lib/server/cards";
import { practicePool } from "@/lib/server/questions";
import { istDay } from "@/lib/streak";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const rows = QUESTIONS.slice(0, 4).map((q, i) => ({
  ...q,
  fun_fact: q.funFact,
  origin: i % 2 ? "seed" : "ai",
  status: "approved",
  used_on: i < 2 ? istDay() : null,
}));
vi.mock("@/lib/env", () => ({ configured: () => true }));
vi.mock("@/lib/supabase/admin", () => {
  const query = { select: () => query, eq: () => query, order: () => query, range: async () => ({ data: rows, error: null }) };
  return { db: () => ({ from: () => query }), must: <T>(r: { data: T }) => r.data };
});
vi.mock("@/lib/server/viewer", () => ({ getViewer: async () => null }));

const sides = (a: number, b: number): Challenge["sides"] => [
  { district: "Puri", players: 5, average: a },
  { district: "Cuttack", players: 5, average: b },
];

describe("challenge wording", () => {
  it("shows who is ahead, and only the official winner once final", () => {
    expect(leader({ final: false, winner: null, sides: sides(14, 12) })).toBe("Puri");
    expect(leader({ final: false, winner: null, sides: sides(12, 12) })).toBeNull();
    expect(leader({ final: true, winner: null, sides: sides(14, 12) })).toBeNull();
  });

  it("labels the time left and the result", () => {
    const c = { final: false, endsOn: "2026-12-29" };
    expect(timeLabel(c, "2026-12-25")).toBe("5 days left");
    expect(timeLabel(c, "2026-12-29")).toBe("Last day");
    expect(timeLabel(c, "2026-12-30")).toBe("Counting results");
    expect(timeLabel({ ...c, final: true }, "2026-12-30")).toBe("Ended");
    expect(outcomeText({ outcome: "won", winner: "Puri" })).toBe("Puri wins");
    expect(outcomeText({ outcome: "short", winner: null })).toContain("5 players");
  });
});

describe("answers stay on the server", () => {
  it("keeps every question in today's ranked set out of practice", async () => {
    expect((await practicePool()).map((q) => q.id)).toEqual([QUESTIONS[2].id, QUESTIONS[3].id]);
  });
});

describe("routes", () => {
  it("need a signed-in player to start a challenge", async () => {
    const post = (headers = {}) =>
      startChallenge(new Request("http://t/api/challenges", { method: "POST", headers, body: "{}" }));
    expect((await post()).status).toBe(401);
    expect((await post({ origin: "https://evil.test" })).status).toBe(403);
  });

  it("give no picture for an id that is not a result", async () => {
    const bad = { params: Promise.resolve({ id: "nope" }) };
    expect((await scorePicture(new Request("http://t/api/cards/score/nope"), bad)).status).toBe(404);
    expect((await duel(new Request("http://t/api/cards/duel?a=1&b=2"))).status).toBe(404);
  });
});

describe("share cards", () => {
  const result = {
    id: "a", userId: "u", name: "ସୁବ୍ରତ ବେହେରା <&>", district: "Puri", day: "2026-12-25",
    score: 18, total: 25, seconds: 90, streak: 3, rank: 1,
  };
  const challenge: Challenge = {
    id: "c", challenger: "Puri", opponent: "Cuttack", days: 5, startsOn: "2026-12-20", endsOn: "2026-12-24",
    final: true, sides: sides(14, 12), outcome: "won", winner: "Puri",
    top: { userId: "u", name: result.name, district: "Puri", score: 24, streak: 4 }, creator: null,
  };

  it("draw PNGs, including Odia names", async () => {
    for (const card of [await scoreCard(result), await challengeCard(challenge), await duelCard(result, { ...result, id: "b", name: "Asha" })]) {
      const bytes = new Uint8Array(await (await png(card)).arrayBuffer());
      expect([...bytes.slice(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
      expect(bytes.length).toBeGreaterThan(5000);
    }
  });
});
