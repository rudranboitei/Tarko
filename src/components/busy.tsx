"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button, buttonVariants } from "./ui/button";
import { Spinner } from "./ui/spinner";

/** Spinner state that clears if the person comes back with the browser's Back button. */
function useLeaving() {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return [busy, setBusy] as const;
}

export function SignInLink({ next, className = buttonVariants({ block: true }), children, icon }: { next: string; className?: string; children?: ReactNode; icon?: ReactNode }) {
  const [busy, setBusy] = useLeaving();
  return (
    // A full page load, because this leaves the site for Google.
    <a href={`/auth/signin?next=${encodeURIComponent(next)}`} className={className} onClick={() => setBusy(true)}>
      {busy ? <Spinner /> : icon}
      {children ?? "Sign in with Google"}
    </a>
  );
}

export function SignOut() {
  const [busy, setBusy] = useLeaving();
  return (
    <form action="/auth/signout" method="post" onSubmit={() => setBusy(true)}>
      <Button type="submit" variant="glass" block disabled={busy}>
        {busy && <Spinner />}
        Sign out
      </Button>
    </form>
  );
}
