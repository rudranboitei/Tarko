"use client";
import { Dialog as Base } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Dialog = Base.Root;
export const DialogTitle = Base.Title;

export function DialogContent({ className, children, ...props }: ComponentProps<typeof Base.Popup>) {
  return (
    <Base.Portal>
      <Base.Backdrop className="fixed inset-0 z-60 bg-ink/60 backdrop-blur-sm" />
      <Base.Popup
        className={cn(
          "border-2 border-foreground fixed inset-x-3 bottom-3 z-60 mx-auto flex max-h-[85dvh] max-w-sm animate-rise flex-col items-center gap-3 overflow-y-auto rounded-4xl bg-background p-6 text-center outline-none sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 sm:animate-none",
          className as string,
        )}
        {...props}
      >
        {children}
      </Base.Popup>
    </Base.Portal>
  );
}
