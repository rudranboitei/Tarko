import { cn } from "@/lib/utils";

/** One choice in a row of pills. Selected through `aria-pressed`, `aria-current="page"` or Base UI's `data-active`. */
export const chipClass =
  "border border-[#999] inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition hover:bg-foreground/15 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground data-active:bg-primary data-active:text-primary-foreground";

export const chipRow = "flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]";

export function ChipRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" className={cn(chipRow, className)} {...props} />;
}
