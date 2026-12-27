import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaceOff } from "@/components/face-off";
import { breadcrumbs, JsonLd } from "@/components/json-ld";
import { QuestionList } from "@/components/question-list";
import { Go } from "@/components/shared/go";
import { SectionTitle, Shell } from "@/components/shared/page";
import { StatColumns } from "@/components/shared/stats";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { timeLabel } from "@/lib/challenge";
import { districtFromSlug, districtTitle, MIN_DISTRICT_QUESTIONS, questionsAbout } from "@/lib/district-pages";
import { DICTIONARY } from "@/lib/odia";
import { pageMeta, SHARE_IMAGES } from "@/lib/seo";
import { challengeBoard } from "@/lib/server/challenges";
import { districtStats } from "@/lib/server/districts";
import { practicePool } from "@/lib/server/questions";
import { istDay } from "@/lib/streak";
import { titleFor } from "@/lib/titles";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/districts/[district]">): Promise<Metadata> {
  const district = districtFromSlug((await params).district);
  if (!district) return {};
  return pageMeta({
    title: districtTitle(district),
    description: `Play the daily Odisha quiz for ${district} (${DICTIONARY[district]}). See ${district}’s players, average score and district battles, in English or Odia.`,
    path: `/districts/${district.toLowerCase()}`,
    image: SHARE_IMAGES.districts,
    index: questionsAbout(await practicePool(), district).length >= MIN_DISTRICT_QUESTIONS,
  });
}

export default async function Page({ params }: PageProps<"/districts/[district]">) {
  const district = districtFromSlug((await params).district);
  if (!district) notFound();
  const [stats, board, pool] = await Promise.all([districtStats(), challengeBoard(), practicePool()]);
  const stat = stats[district] ?? { wins: 0, players: 0, average: 0 };
  const battles = board?.running.filter((c) => c.challenger === district || c.opponent === district) ?? [];
  const questions = questionsAbout(pool, district).slice(0, 5);
  const today = istDay();

  return (
    <Shell sticker="trophy" title={districtTitle(district)} sub={`${district} · ${DICTIONARY[district]}. Every point you score counts for the district.`}>
      <JsonLd data={breadcrumbs([["Home", "/"], ["Districts", "/districts"], [district, `/districts/${district.toLowerCase()}`]])} />
      <Badge variant="white" className="self-center">
        {titleFor(stat.wins).name}
      </Badge>
      <Go href="/daily" className={buttonVariants({ size: "lg", block: true })} data-sound="start">
        Play for {district}
      </Go>
      <StatColumns
        items={[
          ["Battles won", stat.wins],
          ["Players this week", stat.players],
          ["Weekly average", stat.players ? stat.average.toFixed(1) : "–"],
        ]}
      />

      <SectionTitle>{district} battles</SectionTitle>
      {battles.length ? (
        battles.map((c) => (
          <Go key={c.id} href={`/challenges/${c.id}`} className="relative block rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring">
            <FaceOff c={c} label={timeLabel(c, today)} />
          </Go>
        ))
      ) : (
        <Alert>No battle is running for {district}. Start one.</Alert>
      )}
      <Go href="/challenges/new" className={buttonVariants({ variant: "white", block: true })}>
        Challenge a district
      </Go>

      {questions.length >= MIN_DISTRICT_QUESTIONS && (
        <>
          <SectionTitle>Quiz questions about {district}</SectionTitle>
          <QuestionList items={questions} />
        </>
      )}
      <Go href="/districts" className={buttonVariants({ variant: "link", size: "inline", className: "self-center" })}>
        All 30 districts
      </Go>
    </Shell>
  );
}
