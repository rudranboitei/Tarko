import { RankingView, type RankingViewer } from "@/components/ranking";
import { pageMeta } from "@/lib/seo";
import { rankingBoards } from "@/lib/server/ranking";
import { getViewer } from "@/lib/server/viewer";

export const metadata = pageMeta({ title: "Ranking", path: "/ranking", index: false });
export const dynamic = "force-dynamic";

export default async function Page() {
  const viewer = await getViewer().catch(() => null);
  const active = viewer && !viewer.blocked ? viewer : null;
  const boards = await rankingBoards(active?.id ?? null);
  const me: RankingViewer | null = active
    ? { id: active.id, name: active.name ?? active.googleName ?? "Player", district: active.district, photo: active.photo }
    : null;
  return <RankingView boards={boards} viewer={me} />;
}
