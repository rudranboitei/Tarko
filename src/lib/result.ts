"use client";
import { useSyncExternalStore } from "react";
import { z } from "zod";

const Result = z.object({
  id: z.string(),
  score: z.number().int().min(0),
  total: z.number().int().positive(),
  seconds: z.number().int().min(0),
  marks: z.array(z.boolean()).optional(),
});
export type RoundResult = z.infer<typeof Result>;

const KEY = "kq-result";
let memory: string | null = null;

/** Practice results live in this tab only. Ranked results will come from the server. */
export function saveResult(result: RoundResult) {
  memory = JSON.stringify(result);
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {}
}

const read = () => {
  try {
    return sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
};

export function useResult(): RoundResult | null {
  const raw = useSyncExternalStore(() => () => {}, read, () => null);
  if (!raw) return null;
  try {
    return Result.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}
