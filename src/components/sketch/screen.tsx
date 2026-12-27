import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Every screen: a white top with the heading, then a black sheet with what you can do. */
export function Screen({ top, children, className, ...props }: { top: ReactNode; children: ReactNode } & ComponentProps<"main">) {
  return (
    <main className={cn("mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-white text-[#050505]", className)} {...props}>
      <div className="flex flex-col items-center gap-3 px-6 pt-[max(env(safe-area-inset-top),1.75rem)] text-center">{top}</div>
      <div data-sheet className="flex flex-1 flex-col gap-5 bg-[#050505] px-4 pt-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
        {children}
      </div>
    </main>
  );
}

export function Title({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("font-hand text-[56px] leading-none font-bold tracking-[4px] text-balance uppercase", className)} {...props} />;
}

export const closeClass = "grid size-11 shrink-0 place-items-center rounded-full text-[28px] leading-none outline-none focus-visible:ring-3 focus-visible:ring-ring";

/** Close on the left, anything else on the right. */
export function TopBar({ href = "/", children }: { href?: string | null; children?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 self-stretch">
      {href ? (
        <Link href={href} className={closeClass} aria-label="Close" data-sound="back">
          ×
        </Link>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

/** The wide button at the bottom of a sheet. */
export const bigButton =
  "mt-auto flex h-16 w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-[28px] bg-white font-hand text-[32px] font-bold tracking-[3px] text-[#050505] uppercase outline-none transition active:scale-98 focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40";

export const sheetPill =
  "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-3xl bg-white px-[22px] text-base text-[#050505] outline-none transition active:scale-97 focus-visible:ring-3 focus-visible:ring-ring";

export const rowClass = "flex min-h-14 w-full items-center gap-3.5 rounded-[28px] bg-white px-5 py-2 text-[#050505]";
