"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useT } from "@/lib/i18n";
import { play } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { chipClass } from "./ui/chip";

export type Topic = "history" | "geography" | "culture" | "current-affairs";

/** Top, right, bottom, left. */
const SIDES: { id: Topic; label: string; x: number; y: number }[] = [
  { id: "history", label: "History", x: 0, y: -1 },
  { id: "geography", label: "Geography", x: 1, y: 0 },
  { id: "culture", label: "Culture", x: 0, y: 1 },
  { id: "current-affairs", label: "In the news", x: -1, y: 0 },
];

/** A soft closed shape whose edge is pulled towards the knob. */
function blob(kx: number, ky: number) {
  const points = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a);
    const y = Math.sin(a);
    const pull = Math.max(0, (x * kx + y * ky) / 62);
    const r = 66 + (i % 2 ? 7 : -3) + pull * pull * 34;
    return [150 + x * r, 150 + y * r] as const;
  });
  const n = points.length;
  const f = (v: number) => v.toFixed(1);
  return points.reduce((d, p1, i) => {
    const p0 = points[(i + n - 1) % n];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `${d} C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }, `M${f(points[0][0])} ${f(points[0][1])}`);
}

const REACH = 62;
/** Where each name sits, in the same order as `SIDES`. */
const PLACE = ["top-0 left-1/2 -translate-x-1/2", "top-1/2 right-0 -translate-y-1/2", "bottom-0 left-1/2 -translate-x-1/2", "top-1/2 left-0 -translate-y-1/2"];
const spot = (id: Topic | null) => {
  const side = SIDES.find((s) => s.id === id);
  return side ? { x: side.x * REACH, y: side.y * REACH } : { x: 0, y: 0 };
};

/** Pick a topic by dragging the knob towards it, or by tapping its name. */
export function TopicPad({ value, onChange }: { value: Topic | null; onChange: (topic: Topic) => void }) {
  const t = useT();
  const [knob, setKnob] = useState(() => spot(value));
  const [dragging, setDragging] = useState(false);
  const at = useRef(knob);
  const frame = useRef(0);

  const move = (next: { x: number; y: number }) => {
    at.current = next;
    setKnob(next);
  };

  // Glide to the chosen side.
  useEffect(() => {
    if (dragging) return;
    const to = spot(value);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame.current = requestAnimationFrame(() => move(to));
    } else {
      const step = () => {
        const x = at.current.x + (to.x - at.current.x) * 0.18;
        const y = at.current.y + (to.y - at.current.y) * 0.18;
        const done = Math.hypot(to.x - x, to.y - y) < 0.4;
        move(done ? to : { x, y });
        if (!done) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(frame.current);
  }, [value, dragging]);

  const nearest = (p: { x: number; y: number }) => SIDES.reduce((a, b) => (b.x * p.x + b.y * p.y > a.x * p.x + a.y * p.y ? b : a)).id;

  function follow(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    let x = ((e.clientX - box.left) / box.width) * 300 - 150;
    let y = ((e.clientY - box.top) / box.height) * 300 - 150;
    const length = Math.hypot(x, y);
    if (length > REACH) {
      x = (x / length) * REACH;
      y = (y / length) * REACH;
    }
    move({ x, y });
    const id = nearest({ x, y });
    if (length > 20 && id !== value) {
      onChange(id);
      play("select");
    }
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm" role="group" aria-label={t("Topics")}>
      <svg
        viewBox="0 0 300 300"
        aria-hidden="true"
        className="size-full cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          cancelAnimationFrame(frame.current);
          setDragging(true);
          follow(e);
        }}
        onPointerMove={(e) => dragging && follow(e)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <path d={blob(knob.x, knob.y)} className="fill-primary" />
        <circle cx={150 + knob.x} cy={150 + knob.y} r="21" className="fill-accent" />
        <circle cx={150 + knob.x} cy={150 + knob.y} r="2.5" className="fill-foreground" />
      </svg>
      {SIDES.map((s, i) => (
        <button key={s.id} type="button" className={cn(chipClass, "absolute bg-card", PLACE[i])} data-sound="select" aria-pressed={value === s.id} onClick={() => onChange(s.id)}>
          {t(s.label)}
        </button>
      ))}
    </div>
  );
}
