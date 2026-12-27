import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbs, JsonLd } from "@/components/json-ld";
import { QuestionList } from "@/components/question-list";
import { Go } from "@/components/shared/go";
import { LinkGrid, LinkTile } from "@/components/shared/link-grid";
import { SectionTitle, Shell } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { pageMeta, SHARE_IMAGES } from "@/lib/seo";
import { practicePool } from "@/lib/server/questions";
import { isTopic, TOPICS, type TopicId } from "@/lib/topics";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/odisha-gk/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  if (!isTopic(topic)) return {};
  const { title, description } = TOPICS[topic];
  return pageMeta({ title, description, path: `/odisha-gk/${topic}`, image: SHARE_IMAGES.gk });
}

export default async function Page({ params }: PageProps<"/odisha-gk/[topic]">) {
  const { topic } = await params;
  if (!isTopic(topic)) notFound();
  const t = TOPICS[topic];
  // A fixed set of eight: the whole bank would make the ranked quiz easy to look up.
  const items = (await practicePool())
    .filter((q) => t.art.includes(q.art))
    .sort((a, b) => a.id - b.id)
    .slice(0, 8);

  return (
    <Shell sticker="bulb" title={t.title} sub={t.description}>
      <JsonLd data={breadcrumbs([["Home", "/"], ["Odisha GK Quiz", "/odisha-gk"], [t.name, `/odisha-gk/${topic}`]])} />
      <Go href={`/quiz/${topic}`} className={buttonVariants({ size: "lg", block: true })} data-sound="start">
        Play this round
      </Go>
      {items.length ? <QuestionList items={items} /> : <Alert>No questions to show right now. Play a practice round instead.</Alert>}
      <SectionTitle>More topics</SectionTitle>
      <LinkGrid aria-label="More topics">
        {(Object.keys(TOPICS) as TopicId[])
          .filter((id) => id !== topic)
          .map((id) => (
            <LinkTile key={id} href={`/odisha-gk/${id}`}>
              {TOPICS[id].name}
            </LinkTile>
          ))}
        <LinkTile href="/current-affairs">Current affairs</LinkTile>
        <LinkTile href="/districts">District quizzes</LinkTile>
      </LinkGrid>
    </Shell>
  );
}
