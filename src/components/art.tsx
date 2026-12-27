import { cn } from "@/lib/utils";

/** Fine line drawings and small celebrations. All original inline SVG, coloured by the text around them. */
const STICKERS = {
  star: <path d="m32 8 7 16 17 2-13 12 4 17-15-9-15 9 4-17L8 26l17-2z" />,
  flame: <path d="M33 6c2 12 16 17 16 34 0 11-7 18-17 18s-17-7-17-17c0-9 6-14 8-21 4 3 5 7 5 10 5-6 6-14 5-24zM32 36c2 7 8 8 8 14a8 8 0 0 1-16 0c0-5 5-8 8-14z" />,
  trophy: <path d="M19 9h26v17c0 9-5 15-13 15s-13-6-13-15zM19 14h-9c0 10 5 14 11 14M45 14h9c0 10-5 14-11 14M32 41v13M22 55h20" />,
  bulb: <path d="M32 7c11 0 18 7 18 17 0 8-6 11-8 19H22c-2-8-8-11-8-19C14 14 21 7 32 7zM24 50h16M27 57h10" />,
  bolt: <path d="M36 6 14 36h15l-3 22 25-34H36z" />,
  swords: <path d="M10 9h9l30 32-7 7L10 18zM54 9h-9L15 41l7 7 32-30zM12 42l12 12M52 42 40 54M18 48 9 57M46 48l9 9" />,
  temple: <path d="M32 13c8 6 11 16 11 32H21c0-16 3-26 11-32zM26 7h12M32 7v6M13 45h38M9 53h46M28 45v-9a4 4 0 0 1 8 0v9" />,
  bubble: <path d="M10 11h44v32H30L17 55l3-12H10zM26 22c2-7 13-6 13 1 0 5-6 4-6 9M33 37v.5" />,
};

export type StickerName = keyof typeof STICKERS;

export function Sticker({ name, className = "" }: { name: StickerName; className?: string }) {
  return (
    <svg className={cn("size-8 shrink-0", className)} viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      {STICKERS[name]}
    </svg>
  );
}

export function Crown({ className = "" }: { className?: string }) {
  return (
    <svg className={cn("h-6 w-9 shrink-0 text-foreground", className)} viewBox="0 0 80 56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M14 44 8 16l19 13L40 8l13 21 19-13-6 28zM15 51h50" />
    </svg>
  );
}

const COLORS = ["bg-primary", "bg-card", "bg-success", "bg-gold", "bg-nav", "bg-destructive"];

/** One burst of confetti. Positions come from the index, so server and browser agree. */
export function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-70 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          className={cn("absolute -top-4 h-3 w-2 animate-fall rounded-xs opacity-0", COLORS[i % COLORS.length])}
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.07}s`, animationDuration: `${1.5 + (i % 5) * 0.25}s` }}
        />
      ))}
    </div>
  );
}
