import { describe, expect, it, vi } from "vitest";
import { QUESTIONS } from "@/data/questions";
import { buildRound, checkAnswer } from "@/lib/quiz";
import { ROUNDS, roundSize, type RoundId } from "@/lib/rounds";
import { POST } from "@/app/api/answer/route";
import { GET } from "@/app/api/rounds/[id]/route";

vi.mock("server-only", () => ({}));

const post = (body: unknown) =>
  POST(new Request("http://test/api/answer", { method: "POST", body: JSON.stringify(body) }));
const get = (id: string, query = "") =>
  GET(new Request(`http://test/api/rounds/${id}${query}`), { params: Promise.resolve({ id }) });

describe("seed questions", () => {
  it("have unique ids and questions, four unique options and an https source", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    expect(new Set(QUESTIONS.map((q) => q.question)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(new Set([q.answer, ...q.wrong]).size).toBe(4);
      expect(q.source).toMatch(/^https:\/\//);
    }
  });
});

describe("rounds", () => {
  it("never send the answer or explanation to the browser", async () => {
    for (const id of Object.keys(ROUNDS)) {
      const { questions } = await (await get(id, "?ids=1,2")).json();
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) expect(Object.keys(q).sort()).toEqual(["art", "id", "level", "options", "question"]);
    }
  });

  it("filter by level and topic and stop at the round size", () => {
    for (const id of Object.keys(ROUNDS) as RoundId[]) {
      expect(buildRound(QUESTIONS, id).length).toBeLessThanOrEqual(roundSize(id));
    }
    expect(buildRound(QUESTIONS, "hard").every((q) => q.level === "Hard")).toBe(true);
    expect(buildRound(QUESTIONS, "history").every((q) => q.art === "history")).toBe(true);
  });

  it("build the mistakes round only from missed ids", () => {
    expect(buildRound(QUESTIONS, "mistakes", [2, 5]).map((q) => q.id).sort()).toEqual([2, 5]);
    expect(buildRound(QUESTIONS, "mistakes")).toEqual([]);
  });

  it("reject unknown rounds and bad ids", async () => {
    expect((await get("nope")).status).toBe(404);
    expect((await get("constructor")).status).toBe(404);
    expect((await get("mistakes", "?ids=abc")).status).toBe(400);
  });
});

describe("answer checking", () => {
  it("marks right and wrong on the server", async () => {
    const right = await (await post({ questionId: 1, choice: "Bhubaneswar" })).json();
    const wrong = await (await post({ questionId: 1, choice: "Puri" })).json();
    expect(right.correct).toBe(true);
    expect(wrong).toMatchObject({ correct: false, answer: "Bhubaneswar" });
  });

  it("rejects choices that were never offered and malformed bodies", async () => {
    expect(checkAnswer(QUESTIONS, 1, "Delhi")).toBeNull();
    expect((await post({ questionId: 999, choice: "Puri" })).status).toBe(404);
    expect((await post({ questionId: "1" })).status).toBe(400);
    expect((await post(null)).status).toBe(400);
  });
});
