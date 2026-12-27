import { PracticeView } from "@/components/practice";
import { practicePool } from "@/lib/server/questions";
import { ROUNDS } from "@/lib/rounds";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Odisha Quiz Practice",
  description: "Free Odisha quiz practice with answers. Choose Easy, Medium or Hard, or a topic: history, geography, culture or current affairs. No sign-in.",
  path: "/practice",
});

export const dynamic = "force-dynamic";

export default async function Page() {
  const questions = await practicePool();
  const count = (art: string[]) => questions.filter((q) => art.includes(q.art)).length;
  return (
    <PracticeView
      counts={{
        history: count(ROUNDS.history.art),
        geography: count(ROUNDS.geography.art),
        culture: count(ROUNDS.culture.art),
        "current-affairs": count(ROUNDS["current-affairs"].art),
      }}
    />
  );
}
