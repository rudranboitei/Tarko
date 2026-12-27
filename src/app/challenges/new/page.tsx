import { SignInLink } from "@/components/busy";
import { ChallengeForm } from "@/components/challenge-form";
import { Go } from "@/components/shared/go";
import { Shell } from "@/components/shared/page";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { DISTRICTS } from "@/lib/districts";
import { getViewer } from "@/lib/server/viewer";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Challenge a district", path: "/challenges/new", index: false });

export default async function Page({ searchParams }: PageProps<"/challenges/new">) {
  const wanted = String((await searchParams).opponent ?? "");
  const viewer = await getViewer();
  return (
    <Shell sticker="bolt" title="Challenge a district" sub="It starts today. Scores from quizzes finished after this moment count.">
      {!viewer ? (
        <SignInLink next="/challenges/new" />
      ) : viewer.blocked ? (
        <Alert variant="error">This account is blocked.</Alert>
      ) : !viewer.complete ? (
        <Go href="/welcome?next=/challenges/new" className={buttonVariants({ block: true })}>
          Set your name and district first
        </Go>
      ) : (
        <ChallengeForm mine={viewer.district!} initial={DISTRICTS.find((d) => d === wanted && d !== viewer.district) ?? ""} />
      )}
    </Shell>
  );
}
