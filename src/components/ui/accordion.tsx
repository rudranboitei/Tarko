"use client";
import { Accordion as Base } from "@base-ui/react/accordion";
import type { ReactNode } from "react";

export const Accordion = ({ children }: { children: ReactNode }) => <Base.Root className="flex flex-col gap-2">{children}</Base.Root>;

export function AccordionItem({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <Base.Item className="border-2 border-foreground rounded-3xl bg-card">
      <Base.Header>
        <Base.Trigger className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl p-4 text-left font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring">
          {title}
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/8 text-lg transition group-data-panel-open:rotate-45 group-data-panel-open:bg-primary group-data-panel-open:text-primary-foreground">
            +
          </span>
        </Base.Trigger>
      </Base.Header>
      {/* Kept in the page while closed, so search engines can read the answers. */}
      <Base.Panel keepMounted>
        <div className="px-4 pb-4 text-muted-foreground">{children}</div>
      </Base.Panel>
    </Base.Item>
  );
}
