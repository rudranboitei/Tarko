import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TICKS = 48;
/** Trig results are rounded so the server and the browser draw exactly the same markup. */
const at = (angle: number, radius: number) =>
  [100 + Math.sin(angle) * radius, 100 - Math.cos(angle) * radius].map((n) => Math.round(n * 100) / 100);

/**
 * A ring of ticks with a marker at `value` (0 to 1) and the reading in the middle.
 * Used for the countdown, the quiz clock, scores and accuracy. It takes the colour of the text around it.
 */
export function Dial({ value, children, className }: { value: number; children?: ReactNode; className?: string }) {
  const mark = Math.round(Math.min(1, Math.max(0, value)) * (TICKS - 1));
  return (
    <div className={cn("relative mx-auto grid aspect-square w-60 max-w-full place-items-center", className)}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 size-full stroke-current [stroke-linecap:round]">
        {Array.from({ length: TICKS }, (_, i) => {
          const far = Math.abs(i - mark);
          const angle = (i / TICKS) * Math.PI * 2;
          const inner = far === 0 ? 66 : far === 1 ? 72 : far === 2 ? 78 : 82;
          const [x1, y1] = at(angle, inner);
          const [x2, y2] = at(angle, 96);
          const look = far <= 1 ? "stroke-[4]" : far === 2 ? "stroke-2" : i < mark ? "stroke-[1.5] opacity-60" : "opacity-25";
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={look} />;
        })}
      </svg>
      <div className="relative flex flex-col items-center text-center">{children}</div>
    </div>
  );
}
