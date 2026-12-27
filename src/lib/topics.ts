import type { Art } from "./types";

/**
 * The practice topics that have their own search page at /odisha-gk/<id>. Ids match the practice rounds.
 * Current affairs already has its own page at /current-affairs.
 */
export const TOPICS = {
  history: {
    art: ["history"] as Art[],
    name: "History",
    odia: "ଇତିହାସ",
    title: "Odisha History GK Questions and Answers",
    description: "Odisha history quiz questions with answers and explanations: Kalinga, Kharavela, temple builders and the freedom struggle. Practise free.",
  },
  geography: {
    art: ["water", "hills", "dam"] as Art[],
    name: "Geography",
    odia: "ଭୂଗୋଳ",
    title: "Odisha Geography GK Questions and Answers",
    description: "Odisha geography quiz questions with answers: rivers, hills, dams, lakes and districts. Practise free in English or Odia.",
  },
  culture: {
    art: ["temple", "culture"] as Art[],
    name: "Temples and culture",
    odia: "ମନ୍ଦିର ଓ ସଂସ୍କୃତି",
    title: "Odisha Temples and Culture Quiz Questions",
    description: "Quiz questions on Odisha's temples, festivals, Odissi dance, crafts and food, with answers and explanations.",
  },
} as const;

export type TopicId = keyof typeof TOPICS;
export const isTopic = (id: string): id is TopicId => Object.hasOwn(TOPICS, id);
