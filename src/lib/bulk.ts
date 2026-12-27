/**
 * Plain-text question format that is easy to paste from a phone.
 *
 * Q: question      A: right answer     W: wrong (three lines)
 * E: explanation   F: fun fact         S: https source link
 * L: Easy|Medium|Hard                  T: history|geography|culture|news
 * Optional Odia:   OQ: OA: OW: (three) OE: OF:
 */
import type { Art, Level, Odia } from "./types";

export const BULK_LIMIT = 200;

export type BulkQuestion = {
  question: string;
  answer: string;
  wrong: string[];
  explanation: string;
  funFact: string;
  source: string;
  level: Level;
  art: Art;
  odia?: Odia;
};

const TOPICS: Record<string, Art> = {
  history: "history", geography: "water", water: "water", hills: "hills", dam: "dam",
  culture: "culture", temple: "temple", news: "news", "current-affairs": "news", "current affairs": "news",
};
const LEVELS: Record<string, Level> = { easy: "Easy", medium: "Medium", hard: "Hard" };
const LIMITS = { question: 300, answer: 120, explanation: 700, funFact: 300 };

export const normalise = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

type Draft = Record<string, string[]>;

export function parseBulk(text: string, fallback: { level: Level; art: Art }) {
  const drafts: Draft[] = [];
  let current: Draft | null = null;
  let key = "";
  for (const raw of text.split(/\r?\n/)) {
    // Chat apps add bold marks, bullets, numbering and code fences.
    const line = raw.replace(/\*\*/g, "").replace(/^\s*(?:[-•]\s+|\d+[.)]\s+)?/, "").trim();
    if (!line || line.startsWith("```") || /^-{3,}$/.test(line)) continue;
    const field = /^(OQ|OA|OW|OE|OF|Q|A|W|E|F|S|L|T)\s*\d?\s*[:：]\s*(.*)$/i.exec(line);
    if (!field) {
      if (current && key) current[key][current[key].length - 1] += ` ${line}`;
      continue;
    }
    key = field[1].toUpperCase();
    if (key === "Q") drafts.push((current = {}));
    if (current) (current[key] ??= []).push(field[2].trim());
  }

  const good: BulkQuestion[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  drafts.forEach((d, i) => {
    const one = (k: string) => d[k]?.[0]?.trim() ?? "";
    const fail = (why: string) => errors.push(`Question ${i + 1}${one("Q") ? ` (“${one("Q").slice(0, 40)}”)` : ""}: ${why}`);
    const q = {
      question: one("Q"),
      answer: one("A"),
      wrong: (d.W ?? []).map((w) => w.trim()).filter(Boolean),
      explanation: one("E"),
      funFact: one("F"),
      source: one("S").replace(/^\[.*?\]\((.*)\)$/, "$1").replace(/^<|>$/g, ""),
      level: one("L") ? LEVELS[one("L").toLowerCase()] : fallback.level,
      art: one("T") ? TOPICS[one("T").toLowerCase()] : fallback.art,
    };
    if (good.length >= BULK_LIMIT) return fail(`only ${BULK_LIMIT} at a time`);
    for (const k of ["question", "answer", "explanation", "funFact"] as const) {
      const label = { question: "Q", answer: "A", explanation: "E", funFact: "F" }[k];
      if (!q[k]) return fail(`missing ${label}: line`);
      if (q[k].length > LIMITS[k]) return fail(`${label} is too long`);
    }
    if (q.wrong.length !== 3) return fail(`needs exactly 3 W: lines, found ${q.wrong.length}`);
    if (q.wrong.some((w) => w.length > 120)) return fail("a wrong option is too long");
    if (new Set([q.answer, ...q.wrong].map(normalise)).size !== 4) return fail("the four options must differ");
    if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(q.source)) return fail("S: must be an https link");
    if (!q.level) return fail("L: must be Easy, Medium or Hard");
    if (!q.art) return fail("T: must be history, geography, culture or news");
    if (seen.has(normalise(q.question))) return fail("repeated in this paste");

    let odia: Odia | undefined;
    if (Object.keys(d).some((k) => k.startsWith("O"))) {
      const wrong = (d.OW ?? []).map((w) => w.trim()).filter(Boolean);
      if (!one("OQ") || !one("OA") || wrong.length !== 3 || !one("OE") || !one("OF"))
        return fail("Odia needs OQ, OA, three OW, OE and OF");
      odia = { question: one("OQ"), answer: one("OA"), wrong, explanation: one("OE"), funFact: one("OF") };
    }
    seen.add(normalise(q.question));
    good.push({ ...q, level: q.level, art: q.art, odia });
  });
  if (text.trim() && !drafts.length) errors.push("No line starting with “Q:” was found.");
  return { good, errors };
}
