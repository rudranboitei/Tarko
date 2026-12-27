import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { rowClass } from "../sketch/screen";

type Stat = [label: ReactNode, value: ReactNode];

/** One white pill per number. */
export function StatColumns({ items, className }: { items: Stat[]; className?: string }) {
  return (
    <dl className={cn("flex flex-col gap-2", className)}>
      {items.map(([label, value], i) => (
        <div key={i} className={cn(rowClass, "bg-card")}>
          <dt className="min-w-0 flex-1">{label}</dt>
          <dd className="font-hand text-3xl font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export const StatTiles = StatColumns;
