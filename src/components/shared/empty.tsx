import type { ReactNode } from "react";
import type { Mood } from "@/lib/brand";
import { T } from "../t";

export function Empty(props: { mood?: Mood; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[28px] border border-[#999] px-4 py-6 text-center">
      <h2 className="font-hand text-2xl font-bold tracking-wide uppercase">
        <T>{props.title}</T>
      </h2>
      {props.text && (
        <p className="text-sm opacity-65">
          <T>{props.text}</T>
        </p>
      )}
      {props.children}
    </div>
  );
}
