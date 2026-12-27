/**
 * THE ONE PLACE for the site's name, address and search wording.
 * Canonical links, sitemap, robots.txt, share previews, the app manifest and structured data all read from here.
 */
export const SITE = {
  name: "Mate Pachara",
  odiaName: "ମତେ ପଚାର",
  /** Change the domain here. No "https://" and no slash at the end. */
  domain: "matepachara.fun",
  title: "Mate Pachara: Odisha GK Quiz in Odia and English",
  description:
    "Free daily Odisha GK quiz in English and Odia. Answer 10 questions, score for your district and take on Cuttack, Puri, Bhubaneswar (Khordha) and more.",
  keywords: [
    "Mate Pachara", "ମତେ ପଚାର", "Odia quiz", "Odisha quiz", "Odisha GK quiz", "Odia GK questions", "quiz Bhubaneswar",
    "Odisha district quiz", "Odisha history quiz", "Odisha geography quiz", "Odisha culture quiz",
    "Odisha current affairs", "daily quiz Odisha", "ଓଡ଼ିଆ କୁଇଜ୍", "ଓଡ଼ିଶା ସାଧାରଣ ଜ୍ଞାନ",
  ],
  /** Paste the code from Google Search Console ("HTML tag" method), only the content="..." value. */
  googleVerification: "",
};

/**
 * The live address. NEXT_PUBLIC_SITE_URL wins when it is set (for example while the site still runs on
 * a temporary address); otherwise it is https:// plus the domain above.
 */
export const SITE_URL = (() => {
  const given = process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE.domain;
  return new URL(/^https?:\/\//i.test(given) ? given : `https://${given}`).origin;
})();

/** Full address of a page, for places that cannot use a relative one. */
export const absolute = (path = "/") => new URL(path, SITE_URL).href;
