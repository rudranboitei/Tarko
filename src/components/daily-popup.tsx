"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { play } from "@/lib/sound";
import { istDay } from "@/lib/streak";
import { Confetti, Crown, Sticker } from "./art";
import { Avatar } from "./avatar";
import { Badge } from "./ui/badge";
import { Button, buttonVariants } from "./ui/button";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";

type Champion = { userId: string; name: string; district: string; photo: string | null; score: number; me: boolean };
type Popup = { kind: "champion"; champion: Champion } | { kind: "streak"; days: number };

/** From this hour in India an unplayed streak is worth a warning. */
const EVENING = 17;

const seen = (kind: Popup["kind"]) => {
  try {
    return localStorage.getItem(`tk-popup-${kind}`) === istDay();
  } catch {
    return true; // Without storage it would reappear on every visit, so stay quiet.
  }
};

/** At most one popup per visit to the home page, and each kind once a day. */
export function DailyPopup() {
  const path = usePathname();
  const t = useT();
  const [popup, setPopup] = useState<Popup | null>(null);

  useEffect(() => {
    if (path !== "/") return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data: { champion: Champion | null; streak: number } = await (await fetch("/api/popup", { signal: controller.signal })).json();
        const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
        if (data.streak > 0 && hour >= EVENING && !seen("streak")) setPopup({ kind: "streak", days: data.streak });
        else if (data.champion && !seen("champion")) setPopup({ kind: "champion", champion: data.champion });
      } catch {
        // A popup is a bonus; the page works without it.
      }
    }, 700);
    return () => {
      clearTimeout(timer);
      controller.abort();
      setPopup(null);
    };
  }, [path]);

  useEffect(() => {
    if (!popup) return;
    try {
      localStorage.setItem(`tk-popup-${popup.kind}`, istDay());
    } catch {}
    if (popup.kind === "champion") play("finish");
  }, [popup]);

  if (!popup) return null;
  const close = () => setPopup(null);

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent>
        {popup.kind === "champion" ? (
          <>
            <Confetti count={30} />
            <Badge>{t("Yesterday’s Champion")}</Badge>
            <span className="flex flex-col items-center">
              <Crown />
              <Avatar seed={popup.champion.userId} photo={popup.champion.photo} size="huge" />
            </span>
            <DialogTitle className="text-2xl font-semibold">{popup.champion.me ? t("That’s you!") : popup.champion.name}</DialogTitle>
            <Link href={`/players/${popup.champion.userId}`} className={buttonVariants({ variant: "link", size: "inline" })} onClick={close}>
              {t("View profile")}
            </Link>
            <p className="text-muted-foreground">
              {t(popup.champion.district)} · {t("{n} points", { n: popup.champion.score })}
            </p>
            <Link href="/daily" className={buttonVariants({ block: true })} data-sound="start" onClick={close}>
              {popup.champion.me ? t("Defend your crown") : t("Beat them")}
            </Link>
          </>
        ) : (
          <>
            <Sticker name="flame" className="size-16" />
            <DialogTitle className="text-2xl font-semibold text-balance">{t("Your {n}-day streak ends at midnight!", { n: popup.days })}</DialogTitle>
            <p className="text-muted-foreground">{t("Play today’s quiz to keep it.")}</p>
            <Link href="/daily" className={buttonVariants({ block: true })} data-sound="start" onClick={close}>
              {t("Save my streak")}
            </Link>
          </>
        )}
        <Button variant="glass" block data-sound="back" onClick={close}>
          {t("Later")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
