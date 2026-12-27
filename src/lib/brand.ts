/**
 * The logo and mascot used by the app, the app icons and the WhatsApp cards all come from this file.
 * The mark is a hand-drawn speech bubble asking a question, for "mate pachara".
 */
const url = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

/** Where the dot sits for each mood, and the colour at the rim. */
const MOODS = {
  happy: { x: 66, y: 33, rim: "#a8070a" },
  cheer: { x: 64, y: 27, rim: "#a8070a" },
  think: { x: 40, y: 45, rim: "#a8070a" },
  sad: { x: 40, y: 70, rim: "#a8070a" },
};
export type Mood = keyof typeof MOODS;

const creature = (mood: Mood) => {
  const m = MOODS[mood];
  return (
    `<path d="M51 8C79 6 96 24 94 48C92 74 68 86 44 82L18 96L23 74C11 65 6 55 7 44C9 20 27 9 51 8Z" fill="#ffffff" stroke="#050505" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M37 34C39 17 67 18 66 35C65 45 52 45 51 56" fill="none" stroke="#050505" stroke-width="8" stroke-linecap="round"/>` +
    `<circle cx="51" cy="69" r="6" fill="${m.rim}"/><circle cx="${m.x + 14}" cy="${m.y - 14}" r="5" fill="${m.rim}"/>`
  );
};

export const mascotSvg = (mood: Mood = "happy", size = 128) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102 102" width="${size}" height="${size}">${creature(mood)}</svg>`;

/** Square app icon. `pad` shrinks the mark for maskable icons. */
export const iconSvg = (size = 512, pad = 6, radius = 30) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}"><rect width="120" height="120" rx="${radius}" fill="#a8070a"/><g transform="translate(${9 + pad} ${9 + pad}) scale(${(102 - pad * 2) / 102})">${creature("cheer")}</g></svg>`;

export const logoUrl = url(mascotSvg("cheer", 64));
export const mascotUrl = (mood: Mood = "happy") => url(mascotSvg(mood));
