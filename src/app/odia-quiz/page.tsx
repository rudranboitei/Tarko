import { Guide } from "@/components/guide";
import { pageMeta, SHARE_IMAGES } from "@/lib/seo";

export const metadata = pageMeta({
  title: "ଓଡ଼ିଆ କୁଇଜ୍: ଓଡ଼ିଶା ସାଧାରଣ ଜ୍ଞାନ ପ୍ରଶ୍ନ ଓ ଉତ୍ତର",
  description: "ମତେ ପଚାର: ମାଗଣା ଓଡ଼ିଆ କୁଇଜ୍। ଓଡ଼ିଶାର ଇତିହାସ, ଭୂଗୋଳ, ମନ୍ଦିର, ସଂସ୍କୃତି ଓ ସାମ୍ପ୍ରତିକ ଘଟଣା। ପ୍ରତିଦିନ ଖେଳନ୍ତୁ ଓ ନିଜ ଜିଲ୍ଲାକୁ ଜିତାନ୍ତୁ।",
  path: "/odia-quiz",
  image: SHARE_IMAGES.odia,
  locale: "or_IN",
  languages: { "en-IN": "/odisha-gk", "or-IN": "/odia-quiz", "x-default": "/odisha-gk" },
});

export const dynamic = "force-dynamic";

export default function Page() {
  return <Guide lang="or" />;
}
