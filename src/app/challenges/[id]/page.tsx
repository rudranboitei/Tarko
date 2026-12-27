import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crown } from "@/components/art";
import { Avatar } from "@/components/avatar";
import { SignInLink } from "@/components/busy";
import { Rematch } from "@/components/challenge-form";
import { FaceOff } from "@/components/face-off";
import { Recruit } from "@/components/recruit";
import { ShareCard } from "@/components/share";
import { Go } from "@/components/shared/go";
import { SectionTitle, Shell, Split } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { isDistrict } from "@/lib/districts";
import { MIN_PLAYERS, outcomeText, timeLabel } from "@/lib/challenge";
import { challengeById } from "@/lib/server/challenges";
import { photosFor } from "@/lib/server/photos";
import { getViewer } from "@/lib/server/viewer";
import { istDay } from "@/lib/streak";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/challenges/[id]">): Promise<Metadata> {
  const { id } = await params;
  const c = await challengeById(id);
  if (!c) return { title: "Challenge", robots: { index: false } };
  const title = c.final ? `${c.challenger} vs ${c.opponent}: ${outcomeText(c)}` : `${c.challenger} vs ${c.opponent}`;
  return pageMeta({
    title,
    description: `${c.challenger} vs ${c.opponent}: a ${c.days}-day Odisha district quiz battle on ${SITE.name}. See the scores and play for your district.`,
    path: `/challenges/${id}`,
    image: `/api/cards/challenge/${id}`,
  });
}

export default async function Page({ params, searchParams }: PageProps<"/challenges/[id]">) {
  const { id } = await params;
  const join = String((await searchParams).join ?? "");
  const [c, viewer] = await Promise.all([challengeById(id), getViewer()]);
  if (!c) notFound();
  const mine = viewer?.district;
  const playing = !!viewer?.complete && !viewer.blocked && (mine === c.challenger || mine === c.opponent);
  const rival = mine === c.challenger ? c.opponent : c.challenger;
  const label = timeLabel(c, istDay());
  const invited = isDistrict(join) && (join === c.challenger || join === c.opponent) ? join : "";
  const side = c.sides[mine === c.opponent ? 1 : 0];
  const photos = c.top ? await photosFor([c.top.userId]) : {};

  return (
    <Shell
      wide
      sticker="trophy"
      title={c.final ? outcomeText(c) : `${c.challenger} vs ${c.opponent}`}
      sub={`${c.startsOn} to ${c.endsOn}. Average score per player per day.`}
    >
      <Split>
        <div>
          <FaceOff c={c} label={label} big />

          {c.top && (
            <Card variant="ink" className="items-center text-center">
              <span className="flex flex-col items-center">
                <Crown className="text-gold" />
                <Avatar seed={c.top.userId} photo={photos[c.top.userId]} size="large" />
              </span>
              <Badge variant="gold">Top Player</Badge>
              <Link href={`/players/${c.top.userId}`} className="text-lg font-semibold">
                {c.top.name}
              </Link>
              <small className="text-sm text-ink-muted">
                {c.top.district}, {c.top.score} points in one day, {c.top.streak}-day streak.
                {!c.final && " Beat this score to take the badge."}
              </small>
            </Card>
          )}

          {c.final ? (
            playing && <Rematch opponent={rival} days={c.days} />
          ) : label === "Counting results" ? (
            <Alert>The result appears shortly after 12:30 am.</Alert>
          ) : playing ? (
            <>
              <Alert>
                You are playing for {mine}. Each side needs {MIN_PLAYERS} players to win.
              </Alert>
              <Go href="/daily" className={buttonVariants({ block: true })}>
                Play today’s quiz
              </Go>
            </>
          ) : !viewer ? (
            <>
              <Alert>
                Only players from {c.challenger} and {c.opponent} add points.
              </Alert>
              <SignInLink next={`/challenges/${id}`}>
                Sign in to play
              </SignInLink>
            </>
          ) : !viewer.complete ? (
            <Go href={`/welcome?next=/challenges/${id}`} className={buttonVariants({ block: true })}>
              Set your district to play
            </Go>
          ) : (
            <Alert>
              You are watching. Only players from {c.challenger} and {c.opponent} add points.
            </Alert>
          )}
        </div>

        <div>
          {!c.final && playing && <Recruit id={c.id} district={mine!} need={Math.max(0, MIN_PLAYERS - side.players)} />}
          {!c.final && invited && !viewer && (
            <Card variant="ink" className="gap-3 text-center">
              <CardTitle>{invited} wants you on the team!</CardTitle>
              <SignInLink next={`/welcome?district=${encodeURIComponent(invited)}&next=/challenges/${id}`} className={buttonVariants({ variant: "accent", block: true })}>
                Join {invited}
              </SignInLink>
            </Card>
          )}

          <SectionTitle>{c.final ? "Share the result" : "Call your district"}</SectionTitle>
          <ShareCard
            card={`/api/cards/challenge/${c.id}`}
            path={`/challenges/${c.id}`}
            text={
              c.final
                ? `${c.challenger} vs ${c.opponent}: ${outcomeText(c)}.`
                : `${c.challenger} vs ${c.opponent} on ${SITE.name}. Who wins? Play for your district.`
            }
          />
        </div>
      </Split>
    </Shell>
  );
}
