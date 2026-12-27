"use client";
import { Tabs as Base } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { chipClass, chipRow } from "./chip";

export const Tabs = Base.Root;
export const TabsContent = Base.Panel;

export function TabsList({ className, ...props }: ComponentProps<typeof Base.List>) {
  return <Base.List className={cn(chipRow, className as string)} {...props} />;
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof Base.Tab>) {
  return <Base.Tab className={cn(chipClass, "flex-auto px-3", className as string)} {...props} />;
}
