import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <i className={cn("block h-4 animate-pulse rounded-full bg-foreground/10", className)} />;
}
