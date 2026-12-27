import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Go } from "./go";

export function LinkGrid({ className, ...props }: ComponentProps<"nav">) {
  return <nav className={cn("grid grid-cols-2 gap-2", className)} {...props} />;
}

export function LinkTile({ className, ...props }: ComponentProps<typeof Go>) {
  return (
    <Go
      className={cn(
        "border-2 border-foreground flex min-w-0 flex-col items-start justify-center rounded-3xl bg-card p-4 font-semibold outline-none transition hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}
