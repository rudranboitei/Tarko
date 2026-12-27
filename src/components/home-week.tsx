"use client";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import type { WeekDay } from "@/lib/streak";
import { cn } from "@/lib/utils";

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1.7 5.2 4 7.6 8.3 2.7" />
    </svg>
  );
}

/** The week strip on the home card: ranked days for signed-in players, practice days for guests. */
export function HomeWeek({ week, days }: { week: WeekDay[]; days: string[] | null }) {
  const t = useT();
  const local = useProgress();
  const played = new Set(days ?? local.days);
  return (
    <div className="mt-3 flex items-start justify-between" role="group" aria-label={t("This week")}>
      {week.map((d) => {
        const done = played.has(d.day);
        return (
          <div key={d.day} className="flex w-9 flex-col items-center gap-[5px]">
            <span
              className={cn(
                "grid size-9 place-items-center rounded-full",
                done ? "bg-[#1b7f3b] text-white" : "bg-[#222222] text-transparent",
                d.today && "ring-2 ring-white ring-inset",
              )}
              aria-label={`${d.day}${d.today ? ` · ${t("Today")}` : ""}`}
            >
              <Check />
            </span>
            <span aria-hidden="true" className="relative top-px text-[11px] leading-none font-semibold text-[#a6a6a6]">
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
