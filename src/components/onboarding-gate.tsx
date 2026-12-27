"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const OPEN = ["/welcome", "/privacy", "/terms"];

/** A signed-in player who has not finished onboarding is taken there first. */
export function OnboardingGate() {
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (OPEN.includes(path)) return;
    const controller = new AbortController();
    fetch("/api/me", { signal: controller.signal })
      .then((r) => r.json())
      .then(({ user }) => {
        if (user && !user.complete) router.replace(`/welcome?next=${encodeURIComponent(path)}`);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [path, router]);
  return null;
}
