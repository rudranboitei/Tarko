/** Line-drawn faces. Used for players without a photo and by the face maker. */
export const FACE_PARTS = {
  hair: ["cap", "bob", "crown", "bun", "curl", "shut", "tuft", "bald"],
  eyes: ["dots", "happy", "wink", "round"],
  mouth: ["smile", "open", "flat", "smirk"],
  extra: ["none", "glasses", "tika", "moustache"],
} as const;

export type FaceConfig = { [K in keyof typeof FACE_PARTS]: number };
export type FacePart = keyof typeof FACE_PARTS;

export function faceFromSeed(seed: string): FaceConfig {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0;
  const next = (n: number) => {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    return (h >>> 8) % n;
  };
  return {
    hair: next(FACE_PARTS.hair.length),
    eyes: next(FACE_PARTS.eyes.length),
    mouth: next(FACE_PARTS.mouth.length),
    extra: next(3) === 0 ? 1 + next(FACE_PARTS.extra.length - 1) : 0,
  };
}

/** Keeps a saved config usable even if the part lists change. */
export function cleanFace(value: unknown, fallback: FaceConfig): FaceConfig {
  const out = { ...fallback };
  if (value && typeof value === "object")
    for (const key of Object.keys(FACE_PARTS) as FacePart[]) {
      const n = (value as Record<string, unknown>)[key];
      if (typeof n === "number" && Number.isInteger(n) && n >= 0 && n < FACE_PARTS[key].length) out[key] = n;
    }
  return out;
}

const HAIR: Record<(typeof FACE_PARTS.hair)[number], string> = {
  cap: "M10 15C14 5 27 6 30 15M10 15L30 13",
  bob: "M9 18C8 4 32 4 31 18M9 18L8 30M31 18L32 30",
  crown: "M10 14L13 8L17 11L21 6L25 11L29 8L30 15",
  bun: "M9 20C6 3 34 3 31 20M16 7C20 2 25 3 24 8",
  curl: "M10 16C12 5 30 5 30 16M31 12C37 14 36 24 32 26",
  shut: "M9 17C12 6 28 6 31 17",
  tuft: "M11 14C14 9 26 9 29 14M20 10q-1-6 5-7",
  bald: "M15 11q5-3 10 0",
};
const EYES: Record<(typeof FACE_PARTS.eyes)[number], string> = {
  dots: "M16 20v1M24 20v1",
  happy: "M13 21q3-3 6 0M21 21q3-3 6 0",
  wink: "M16 20v1M21 20h6",
  round: "M16 19a1.5 1.5 0 1 0 .1 0M24 19a1.5 1.5 0 1 0 .1 0",
};
const MOUTH: Record<(typeof FACE_PARTS.mouth)[number], string> = {
  smile: "M17 26q3 3 7 0",
  open: "M17 25h6q-3 6-6 0",
  flat: "M17 27h6",
  smirk: "M17 27q4 1 7-3",
};
const EXTRA: Record<(typeof FACE_PARTS.extra)[number], string> = {
  none: "",
  glasses: "M16 17a3.5 3.5 0 1 0 .1 0M24 17a3.5 3.5 0 1 0 .1 0M19.500 20h1",
  tika: "M20 12v4",
  moustache: "M15 25q3-2 5 0q2-2 5 0",
};

export function faceSvg(f: FaceConfig, size = 128): string {
  const d = "M11 19C10 34 30 34 29 19M8 40q12-12 24 0" + HAIR[FACE_PARTS.hair[f.hair]] + EYES[FACE_PARTS.eyes[f.eyes]] + MOUTH[FACE_PARTS.mouth[f.mouth]] + EXTRA[FACE_PARTS.extra[f.extra]];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${size}" height="${size}">` +
    `<rect width="40" height="40" fill="#fff"/>` +
    `<circle cx="20" cy="20" r="19.4" fill="none" stroke="#050505" stroke-width="1.2"/>` +
    `<path d="${d}" fill="none" stroke="#050505" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
}

export const faceUrl = (f: FaceConfig) => `data:image/svg+xml;utf8,${encodeURIComponent(faceSvg(f))}`;
export const seedFaceUrl = (seed: string) => faceUrl(faceFromSeed(seed));
