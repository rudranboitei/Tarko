"use client";
import { useEffect } from "react";
import { play, setMuted, useMuted, type SoundName } from "@/lib/sound";

/**
 * One listener gives every control in the app its sound.
 * `data-sound="name"` picks a different one; `data-sound="none"` keeps it silent.
 */
export function SoundFX() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      // A click on a label is forwarded to its input; count it once.
      if (target.matches("input") && target.closest("label")) return;
      const el = target.closest<HTMLElement>("a, button, summary, label, select, input[type=radio], input[type=checkbox]");
      if (!el || (el as HTMLButtonElement).disabled || el.tagName === "SELECT") return;
      if (el.tagName === "LABEL" && !el.querySelector("input[type=radio], input[type=checkbox], input[type=file]")) return;
      const sound = el.dataset.sound ?? (el.tagName === "A" ? "nav" : el.getAttribute("role") === "tab" ? "select" : "tap");
      if (sound !== "none") play(sound as SoundName);
    };
    const change = (event: Event) => {
      if ((event.target as Element).tagName === "SELECT") play("select");
    };
    document.addEventListener("click", click, true);
    document.addEventListener("change", change, true);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("change", change, true);
    };
  }, []);
  return null;
}

export function SoundToggle() {
  const off = useMuted();
  return (
    <button
      type="button"
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-[#050505] bg-[#ffffff] text-[#050505] outline-none transition active:scale-95 focus-visible:ring-3 focus-visible:ring-ring"
      data-sound="none"
      aria-pressed={!off}
      aria-label="Sound"
      onClick={() => setMuted(!off)}
    >
      <svg aria-hidden="true" viewBox="0 0 22 18" className="h-[15px] w-[19px] translate-x-px" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 6.2h3.2L10.2 2v14L5.2 11.8H2z" />
        {off ? <path d="m14 6 5 5m0-5-5 5" /> : <path d="M13.4 6.4c1.4 1.3 1.4 3.9 0 5.2M16.4 4c2.8 2.6 2.8 7.4 0 10" />}
      </svg>
    </button>
  );
}
