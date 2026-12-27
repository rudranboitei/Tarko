"use client";
import { useCallback, useSyncExternalStore } from "react";
import { DICTIONARY } from "./odia";

export type Lang = "en" | "or";
const KEY = "tk-lang";
const listeners = new Set<() => void>();
let memory: Lang | null = null;

const read = (): Lang => {
  try {
    return localStorage.getItem(KEY) === "or" ? "or" : "en";
  } catch {
    return memory ?? "en";
  }
};

export function setLang(lang: Lang) {
  memory = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

export const useLang = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    read,
    (): Lang => "en",
  );

/** `t("{n} days left", { n: 3 })`. English is the key, so a missing translation still reads well. */
export function useT() {
  const lang = useLang();
  return useCallback(
    (text: string, vars?: Record<string, string | number>) => {
      const base = lang === "or" ? (DICTIONARY[text] ?? text) : text;
      return vars ? base.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all)) : base;
    },
    [lang],
  );
}
