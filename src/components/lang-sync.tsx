"use client";
import { useEffect } from "react";
import { useLang } from "@/lib/i18n";

/** Keeps <html lang> in step with the saved choice. */
export function LangSync() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}
