import { DISTRICTS } from "./districts";
import type { Question } from "./types";

export type District = (typeof DISTRICTS)[number];

/** Towns and other spellings people search for. Only places that are certainly inside the district. */
const ALIASES: Partial<Record<District, string[]>> = {
  Balangir: ["Bolangir"],
  Balasore: ["Baleswar"],
  Ganjam: ["Berhampur", "Brahmapur"],
  Jagatsinghpur: ["Paradip"],
  Keonjhar: ["Kendujhar"],
  Khordha: ["Bhubaneswar", "Khurda"],
  Koraput: ["Jeypore"],
  Mayurbhanj: ["Baripada"],
  Subarnapur: ["Sonepur"],
  Sundargarh: ["Rourkela"],
};

/** The main city, where people search for it more than for the district. */
const CITY: Partial<Record<District, string>> = {
  Ganjam: "Berhampur",
  Khordha: "Bhubaneswar",
  Mayurbhanj: "Baripada",
  Sundargarh: "Rourkela",
};

export const districtSlug = (district: District) => district.toLowerCase();
export const districtFromSlug = (slug: string) => DISTRICTS.find((d) => districtSlug(d) === slug);

export const districtTitle = (d: District) =>
  d === "Khordha" ? "Bhubaneswar Quiz (Khordha district)" : CITY[d] ? `${d} and ${CITY[d]} Quiz` : `${d} District Quiz`;

/** A district page is only listed for search when it has questions of its own to show. */
export const MIN_DISTRICT_QUESTIONS = 2;

/** Questions that mention the district or one of its towns. */
export function questionsAbout(all: Question[], district: District) {
  const words = new RegExp(`\\b(${[district, ...(ALIASES[district] ?? [])].join("|")})\\b`);
  return all.filter((q) => words.test(`${q.question} ${q.answer} ${q.explanation}`)).sort((a, b) => a.id - b.id);
}
