import { SignInLink } from "@/components/busy";
import { Countdown } from "@/components/countdown";
import { GoogleG } from "@/components/icons";
import { DailyPlayer } from "@/components/daily-player";
import { T } from "@/components/t";
import { DAILY_SIZE } from "@/lib/daily-pick";
import { resultCard } from "@/lib/server/results";
import { RANKED_SECONDS } from "@/lib/rounds";
import { getViewer } from "@/lib/server/viewer";
import { istDay, streak } from "@/lib/streak";
import { db, must } from "@/lib/supabase/admin";
import { pageMeta } from "@/lib/seo";
import { Go } from "@/components/shared/go";
import { Shell } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = pageMeta({
  title: "Today’s Odisha Quiz",
  description: `Play today’s Odisha quiz: ${DAILY_SIZE} questions, 15 seconds each, one ranked try. Your score counts for your district. New questions at midnight.`,
  path: "/daily",
});
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/daily">) {
  const challengeId = String((await searchParams).challenge ?? "");
  const viewer = await getViewer();
  const today = istDay();
  const [attempts, rival] = await Promise.all([
    viewer
      ? db().from("attempts").select("id, day, finished_at").eq("user_id", viewer.id).order("day", { ascending: false }).limit(1000).then((r) => must(r) ?? [])
      : [],
    resultCard(challengeId),
  ]);
  const mine = attempts.find((a) => a.day === today);
  const days = attempts.filter((a) => a.finished_at).map((a) => a.day as string);
  const compare = rival && rival.day === today && rival.userId !== viewer?.id ? rival : null;

  const run = streak(days);
  const date = new Date(`${today}T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
  return (
    <Shell title="Today’s quiz" sub={`${date} · ${DAILY_SIZE} questions · ${RANKED_SECONDS}s each · one try`}>
      {compare && (
        <Alert>
          {compare.name} scored {compare.score}/{compare.total} on these questions. Beat it.
        </Alert>
      )}
          {!viewer ? (
            <>
              <Go href="/quiz/trial" className={buttonVariants({ variant: "accent", size: "lg", block: true })} data-sound="start">
                <T>Try 10 questions free</T>
              </Go>
              <SignInLink
                next={compare ? `/daily?challenge=${challengeId}` : "/daily"}
                className={buttonVariants({ variant: "google", block: true })}
                icon={<GoogleG />}
              >
                <T>Sign in with Google</T>
              </SignInLink>
              <p className="text-center text-sm text-ink-muted">
                <T>No sign-in needed. Sign in when you want your score to count.</T>
              </p>
            </>
          ) : viewer.blocked ? (
            <Alert variant="error">This account is blocked from ranked play.</Alert>
          ) : !viewer.complete ? (
            <Go href="/welcome?next=/daily" className={buttonVariants({ variant: "accent", block: true })}>
              <T>Finish your details first</T>
            </Go>
          ) : mine?.finished_at ? (
            <>
              <p className="text-center font-medium">
                <T>You have finished today’s quiz.</T>
              </p>
              <Countdown endsOn={today} label="New quiz in" className="justify-center" />
              <Go href={compare ? `/duel/${compare.id}?vs=${mine.id}` : `/results/${mine.id}`} className={buttonVariants({ variant: "accent", block: true })}>
                <T>{compare ? "Compare scores" : "See your score"}</T>
              </Go>
              <Go href="/practice" className={buttonVariants({ variant: "ink", block: true })}>
                <T>Practise</T>
              </Go>
            </>
          ) : (
            <>
              <DailyPlayer resume={Boolean(mine)} rival={compare?.id} />
              <p className="text-center text-sm text-ink-muted">
                <T vars={{ n: RANKED_SECONDS }}>{"{n} seconds for each question. Leaving does not stop the clock."}</T>{" "}
                <T>Your time runs from start to last answer.</T>
              </p>
            </>
          )}
          {viewer && (
            <>
              <h2 className="pt-2 text-xs font-semibold tracking-wider uppercase opacity-60">
                <T vars={{ n: run }}>{"Streak: {n} days"}</T>
              </h2>
              <div className="grid grid-cols-7 gap-1">
                {[6, 5, 4, 3, 2, 1, 0].map((back) => {
                  const day = istDay(back);
                  const played = days.includes(day);
                  return (
                    <span key={back} className={cn("grid aspect-square place-items-center rounded-full text-sm font-semibold", played ? "bg-success text-foreground" : "bg-ink-raised text-ink-muted")}>
                      {Number(day.slice(8))}
                      {played && <em className="sr-only"> played</em>}
                    </span>
                  );
                })}
              </div>
            </>
          )}
    </Shell>
  );
}
