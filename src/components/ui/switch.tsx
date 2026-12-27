"use client";
import { Switch as Base } from "@base-ui/react/switch";
import type { ComponentProps } from "react";

export function Switch(props: ComponentProps<typeof Base.Root>) {
  return (
    <Base.Root
      className="flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-foreground/20 p-1 outline-none transition focus-visible:ring-3 focus-visible:ring-ring data-checked:bg-primary data-disabled:opacity-50"
      {...props}
    >
      <Base.Thumb className="size-5 rounded-full bg-card shadow-sm transition data-checked:translate-x-5" />
    </Base.Root>
  );
}
