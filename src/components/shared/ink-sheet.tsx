import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** An outlined panel on the black half of a screen. */
export function InkSheet({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("flex flex-col gap-4 rounded-[26px] border border-[#999] p-4 text-white", className)} {...props} />;
}

export function Eyebrow({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("font-hand text-2xl font-bold tracking-[2px] uppercase", className)} {...props} />;
}
