"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type Timer = {
  /** `performance.now()` value at which the time runs out. */
  deadline: number;
  /** Seconds that were left when the question arrived, and the full limit. */
  left: number;
  limit: number;
};

const WARN = 5;

/**
 * The countdown on a ranked question, read from the deadline so it stays right after the tab was in the background.
 * The server has the final say on whether an answer was in time.
 */
export function QuizTimer({ timer, stopped, onExpire }: { timer: Timer; stopped: boolean; onExpire: () => void }) {
  const t = useT();
  const [remaining, setRemaining] = useState(timer.left);
  const seconds = Math.ceil(remaining);
  const expired = useRef(false);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    if (stopped) return;
    const tick = () => {
      const left = Math.max(0, (timer.deadline - performance.now()) / 1000);
      setRemaining(left);
      if (left === 0 && !expired.current) {
        expired.current = true;
        expire.current();
      }
    };
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [timer.deadline, stopped]);

  return (
    <div
      className={cn(
        "grid size-[50px] shrink-0 place-items-center justify-self-end rounded-full border-[4px] border-[#050505] font-sans text-xl leading-none font-bold tabular-nums",
        seconds <= WARN && "border-[#A8070A] text-[#A8070A]",
      )}
    >
      <span aria-hidden="true">{seconds}</span>
      {/* Spoken once when time gets short, not every second. */}
      <span className="sr-only" role="status">
        {!stopped && seconds <= WARN && seconds > 0 ? t("{n} seconds left", { n: WARN }) : ""}
      </span>
    </div>
  );
}
