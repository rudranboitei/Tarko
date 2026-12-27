"use client";
import { useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const tick = (done: () => void) => {
  const timer = setInterval(done, 1000);
  return () => clearInterval(timer);
};
const now = () => Math.floor(Date.now() / 1000);

/** Time left until the end of `endsOn` in India. `big` shows it like a balance, with faded seconds. `pill` is the compact home badge. */
export function Countdown({ endsOn, label = "Ends in", big, pill, className }: { endsOn: string; label?: string; big?: boolean; pill?: boolean; className?: string }) {
  const t = useT();
  // The server does not know the viewer's clock, so it renders a placeholder.
  const second = useSyncExternalStore(tick, now, () => 0);
  const left = second ? Math.max(0, Math.floor(Date.parse(`${endsOn}T23:59:59+05:30`) / 1000) - second) : null;
  const two = (n: number) => String(n).padStart(2, "0");
  const main = left === null ? "--:--" : `${left >= 86400 ? `${Math.floor(left / 86400)}d ` : ""}${two(Math.floor(left / 3600) % 24)}:${two(Math.floor(left / 60) % 60)}`;
  const seconds = left === null ? ":--" : `:${two(left % 60)}`;
  if (pill) {
    return (
      <span className={cn("inline-flex h-[26px] shrink-0 items-center rounded-full bg-[#050505] px-2.5 text-[14px] leading-none font-semibold whitespace-nowrap text-white tabular-nums", className)}>
        <span>{t(label)}</span>
        <b className="ml-1 font-semibold">
          {main}
          {seconds}
        </b>
      </span>
    );
  }
  return (
    <span className={cn(big ? "flex flex-col" : "inline-flex items-baseline gap-1 text-sm", className)}>
      <span className={big ? "text-xs font-semibold tracking-wider uppercase opacity-60" : "opacity-70"}>{t(label)}</span>
      <b className={cn("tabular-nums", big ? "text-5xl leading-tight font-semibold tracking-tight" : "font-semibold")}>
        {main}
        <span className="opacity-40">{seconds}</span>
      </b>
    </span>
  );
}
