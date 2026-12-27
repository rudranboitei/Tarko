"use client";
import { setLang, useLang, useT } from "@/lib/i18n";

/** Translated text, usable from server components. */
export function T({ children, vars }: { children: string; vars?: Record<string, string | number> }) {
  return useT()(children, vars);
}

const roundButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-[#050505] bg-[#ffffff] text-[#050505] outline-none transition active:scale-95 focus-visible:ring-3 focus-visible:ring-ring";

export function LangToggle() {
  const lang = useLang();
  return (
    <button
      type="button"
      className={roundButton}
      data-sound="select"
      aria-label={lang === "en" ? "ଓଡ଼ିଆରେ ଦେଖନ୍ତୁ" : "Switch to English"}
      onClick={() => setLang(lang === "en" ? "or" : "en")}
    >
      {lang === "en" ? (
        <span aria-hidden="true" className="font-sans text-[17px] leading-none font-bold">
          ଓ
        </span>
      ) : (
        <span aria-hidden="true" className="text-[14px] leading-none font-semibold">
          En
        </span>
      )}
    </button>
  );
}
