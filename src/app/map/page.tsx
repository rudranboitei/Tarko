import { DistrictMap } from "@/components/district-map";
import { Shell } from "@/components/shared/page";
import { districtStats } from "@/lib/server/districts";
import { getViewer } from "@/lib/server/viewer";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Odisha District Quiz Map",
  description: "Map of all 30 Odisha districts and the quiz titles they have earned by winning battles.",
  path: "/map",
});
export const dynamic = "force-dynamic";

export default async function Page() {
  const [stats, viewer] = await Promise.all([districtStats(), getViewer()]);
  return (
    <Shell wide sticker="trophy" title="District map" sub="A district earns its title by winning battles.">
      <DistrictMap stats={stats} mine={viewer?.district ?? null} />
    </Shell>
  );
}
