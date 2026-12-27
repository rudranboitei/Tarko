"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { TILES, titleFor, TITLES } from "@/lib/titles";
import { cn } from "@/lib/utils";
import { InkSheet } from "./shared/ink-sheet";
import { Split } from "./shared/page";
import { StatColumns } from "./shared/stats";
import { Badge } from "./ui/badge";
import { buttonVariants } from "./ui/button";

type Stat = { wins: number; players: number; average: number };

const TONES: Record<(typeof TITLES)[number]["name"], string> = {
  Rookies: "bg-card",
  Fighters: "bg-[#ffdfe1] text-[#050505]",
  Warriors: "bg-[#e8878a] text-[#050505]",
  Champions: "bg-[#A8070A] text-white",
  Legends: "bg-[#5c0306] text-white",
};

export function DistrictMap({ stats, mine }: { stats: Record<string, Stat>; mine: string | null }) {
  const t = useT();
  const [picked, setPicked] = useState(mine && mine in TILES ? mine : "Khordha");
  const stat = stats[picked] ?? { wins: 0, players: 0, average: 0 };

  return (
    <Split>
      <div>
        <p className="text-center text-sm text-muted-foreground">{t("Tap a district to see its title.")}</p>
        <div className="mx-auto grid w-full max-w-md grid-cols-6 gap-1.5">
          {Object.entries(TILES).map(([name, [x, y]]) => (
            <button
              key={name}
              type="button"
              data-sound="select"
              className={cn(
                "aspect-square cursor-pointer rounded-2xl text-xs font-semibold outline-none transition focus-visible:ring-3 focus-visible:ring-ring aria-pressed:scale-110 aria-pressed:ring-3 aria-pressed:ring-primary",
                TONES[titleFor(stats[name]?.wins ?? 0).name],
                name === mine && "border-3 border-[#A8070A]",
              )}
              style={{ gridColumn: x + 1, gridRow: y + 1 }}
              aria-pressed={picked === name}
              aria-label={name}
              onClick={() => setPicked(name)}
            >
              {t(name).slice(0, 3)}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
          {TITLES.map((title) => (
            <li key={title.name} className="flex items-center gap-1.5">
              <i className={cn("size-3 rounded-full ring-1 ring-foreground/20", TONES[title.name])} />
              {t(title.name)} {title.wins}+
            </li>
          ))}
        </ul>
      </div>
      <div>
        <InkSheet key={picked} aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-3xl font-semibold">{t(picked)}</h2>
            <Badge variant="success">{t(titleFor(stat.wins).name)}</Badge>
          </div>
          <StatColumns
            items={[
              [t("Battles won"), stat.wins],
              [t("Players this week"), stat.players],
              [t("Weekly average"), stat.average ? stat.average.toFixed(1) : "0"],
            ]}
          />
          <Link href={`/challenges/new?opponent=${encodeURIComponent(picked)}`} className={buttonVariants({ variant: "accent", block: true })}>
            {t("Challenge a district")}
          </Link>
          <Link href={`/districts/${picked.toLowerCase()}`} className={buttonVariants({ variant: "ink", block: true })}>
            {t(picked)}
          </Link>
        </InkSheet>
      </div>
    </Split>
  );
}
