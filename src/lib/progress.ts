"use client";
import { useSyncExternalStore } from "react";

/** Guest progress, kept in this browser only. Never used for ranking. */
export type Progress = {
  done: number;
  right: number;
  rounds: number;
  days: string[];
  miss: number[];
};

const KEY = "kq-state";
const EMPTY: Progress = { done: 0, right: 0, rounds: 0, days: [], miss: [] };

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  if (cache) return cache;
  try {
    cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

export function updateProgress(change: (p: Progress) => Partial<Progress>) {
  cache = { ...read(), ...change(read()) };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: progress lasts until the tab closes.
  }
  listeners.forEach((l) => l());
}

export const resetProgress = () => updateProgress(() => EMPTY);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
