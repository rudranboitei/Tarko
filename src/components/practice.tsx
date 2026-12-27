"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { ROUNDS } from "@/lib/rounds";
import { cn } from "@/lib/utils";
import { Shell } from "./shared/page";
import { bigButton, rowClass } from "./sketch/screen";

const ROUND_IDS = ["history", "geography", "culture", "current-affairs", "easy", "medium", "hard"] as const;
type Round = (typeof ROUND_IDS)[number];

export function PracticeView({ counts }: { counts: Record<"history" | "geography" | "culture" | "current-affairs", number> }) {
  const t = useT();
  const { miss } = useProgress();
  const [round, setRound] = useState<Round>("history");
  return (
    <Shell title="Practice" sub="Pick a round. No timer, no sign-in.">
      <div className="flex flex-col gap-2">
        {ROUND_IDS.map((id) => (
          <button key={id} type="button" className={cn(rowClass, "cursor-pointer text-left aria-pressed:bg-[#A8070A] aria-pressed:text-white")} aria-pressed={round === id} data-sound="select" onClick={() => setRound(id)}>
            <span className="flex-1">{t(ROUNDS[id].title)}</span>
            {id in counts && <b className="tabular-nums">{counts[id as keyof typeof counts]}</b>}
          </button>
        ))}
        <Link href="/quiz/mistakes" className={rowClass}>
          <span className="flex-1">{t("Retry your mistakes")}</span>
          <b className="tabular-nums">{miss.length}</b>
        </Link>
      </div>
      <Link href={`/quiz/${round}`} className={bigButton} data-sound="start">
        {t("Start")}
      </Link>
    </Shell>
  );
}
