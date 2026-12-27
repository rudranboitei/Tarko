import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountActions } from "@/components/account";
import { HideProfile } from "@/components/hide-profile";
import { ProfileView } from "@/components/profile-view";
import { Go } from "@/components/shared/go";
import { buttonVariants } from "@/components/ui/button";
import { configured } from "@/lib/env";
import type { ProfileStats } from "@/lib/profile";
import { profileStats } from "@/lib/server/profile-stats";
import { getViewer } from "@/lib/server/viewer";
import { weekDays } from "@/lib/streak";
import { db } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: PageProps<"/me">) {
  const query = await searchParams;
  const viewer = await getViewer().catch(() => null);
  if (viewer && !viewer.blocked && !viewer.complete) redirect("/welcome?next=/me");
  const active = viewer && !viewer.blocked ? viewer : null;

  let stats: ProfileStats | null = null;
  let visibility: { data: { hidden: boolean } | null } | null = null;
  if (active) {
    const [loadedStats, loadedVisibility] = await Promise.all([
      profileStats(active.id, active.district),
      // Errors until supabase/players.sql has been run; the switch stays off the page until then.
      active.complete
        ? db().from("profiles").select("hidden").eq("id", active.id).maybeSingle()
        : Promise.resolve(null),
    ]);
    stats = loadedStats;
    visibility = loadedVisibility;
  }

  const week = weekDays();
  const queryError = typeof query.error === "string" ? query.error : null;
  const error: "setup" | "failed" | null = queryError
    ? queryError === "setup" || !configured()
      ? "setup"
      : "failed"
    : null;

  const essentials = active ? (
    <>
      {active.isAdmin && (
        <Go href="/admin" className={buttonVariants({ variant: "white", block: true })}>
          Open admin
        </Go>
      )}
      {visibility?.data && <HideProfile id={active.id} initial={Boolean(visibility.data.hidden)} />}
      <AccountActions />
    </>
  ) : null;

  return (
    <ProfileView
      signedIn={Boolean(active)}
      seed={active?.id ?? "guest"}
      name={active ? (active.name ?? active.googleName ?? "Player") : ""}
      age={active?.age ?? null}
      gender={active?.gender ?? null}
      district={active?.district ?? ""}
      photo={active?.photo ?? null}
      stats={stats}
      week={week}
      error={error}
      essentials={essentials}
    />
  );
}
