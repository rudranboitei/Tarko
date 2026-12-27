import { FaceOff } from "@/components/face-off";
import { T } from "@/components/t";
import { outcomeText, timeLabel, type Challenge } from "@/lib/challenge";
import { challengeBoard } from "@/lib/server/challenges";
import { istDay } from "@/lib/streak";
import { pageMeta } from "@/lib/seo";
import { Empty } from "@/components/shared/empty";
import { Go } from "@/components/shared/go";
import { SectionTitle, Shell } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";

export const metadata = pageMeta({
  title: "Odisha District Quiz Battles",
  description: "Live quiz battles between Odisha districts. See who is ahead, then play for your district.",
  path: "/challenges",
});
export const revalidate = 45;

export default async function Page() {
  const board = await challengeBoard();
  const today = istDay();
  const list = (items: Challenge[]) => (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((c) => (
        <Go key={c.id} href={`/challenges/${c.id}`} className="relative block rounded-4xl outline-none transition hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring">
          <FaceOff c={c} label={c.final ? outcomeText(c) : timeLabel(c, today)} />
        </Go>
      ))}
    </div>
  );
  return (
    <Shell
      wide
      sticker="bolt"
      title="District battles"
      sub="Anyone can watch. Players from the two districts add the points."
      action={
        <div className="flex w-full flex-wrap gap-2 *:flex-1 sm:w-auto">
          <Go href="/challenges/new" className={buttonVariants({ className: "px-3 text-sm" })}>
            <T>Challenge a district</T>
          </Go>
          <Go href="/map" className={buttonVariants({ variant: "white", className: "px-3 text-sm" })}>
            <T>District map</T>
          </Go>
        </div>
      }
    >
      <SectionTitle>
        <T>Running now</T>
      </SectionTitle>
      {!board ? (
        <Empty mood="sad" title="Challenges did not load" text="Refresh in a minute." />
      ) : board.running.length ? (
        list(board.running)
      ) : (
        <Empty title="No challenge is running" text="Start one and share it with your district." />
      )}
      {!!board?.ended.length && (
        <>
          <SectionTitle>
            <T>Recent results</T>
          </SectionTitle>
          {list(board.ended)}
        </>
      )}
    </Shell>
  );
}
