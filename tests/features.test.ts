import { describe, expect, it, vi } from "vitest";
import { bestStreak, weekStart } from "@/lib/badges";
import { DAILY_SIZE, pickDailyIds } from "@/lib/daily-pick";
import { ProfileSchema } from "@/lib/profile";
import { safeNext } from "@/lib/safe-next";

vi.mock("server-only", () => ({}));

describe("daily set", () => {
  const pool = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, used_on: i < 20 ? "2026-12-01" : null }));
  it("includes new and never-used questions, mixed, without repeats", () => {
    const ids = pickDailyIds(pool, [1, 2]);
    expect(ids).toHaveLength(DAILY_SIZE);
    expect(new Set(ids).size).toBe(DAILY_SIZE);
    expect(ids).toEqual(expect.arrayContaining([1, 2]));
    // The other places go to questions that have never been used (21 to 60).
    expect(ids.every((id) => id <= 2 || id > 20)).toBe(true);
  });
});

describe("safety helpers", () => {
  it("allows only same-site redirect paths", () => {
    expect(safeNext("/daily?challenge=abc")).toBe("/daily?challenge=abc");
    for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)", null])
      expect(safeNext(bad)).toBe("/");
  });

  it("validates the profile", () => {
    const good = { name: "ସୁବ୍ରତ", age: 22, gender: "male", district: "Puri" };
    expect(ProfileSchema.safeParse(good).success).toBe(true);
    for (const bad of [{ name: "<b>x</b>" }, { district: "Delhi" }, { age: 5 }, { gender: "x" }])
      expect(ProfileSchema.safeParse({ ...good, ...bad }).success).toBe(false);
  });

  it("finds the longest streak and the week's Monday", () => {
    expect(bestStreak(["2026-12-01", "2026-12-03", "2026-12-02", "2026-12-10"])).toBe(3);
    expect(weekStart(Date.parse("2026-12-24T12:00:00Z"))).toBe("2026-12-21");
  });
});
