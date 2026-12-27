import { Guide } from "@/components/guide";
import { pageMeta, SHARE_IMAGES } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Odisha GK Quiz: Free Questions and Answers",
  description: "Free Odisha GK quiz with answers: history, geography, temples, culture and current affairs. Play daily in English or Odia and score for your district.",
  path: "/odisha-gk",
  image: SHARE_IMAGES.gk,
  languages: { "en-IN": "/odisha-gk", "or-IN": "/odia-quiz", "x-default": "/odisha-gk" },
});

// Today's ranked questions are held back, so this cannot be built ahead of time.
export const dynamic = "force-dynamic";

export default function Page() {
  return <Guide lang="en" />;
}
