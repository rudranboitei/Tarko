"use client";
import { useEffect, type ReactNode } from "react";
import { play } from "@/lib/sound";
import { rowClass } from "./sketch/screen";

/** The big celebration at the end of a quiz. */
export function ScoreCard(props: { score: number; total: number; line: string; stats: [string, ReactNode][]; cheer: boolean }) {
  useEffect(() => {
    if (props.cheer) play("finish");
  }, [props.cheer]);
  return (
    <>
      <div className="animate-rise rounded-[26px] border border-[#999] py-6 text-center">
        <strong className="font-hand text-[96px] leading-none font-bold tabular-nums">
          {props.score}/{props.total}
        </strong>
        <p className="text-base">{props.line}</p>
      </div>
      <ol className="flex flex-col gap-2">
        {props.stats.map(([label, value]) => (
          <li key={label} className={rowClass}>
            <span className="flex-1">{label}</span>
            <b className="tabular-nums">{value}</b>
          </li>
        ))}
      </ol>
    </>
  );
}
