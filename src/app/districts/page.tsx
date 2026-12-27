import { breadcrumbs, JsonLd } from "@/components/json-ld";
import { districtSlug } from "@/lib/district-pages";
import { DISTRICTS } from "@/lib/districts";
import { DICTIONARY } from "@/lib/odia";
import { pageMeta, SHARE_IMAGES } from "@/lib/seo";
import { Go } from "@/components/shared/go";
import { LinkGrid, LinkTile } from "@/components/shared/link-grid";
import { Shell } from "@/components/shared/page";
import { buttonVariants } from "@/components/ui/button";

export const metadata = pageMeta({
  title: "Odisha District Quiz: All 30 Districts",
  description: "Pick your district and play the Odisha quiz for it: Bhubaneswar (Khordha), Cuttack, Puri, Ganjam, Sambalpur, Sundargarh and all 30 districts.",
  path: "/districts",
  image: SHARE_IMAGES.districts,
});

export default function Page() {
  return (
    <Shell sticker="trophy" title="Odisha District Quiz" sub="Thirty districts, one daily quiz. Pick yours.">
      <JsonLd data={breadcrumbs([["Home", "/"], ["Districts", "/districts"]])} />
      <Go href="/map" className={buttonVariants({ block: true })}>
        District map
      </Go>
      <LinkGrid aria-label="Districts">
        {DISTRICTS.map((d) => (
          <LinkTile key={d} href={`/districts/${districtSlug(d)}`}>
            {d}
            <small lang="or" className="text-sm font-normal text-muted-foreground">
              {DICTIONARY[d]}
            </small>
          </LinkTile>
        ))}
      </LinkGrid>
    </Shell>
  );
}
