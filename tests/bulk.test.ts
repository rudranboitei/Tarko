import { expect, test } from "vitest";
import { parseBulk } from "../src/lib/bulk";

const one = `1. **Q:** Which lake is the largest in Odisha?
A: Chilika
W: Ansupa
W: Kanjia
W: Sara
E: Chilika is a lagoon on the east coast.
F: It hosts migratory birds.
S: https://example.org/chilika`;

test("reads a pasted question and applies the fallbacks", () => {
  const { good, errors } = parseBulk(one, { level: "Easy", art: "history" });
  expect(errors).toEqual([]);
  expect(good[0]).toMatchObject({ answer: "Chilika", level: "Easy", art: "history", wrong: ["Ansupa", "Kanjia", "Sara"] });
});

test("reports repeats and missing options", () => {
  const { good, errors } = parseBulk(`${one}\n\n${one}\n\nQ: Short?\nA: yes`, { level: "Easy", art: "history" });
  expect(good).toHaveLength(1);
  expect(errors).toHaveLength(2);
});
