import type { Metadata } from "next";
import { SITE } from "./site";

export const SHARE_IMAGES = {
  home: "/og/home.png",
  odia: "/og/odia.png",
  gk: "/og/odisha-gk.png",
  districts: "/og/districts.png",
};

type Page = {
  title: string;
  description?: string;
  /** The page's own address, used as its canonical link. */
  path: string;
  image?: string;
  /** Use the title as written, without " · Mate Pachara". */
  full?: boolean;
  /** False keeps personal and thin pages out of search results. */
  index?: boolean;
  locale?: "en_IN" | "or_IN";
  languages?: Record<string, string>;
};

/**
 * Everything a page needs for search and link previews. Next.js replaces (does not merge) a parent's
 * openGraph and twitter blocks, so each page sets them in full.
 */
export function pageMeta({ title, description = SITE.description, path, image = SHARE_IMAGES.home, full, index = true, locale = "en_IN", languages }: Page): Metadata {
  const shown = full ? title : `${title} · ${SITE.name}`;
  return {
    title: full ? { absolute: title } : title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title: shown,
      description,
      url: path,
      locale,
      images: [{ url: image, width: 1200, height: 630, alt: shown }],
    },
    twitter: { card: "summary_large_image", title: shown, description, images: [image] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
