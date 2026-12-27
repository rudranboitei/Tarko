import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A round icon, a title with a line under it, and a value on the right. */
export function ListRow(props: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; value?: ReactNode; note?: ReactNode; className?: string }) {
  return (
    <span className={cn("flex w-full min-w-0 items-center gap-3 text-left", props.className)}>
      {props.icon && <span className="grid size-11 shrink-0 place-items-center rounded-full bg-current/10">{props.icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{props.title}</span>
        {props.sub && <span className="truncate text-sm opacity-60">{props.sub}</span>}
      </span>
      {(props.value || props.note) && (
        <span className="flex shrink-0 flex-col items-end">
          <span className="font-semibold tabular-nums">{props.value}</span>
          <span className="text-xs opacity-60">{props.note}</span>
        </span>
      )}
    </span>
  );
}
