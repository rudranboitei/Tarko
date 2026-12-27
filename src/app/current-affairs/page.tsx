import { Shell } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { practicePool } from "@/lib/server/questions";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Odisha Current Affairs Today",
  description: "Recent Odisha current affairs explained in short, with source links. Read, then test yourself in the quiz.",
  path: "/current-affairs",
});

export const dynamic = "force-dynamic";

export default async function Page() {
  const news = (await practicePool()).filter((q) => q.art === "news").reverse().slice(0, 30);
  return (
    <Shell wide sticker="bolt" title="Current affairs" sub="Recent events in Odisha, explained.">
      <div className="grid gap-3 md:grid-cols-2">
        {news.map((q) => (
          <Card as="article" key={q.id}>
            <CardTitle>{q.answer}</CardTitle>
            <p className="text-sm text-muted-foreground">{q.explanation}</p>
            <a href={q.source} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "link", size: "inline", className: "mt-auto self-start text-sm" })}>
              Read source
            </a>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
