import { leader, MIN_PLAYERS, type Challenge } from "@/lib/challenge";
import { cn } from "@/lib/utils";
import { T } from "./t";

export function Versus() {
  return (
    <i aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full border-2 border-[#050505] bg-white font-hand text-lg font-bold text-[#050505] not-italic">
      VS
    </i>
  );
}

/** One half of a head to head. The side ahead is red. */
export const sideClass = (lead: boolean) =>
  cn("flex min-w-0 flex-col items-center gap-0.5 rounded-[18px] border-2 border-[#050505] px-2 py-4 text-center", lead ? "bg-[#A8070A] text-white" : "bg-white text-[#050505]");

/** Two districts side by side. */
export function FaceOff({ c, label, big }: { c: Challenge; label: string; big?: boolean }) {
  const ahead = leader(c);
  return (
    <div className="flex w-full flex-col gap-2 rounded-[28px] bg-card p-2">
      <div className="relative grid grid-cols-2 gap-2">
        {c.sides.map((s) => (
          <div key={s.district} className={sideClass(s.district === ahead)}>
            <b className="max-w-full truncate text-sm font-semibold">
              <T>{s.district}</T>
            </b>
            <strong className={cn("font-hand leading-none font-bold tabular-nums", big ? "text-6xl" : "text-5xl")}>{s.players ? s.average.toFixed(2) : "–"}</strong>
            <small className="text-xs opacity-70">
              <T vars={{ n: s.players }}>{s.players >= MIN_PLAYERS ? "{n} players" : "{n} of 5 players needed"}</T>
            </small>
            {s.district === ahead && <span className="sr-only">{c.final ? "Winner" : "Ahead"}</span>}
          </div>
        ))}
        <Versus />
      </div>
      <p className="flex flex-wrap items-center justify-between gap-x-3 px-2 pb-1 text-sm font-medium">
        <span>{/^\d+ days left$/.test(label) ? <T vars={{ n: parseInt(label) }}>{"{n} days left"}</T> : <T>{label}</T>}</span>
        <span className="text-muted-foreground">
          <T vars={{ n: c.days }}>{"{n}-day battle"}</T>
        </span>
      </p>
    </div>
  );
}
