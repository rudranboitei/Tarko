import type { ReactNode } from "react";

/** A native fold-away card: works without JavaScript and search engines read what is inside. */
export function Disclosure({ summary, open, children }: { summary: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className="group rounded-3xl bg-card" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-3xl p-4 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-col gap-1">{summary}</span>
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/8 text-lg transition group-open:rotate-45 group-open:bg-primary group-open:text-primary-foreground">
          +
        </span>
      </summary>
      <div className="flex flex-col gap-2 px-4 pb-4">{children}</div>
    </details>
  );
}
