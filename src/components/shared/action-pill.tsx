import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Glyph } from "../icons";
import { Go } from "./go";

/** A black pill with a round arrow, for the two main things to do. */
export function ActionPill({ href, children, className, sound }: { href: string; children: ReactNode; className?: string; sound?: string }) {
  return (
    <Go
      href={href}
      data-sound={sound}
      className={cn(
        "flex min-h-14 flex-1 basis-36 items-center justify-between gap-2 rounded-full bg-primary p-1.5 pl-5 font-medium text-primary-foreground outline-none transition hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-card text-foreground">
        <Glyph name="arrow" />
      </span>
    </Go>
  );
}
