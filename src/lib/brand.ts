/**
 * The logo used by the app, the app icons and the WhatsApp cards all come from this file.
 * The mark is a hand-drawn "M" with a red peak, for Mate Pachara.
 */
const url = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

/** Kept so older callers can still ask for a mood; the mark looks the same in every mood. */
export type Mood = "happy" | "cheer" | "think" | "sad";
const ACCENT: Record<Mood, string> = {
  happy: "#a92f1f",
  cheer: "#a92f1f",
  think: "#a92f1f",
  sad: "#a92f1f",
};

const mark = (accent: string) =>
  `<g fill="none" stroke="#050505" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">` +
  `<path d="M26.6 100.2C28 93 28.9 87 28.7 81C28.5 75 27 72.3 22.8 70.2C16.3 66.3 11 60 11 52C11 42.5 19 35 27 35C29 35 30.5 35.3 32 35.8"/>` +
  `<path d="M31.8 35.6C31 32.5 30.2 31 30.2 28C30.2 21 35.5 16 42.8 16C48.5 16 52 19.8 54.6 24.6L57.8 30.3L56.8 25C58.5 19.8 63.5 16 69.6 16C76.8 16 82 21.5 82 28.5C82 33 80.8 35.5 79 38"/>` +
  `<path d="M79 38C81.5 37.6 82.5 36.5 85.2 36.5C92.5 36.8 98.2 43.3 98.2 52C98.2 60 92.6 64.6 86.4 68.5C83 71 82.4 74 81.9 78.5C81.4 86 81.3 93 81.4 99.4"/>` +
  `<path stroke="${accent}" d="M41.5 55.8L48.3 49C50.4 47 52.4 46.3 54.6 46.3C57 46.3 59 47.2 61.2 49.3L68.3 55.8"/>` +
  `<path d="M11 101.8L97 100.4"/>` +
  `</g>`;

export const mascotSvg = (mood: Mood = "happy", size = 128) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 4.5 108 108" width="${size}" height="${size}">${mark(ACCENT[mood])}</svg>`;

/** Square app icon on a white tile. `pad` shrinks the mark for maskable icons; `radius` 0 fills the square. */
export const iconSvg = (size = 512, pad = 0, radius = 26) => {
  const s = (0.84 * (120 - pad * 2)) / 120;
  const tx = 60 - 54.6 * s;
  const ty = 60 - 58.9 * s;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">` +
    `<rect width="120" height="120" rx="${radius}" fill="#ffffff"/>` +
    `<g transform="translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${s.toFixed(4)})">${mark("#a92f1f")}</g>` +
    `</svg>`
  );
};

export const logoUrl = url(mascotSvg("cheer", 64));
export const mascotUrl = (mood: Mood = "happy") => url(mascotSvg(mood));
