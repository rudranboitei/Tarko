import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Onboarding } from "@/components/onboarding";
import { isDistrict } from "@/lib/districts";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/welcome">) {
  const query = await searchParams;
  const next = safeNext(String(query.next ?? ""), "/");
  const viewer = await getViewer();
  if (!viewer) redirect(`/auth/signin?next=${encodeURIComponent("/welcome")}`);
  if (viewer.blocked || viewer.complete) redirect(next);
  const asked = String(query.district ?? "");
  return (
    <>
      <Onboarding
        seed={viewer.id}
        name={viewer.name ?? viewer.googleName ?? ""}
        age={viewer.age}
        gender={viewer.gender}
        photo={viewer.photo}
        googlePhoto={viewer.googlePhoto}
        district={viewer.district ?? (isDistrict(asked) ? asked : "")}
        next={next}
      />
    </>
  );
}
