"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { Alert } from "./ui/alert";
import { buttonVariants } from "./ui/button";
import { Card } from "./ui/card";
import { Switch } from "./ui/switch";

export function HideProfile({ id, initial }: { id: string; initial: boolean }) {
  const t = useT();
  const [hidden, setHidden] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function change(next: boolean) {
    setBusy(true);
    setFailed(false);
    const response = await fetch("/api/profile/visibility", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden: next }),
    }).catch(() => null);
    if (response?.ok) setHidden(next);
    else setFailed(true);
    setBusy(false);
  }

  return (
    <>
      <Card as="label" className="cursor-pointer flex-row items-center justify-between gap-3">
        <span className="flex flex-col">
          <b className="font-semibold">{t("Hide my profile")}</b>
          <small className="text-sm text-muted-foreground">{t("Your name and score still show on the ranking.")}</small>
        </span>
        <Switch checked={hidden} disabled={busy} onCheckedChange={(checked) => change(checked)} />
      </Card>
      {failed && <Alert variant="error">{t("Something went wrong. Try again.")}</Alert>}
      <Link href={`/players/${id}`} className={buttonVariants({ variant: "glass", block: true })}>
        {t("See my public profile")}
      </Link>
    </>
  );
}
