import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Sticker } from "@/components/art";
import { Avatar } from "@/components/avatar";
import { SignInLink } from "@/components/busy";
import { ReportMenu } from "@/components/ranking";
import { T } from "@/components/t";
import { Empty } from "@/components/shared/empty";
import { SectionTitle, Shell } from "@/components/shared/page";
import { StatColumns } from "@/components/shared/stats";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BADGES } from "@/lib/badges";
import { publicProfile } from "@/lib/server/player-profile";
import { getViewer } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Player", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: PageProps<"/players/[id]">) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) {
    return (
      <Shell sticker="star" title="Player" sub="Sign in to see player profiles.">
        <SignInLink next={`/players/${id}`} />
      </Shell>
    );
  }
  const p = await publicProfile(id, viewer.id);
  if (!p) notFound();
  if (p.hidden) {
    return (
      <Shell sticker="star" title="Player">
        <Empty title="This profile is private" />
      </Shell>
    );
  }
  const stats = [
    ["Day streak", p.streak],
    ["Total points", p.points],
    ["Best rank", p.bestRank ? `#${p.bestRank}` : "–"],
    ["Best score", p.bestScore],
    ["Days played", p.days],
    ["Battles topped", p.topped],
  ] as const;
  const badges = BADGES.filter((b) => p.bestStreak >= b.days);

  return (
    <Shell sticker="star" title={p.name} sub={p.district}>
      <Card variant="glass" className="items-center py-6 text-center">
        <Avatar seed={p.id} photo={p.photo} size="huge" />
        <h2 className="text-2xl font-semibold">{p.name}</h2>
        <Badge variant="white">
          <T>{p.district}</T>
        </Badge>
      </Card>
      <StatColumns items={stats.slice(0, 3).map(([label, value]) => [<T key={label}>{label}</T>, value])} />
      <StatColumns items={stats.slice(3).map(([label, value]) => [<T key={label}>{label}</T>, value])} />
      {!!badges.length && (
        <>
          <SectionTitle>
            <T>Streak badges</T>
          </SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            {badges.map((b, i) => (
              <Card key={b.name} className="items-center text-center">
                <Sticker name={(["bolt", "flame", "star", "trophy"] as const)[i % 4]} />
                <b className="text-sm font-semibold">{b.name}</b>
              </Card>
            ))}
          </div>
        </>
      )}
      {p.id !== viewer.id && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <T>Report</T> <ReportMenu row={{ userId: p.id, name: p.name, photo: p.photo }} />
        </div>
      )}
    </Shell>
  );
}
