import { describe, expect, it } from "vitest";
import { istDay, streak } from "@/lib/streak";

const now = Date.parse("2026-12-24T12:00:00Z");

describe("streak", () => {
  it("uses the India date", () => {
    expect(istDay(0, Date.parse("2026-12-24T18:29:00Z"))).toBe("2026-12-24");
    expect(istDay(0, Date.parse("2026-12-24T18:31:00Z"))).toBe("2026-12-25");
  });

  it("counts consecutive days, allowing today to be unplayed", () => {
    expect(streak([], now)).toBe(0);
    expect(streak(["2026-12-22", "2026-12-23"], now)).toBe(2);
    expect(streak(["2026-12-22", "2026-12-23", "2026-12-24"], now)).toBe(3);
    expect(streak(["2026-12-21", "2026-12-22"], now)).toBe(0);
  });
});
