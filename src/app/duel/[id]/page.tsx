import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Confetti, Crown } from "@/components/art";
import { Avatar } from "@/components/avatar";
import { SignInLink } from "@/components/busy";
import { ShareCard } from "@/components/share";
import { isUuid } from "@/lib/challenge";
import { photosFor } from "@/lib/server/photos";
import { resultCard, type ResultCard } from "@/lib/server/results";
import { getViewer } from "@/lib/server/viewer";
import { istDay } from "@/lib/streak";
import { db, must } from "@/lib/supabase/admin";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { sideClass, Versus } from "@/components/face-off";
import { Go } from "@/components/shared/go";
import { Shell, Split } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata({ params, searchParams }: PageProps<"/duel/[id]">): Promise<Metadata> {
  const { id } = await params;
  const vs = String((await searchParams).vs ?? "");
  const [a, b] = await Promise.all([resultCard(id), resultCard(vs)]);
  if (!a) return { title: "Friend duel", robots: { index: false } };
  const both = b && a.day === b.day;
  const title = both ? `${a.name} vs ${b.name}` : `${a.name} challenges you`;
  return pageMeta({
    title,
    description: "Play the same Odisha quiz and compare scores.",
    path: both ? `/duel/${id}?vs=${vs}` : `/duel/${id}`,
    image: both ? `/api/cards/duel?a=${id}&b=${vs}` : `/api/cards/score/${id}`,
    index: false,
  });
}

function Player({ r, win, photo }: { r: ResultCard; win: boolean; photo?: string | null }) {
  return (
    <div className={sideClass(win)}>
      <Crown className={win ? undefined : "invisible"} />
      <Avatar seed={r.userId} photo={photo} size="large" />
      <b className="max-w-full truncate font-semibold">{r.name}</b>
      <strong className="text-4xl leading-tight font-semibold tabular-nums">
        {r.score}
        <span className="opacity-40">/{r.total}</span>
      </strong>
      <small className="text-xs text-muted-foreground">{r.district}</small>
      <small className="text-xs text-muted-foreground">{r.streak}-day streak</small>
    </div>
  );
}

export default async function Page({ params, searchParams }: PageProps<"/duel/[id]">) {
  const { id } = await params;
  const vs = String((await searchParams).vs ?? "");
  const [a, b, viewer] = await Promise.all([resultCard(id), resultCard(vs), getViewer()]);
  if (!a) notFound();

  // Someone who has already finished that day's quiz goes straight to the comparison.
  if (!isUuid(vs) && viewer && viewer.id !== a.userId) {
    const mine = must(
      await db().from("attempts").select("id").eq("user_id", viewer.id).eq("day", a.day).not("finished_at", "is", null).maybeSingle(),
    );
    if (mine) redirect(`/duel/${id}?vs=${mine.id}`);
  }

  if (b && b.day === a.day && b.userId !== a.userId) {
    const best = a.score === b.score ? null : a.score > b.score ? a : b;
    const photos = await photosFor([a.userId, b.userId]);
    return (
      <Shell wide sticker="bolt" title={best ? `${best.name} takes it` : "Level scores"} sub={`Both played the quiz of ${a.day}.`}>
        {best && <Confetti />}
        <Split>
          <div>
            <div className="relative grid grid-cols-2 gap-2 rounded-[28px] bg-card p-2">
              <Player r={a} win={best === a} photo={photos[a.userId]} />
              <Player r={b} win={best === b} photo={photos[b.userId]} />
              <Versus />
            </div>
            <Go href="/daily" className={buttonVariants({ variant: "glass", block: true })}>
              Daily quiz
            </Go>
          </div>
          <div>
            <ShareCard
              card={`/api/cards/duel?a=${a.id}&b=${b.id}`}
              path={`/duel/${a.id}?vs=${b.id}`}
              text={`${a.name} ${a.score}, ${b.name} ${b.score} on ${SITE.name}.`}
            />
          </div>
        </Split>
      </Shell>
    );
  }

  const own = viewer?.id === a.userId;
  const today = a.day === istDay();
  return (
    <Shell sticker="bolt" title={own ? "Waiting for your friend" : `${a.name} scored ${a.score}/${a.total}`} sub={`${a.district}. ${a.streak}-day streak.`}>
      {own ? (
        <ShareCard card={`/api/cards/score/${a.id}`} path={`/duel/${a.id}`} text={`I scored ${a.score}/${a.total} on ${SITE.name}. Can you beat me?`} />
      ) : !today ? (
        <>
          <Alert>That quiz has closed. Play today’s and send your score back.</Alert>
          <Go href="/daily" className={buttonVariants({ block: true })}>
            Play today’s quiz
          </Go>
        </>
      ) : viewer ? (
        <Go href={`/daily?challenge=${a.id}`} className={buttonVariants({ block: true })}>
          Play the same questions
        </Go>
      ) : (
        <SignInLink next={`/daily?challenge=${a.id}`}>
          Sign in to compare
        </SignInLink>
      )}
    </Shell>
  );
}
