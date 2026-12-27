import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Countdown } from "@/components/countdown";
import { Review } from "@/components/review";
import { ResultGrid } from "@/components/result-grid";
import { ResultView } from "@/components/result-view";
import { ScoreCard } from "@/components/score-card";
import { ShareCard } from "@/components/share";
import { Glyph } from "@/components/icons";
import { Go } from "@/components/shared/go";
import { SectionTitle, Shell, Split } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";
import { cardVariants } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { isRoundId } from "@/lib/rounds";
import { challengeBoard } from "@/lib/server/challenges";
import { attemptReview } from "@/lib/server/marks";
import { resultCard } from "@/lib/server/results";
import { getViewer } from "@/lib/server/viewer";
import { istDay } from "@/lib/streak";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/results/[id]">): Promise<Metadata> {
  const { id } = await params;
  const r = await resultCard(id);
  if (!r) return { title: "Result", robots: { index: false } };
  return pageMeta({
    title: `${r.name} scored ${r.score}/${r.total} on ${SITE.name}`,
    description: "Can you beat it? Play today’s Odisha quiz.",
    path: `/results/${id}`,
    image: `/api/cards/score/${id}`,
    full: true,
    index: false,
  });
}

export default async function Page({ params }: PageProps<"/results/[id]">) {
  const { id } = await params;
  if (isRoundId(id)) return <ResultView id={id} />;
  const [r, viewer] = await Promise.all([resultCard(id), getViewer()]);
  if (!r) notFound();
  const own = viewer?.id === r.userId;
  const [board, review] = own ? await Promise.all([challengeBoard(), attemptReview(id)]) : [null, []];
  const counting = board?.running.filter((c) => c.challenger === r.district || c.opponent === r.district) ?? [];

  return (
    <Shell wide={own} sticker="star" title={own ? "Your score" : `${r.name}’s score`} sub={`Daily quiz, ${r.day}. ${r.district}`}>
      {own ? (
        <Split>
          <div>
            <ScoreCard
              cheer
              score={r.score}
              total={r.total}
              line="That’s on the board!"
              stats={[
                ["Rank in Odisha", `#${r.rank}`],
                ["Time", `${Math.floor(r.seconds / 60)}m ${r.seconds % 60}s`],
                ["Day streak", r.streak],
              ]}
            />
            <ResultGrid marks={review.map((q) => q.correct)} label={r.day} />
            <Countdown endsOn={istDay()} label="New quiz in" className="justify-center" />
            <Review items={review} />
          </div>
          <div>
            {counting.length > 0 && (
              <>
                <SectionTitle className="mt-0">Your district’s challenges</SectionTitle>
                {counting.map((c) => (
                  <Go key={c.id} href={`/challenges/${c.id}`} className={cn(cardVariants({ interactive: true }), "flex-row items-center justify-between")}>
                    <b className="font-semibold">
                      {c.challenger} vs {c.opponent}
                    </b>
                    <Glyph name="arrow" className="opacity-40" />
                  </Go>
                ))}
              </>
            )}
            <SectionTitle>Challenge a friend</SectionTitle>
            <ShareCard
              card={`/api/cards/score/${id}`}
              path={`/duel/${id}`}
              text={`I scored ${r.score}/${r.total} on ${SITE.name}. Can you beat me?`}
            />
            <Go href="/ranking" className={buttonVariants({ variant: "glass", block: true })}>
              See ranking
            </Go>
          </div>
        </Split>
      ) : (
        <>
          <ScoreCard
            cheer={false}
            score={r.score}
            total={r.total}
            line="Think you can beat it?"
            stats={[
              ["Rank in Odisha", `#${r.rank}`],
              ["Time", `${Math.floor(r.seconds / 60)}m ${r.seconds % 60}s`],
              ["Day streak", r.streak],
            ]}
          />
          <Go href={`/duel/${id}`} className={buttonVariants({ block: true })}>
            Beat this score
          </Go>
        </>
      )}
    </Shell>
  );
}
