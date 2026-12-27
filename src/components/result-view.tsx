"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { useResult } from "@/lib/result";
import { ROUNDS, type RoundId } from "@/lib/rounds";
import { SignInLink } from "./busy";
import { ResultGrid } from "./result-grid";
import { ScoreCard } from "./score-card";
import { CardLink } from "./shared/card-link";
import { Shell } from "./shared/page";
import { T } from "./t";
import { buttonVariants } from "./ui/button";
import { Card, CardDescription, CardTitle } from "./ui/card";

export function ResultView({ id }: { id: RoundId }) {
  const result = useResult();
  const { miss } = useProgress();

  if (!result || result.id !== id) {
    return (
      <Shell title="No result here" sub="Finish a round to see your score.">
        <Link href="/practice" className={buttonVariants({ block: true })}>
          Play a round
        </Link>
      </Shell>
    );
  }

  const percent = Math.round((result.score / result.total) * 100);

  return (
    <Shell title="Quiz complete!" sub={percent >= 60 ? "Good work. Keep going." : "Revise the misses and try again."}>
      <ScoreCard
        cheer
        score={result.score}
        total={result.total}
        line={percent >= 60 ? "Great job!" : "Nice try, go again!"}
        stats={[
          ["Accuracy", `${percent}%`],
          ["Time", `${Math.floor(result.seconds / 60)}m ${result.seconds % 60}s`],
          ["Round", <span key="round" className="text-base">{ROUNDS[id].title}</span>],
        ]}
      />
      {id === "trial" && (
        <Card variant="ink">
          <CardTitle>
            <T>Make your score count</T>
          </CardTitle>
          <CardDescription>
            <T>That was a practice run. Sign in to play today’s ranked quiz for your district.</T>
          </CardDescription>
          <SignInLink next="/daily" className={buttonVariants({ variant: "accent", block: true })}>
            <T>Sign in with Google</T>
          </SignInLink>
        </Card>
      )}
      <ResultGrid marks={result.marks ?? []} label={ROUNDS[id].title} />
      {id !== "trial" && (
        <>
          <CardLink href={`/quiz/${id}`} icon="redo" title="Play again" text={ROUNDS[id].title} />
          <CardLink href="/daily" icon="play" title="Today’s ranked quiz" text="Counts for your district" />
        </>
      )}
      <CardLink href="/quiz/mistakes" icon="book" title="Revise mistakes" text={`${miss.length} to review`} />
    </Shell>
  );
}
