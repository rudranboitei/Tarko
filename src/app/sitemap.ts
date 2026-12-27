import type { MetadataRoute } from "next";
import { districtSlug, MIN_DISTRICT_QUESTIONS, questionsAbout } from "@/lib/district-pages";
import { DISTRICTS } from "@/lib/districts";
import { challengeBoard } from "@/lib/server/challenges";
import { practicePool } from "@/lib/server/questions";
import { absolute } from "@/lib/site";
import { istDay } from "@/lib/streak";
import { TOPICS } from "@/lib/topics";

// Built on request, so new battles and new district questions appear without a redeploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [questions, board] = await Promise.all([practicePool(), challengeBoard()]);
  const today = istDay();
  // These change every day; the rest carry no date rather than a made-up one.
  const daily = ["/", "/daily", "/current-affairs"];
  const paths = [
    "/",
    "/daily",
    "/odisha-gk",
    "/odia-quiz",
    ...Object.keys(TOPICS).map((id) => `/odisha-gk/${id}`),
    "/districts",
    ...DISTRICTS.filter((d) => questionsAbout(questions, d).length >= MIN_DISTRICT_QUESTIONS).map((d) => `/districts/${districtSlug(d)}`),
    "/practice",
    "/challenges",
    "/map",
    "/current-affairs",
    "/about",
    "/privacy",
    "/terms",
    ...[...(board?.running ?? []), ...(board?.ended ?? [])]
      .filter((c) => c.sides[0].players + c.sides[1].players > 0)
      .map((c) => `/challenges/${c.id}`),
  ];
  return paths.map((path) => ({ url: absolute(path), ...(daily.includes(path) ? { lastModified: today } : {}) }));
}
