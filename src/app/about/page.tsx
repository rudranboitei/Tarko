import { Faq } from "@/components/faq";
import { Shell } from "@/components/shared/page";
import { pageMeta } from "@/lib/seo";
import { RANKED_SECONDS } from "@/lib/rounds";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  title: "About and FAQ",
  description: `How ${SITE.name} works: the daily Odisha quiz, the ${RANKED_SECONDS}-second timer, district challenges, ranking and credits.`,
  path: "/about",
});

export default function Page() {
  return (
    <Shell sticker="temple" title={`About ${SITE.name}`} sub="A daily Odisha quiz where your score counts for your district.">
      <Faq
        items={[
          ["How does a district challenge work?", "A player starts it for their district against another, for 5 or 7 days. Each player counts once a day. The higher average wins if both districts have at least 5 players. If you play for one side, you cannot switch during that challenge."],
          ["How is Top Player decided?", "The best single-day score in a challenge, with time as the tie-break. You hold the badge until someone beats it."],
          ["Is there a time limit?", `The ranked daily quiz gives ${RANKED_SECONDS} seconds for each question. An unanswered question counts as wrong, and leaving the page does not stop the clock. Practice has no timer.`],
          ["How is ranking scored?", "By score in the daily quiz, then by less time. The weekly board adds your days from Monday."],
          ["Do I need to sign in?", "Not to practise. Google sign-in is needed for the ranked daily challenge and ranking."],
          ["Found a wrong answer?", "Sign in and tap Report an error below the explanation. An admin reviews it."],
          ["Credits", "Some question topics are adapted from the Odisha Question Answer dataset by Prateek Khanna (SolFinder Research) on AIKosh, licensed CC BY 4.0. We translated, filtered and edited them."],
        ]}
      />
    </Shell>
  );
}
