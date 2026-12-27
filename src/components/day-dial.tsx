"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { Dial } from "./dial";

/** Seconds since midnight in India. */
function secondsToday() {
  const ist = new Date(Date.now() + 5.5 * 3600_000);
  return ist.getUTCHours() * 3600 + ist.getUTCMinutes() * 60 + ist.getUTCSeconds();
}

/** How long today's quiz stays open. The ring fills as the day goes by. */
export function DayDial() {
  const t = useT();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(secondsToday());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  const left = now === null ? null : 86400 - now;
  const hours = left === null ? null : Math.floor(left / 3600);
  const minutes = left === null ? null : Math.ceil(left / 60);
  const inMinutes = hours === 0;
  return (
    <Dial value={now === null ? 0 : now / 86400} className="w-56">
      <strong className="text-6xl leading-none font-semibold tabular-nums">
        {left === null ? "–" : inMinutes ? minutes : hours}
        <sup className="text-lg font-medium">{t(inMinutes ? "min" : "hrs")}</sup>
      </strong>
      <span className="max-w-28 text-sm text-muted-foreground">{t("left to play today")}</span>
    </Dial>
  );
}
