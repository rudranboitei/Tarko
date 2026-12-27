"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AnswerResult, PublicQuestion } from "@/lib/types";
import { useLang, useT } from "@/lib/i18n";
import { updateProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { Pending } from "./pending";
import { QuizTimer, type Timer } from "./quiz-timer";
import { Doodle } from "./sketch/doodle";
import { Spinner } from "./ui/spinner";

export type Picked = { choice: string; result: AnswerResult };

type Props = {
  question: PublicQuestion;
  index: number;
  total: number;
  marks: boolean[];
  picked: Picked | null;
  /** The option being checked. Empty means the time ran out; null means nothing is being sent. */
  pending: string | null;
  error: string;
  /** Ranked quiz only. Practice has no clock. */
  timer?: Timer;
  expired?: boolean;
  /** Called with whatever is in the answer box, which may not have been checked yet. */
  onExpire?: (selected: string) => void;
  onRetry?: () => void;
  /** Closes a quiz that lives on the same page as `exitHref`, where a link would do nothing. */
  onExit?: () => void;
  nextLabel: string;
  exitHref: string;
  leaving: boolean;
  onPick: (choice: string) => void;
  onNext: () => void;
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

const closeClass =
  "grid size-11 shrink-0 place-items-center rounded-full text-[#050505] outline-none focus-visible:ring-3 focus-visible:ring-ring";

const actionClass =
  "flex h-14 w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full border-2 px-4 font-hand text-[34px] leading-none font-bold tracking-[1.5px] uppercase outline-none transition active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-white disabled:cursor-default [@media(max-height:720px)]:h-[50px]";

/** Tap an answer to put it in the box, then press Check answer. */
export function QuestionScreen(props: Props) {
  const { question: q, picked, pending, index, total, timer, marks } = props;
  const [choice, setChoice] = useState<{ id: number; option: string } | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const selected = choice?.id === q.id ? choice.option : null;
  const sending = pending !== null;
  const locked = sending || !!picked || !!props.expired;
  const t = useT();
  const lang = useLang();
  const odia = lang === "or" ? q.odia : undefined;
  const word = (option: string) => odia?.options[option] ?? option;
  const resultText = picked ? (lang === "or" && picked.result.odia ? picked.result.odia : picked.result) : null;

  const select = (option: string) => {
    if (locked) return;
    setChoice((current) => (current?.id === q.id && current.option === option ? null : { id: q.id, option }));
  };
  const check = () => {
    if (!locked && selected) props.onPick(selected);
  };

  // Keyboard: 1-4 chooses, Enter checks and then moves on.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const option = q.options[["1", "2", "3", "4"].indexOf(e.key)];
      if (option) return select(option);
      if (e.key !== "Enter" || (e.target as HTMLElement).closest("a,button")) return;
      if (picked) {
        if (!props.leaving) props.onNext();
      } else check();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!picked) return;
    play(picked.result.correct ? "correct" : "wrong");
    if (!picked.result.correct) navigator.vibrate?.(120);
  }, [picked]);

  // A new question starts at the top, even after a long explanation was scrolled.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [q.id]);

  const segment = (i: number) => {
    if (i < marks.length) return marks[i] ? "right" : "wrong";
    if (i === index) return picked ? (picked.result.correct ? "right" : "wrong") : "current";
    return "todo";
  };

  const closeIcon = (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5" />
    </svg>
  );

  const whiteAction = "border-white bg-[#ffffff] text-[#050505]";
  const mutedAction = "border-[#3d3d3d] bg-transparent text-[#6b6b6b]";

  return (
    <main ref={mainRef} className="fixed inset-0 z-50 overflow-y-auto">
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-white text-[#050505]">
        <section className="flex shrink-0 flex-col items-center bg-white px-5 pt-[max(env(safe-area-inset-top),0.875rem)] pb-3 text-center text-[#050505] [@media(max-height:720px)]:pt-[max(env(safe-area-inset-top),0.625rem)] [@media(max-height:720px)]:pb-2">
          <div className="flex w-full items-center gap-3">
            {props.onExit ? (
              <button type="button" className={closeClass} aria-label={t("Close")} data-sound="back" onClick={props.onExit}>
                {closeIcon}
              </button>
            ) : (
              <Link href={props.exitHref} className={closeClass} aria-label={t("Close")} data-sound="back">
                {closeIcon}
                <Pending />
              </Link>
            )}

            <div
              className={cn("flex h-[14px] flex-1 items-stretch", total > 10 ? "gap-0.5" : "gap-1")}
              role="progressbar"
              aria-label={t("Progress")}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={index + (picked ? 1 : 0)}
            >
              {Array.from({ length: total }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex-1 rounded-full",
                    segment(i) === "right" && "bg-[#17883c]",
                    segment(i) === "wrong" && "bg-[#b01d1d]",
                    segment(i) === "current" && "border-2 border-[#050505] bg-white",
                    segment(i) === "todo" && "bg-[#ebebeb]",
                  )}
                />
              ))}
            </div>

            <span className="min-w-12 shrink-0 text-right font-hand text-[30px] leading-none font-bold tracking-[0.5px] tabular-nums">
              {index + 1}/{total}
            </span>
          </div>

          {timer && (
            <div className="mt-2 flex w-full justify-end [@media(max-height:720px)]:mt-1.5">
              <QuizTimer key={q.id} timer={timer} stopped={sending || !!picked} onExpire={() => props.onExpire?.(selected ?? "")} />
            </div>
          )}

          <Doodle name={q.art} width={88} className="mt-2 shrink-0 [@media(max-height:720px)]:hidden" />

          <h2
            className={cn(
              "mt-2 w-full px-1 text-left font-sans font-bold tracking-[-0.01em] text-[#050505] [@media(max-height:720px)]:mt-1.5",
              lang === "or"
                ? "text-[22px] leading-[1.35] [@media(max-height:720px)]:text-[20px] [@media(max-height:720px)]:leading-[1.3]"
                : "text-[26px] leading-[1.24] [@media(max-height:720px)]:text-[24px] [@media(max-height:720px)]:leading-[1.2]",
            )}
          >
            {odia?.question ?? q.question}
          </h2>
        </section>

        <section data-sheet className="flex min-h-0 flex-1 flex-col bg-[#050505] px-4 pt-3 text-white [@media(max-height:720px)]:pt-2.5">
          <div className="flex shrink-0 flex-col gap-2 [@media(max-height:720px)]:gap-1.5">
            {q.options.map((option, i) => {
              const isCorrect = !!picked && option === picked.result.answer;
              const isWrongPick = !!picked && option === picked.choice && !picked.result.correct;
              const isSelected = !picked && selected === option;
              const dimmed = !!picked && !isCorrect && !isWrongPick;

              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={picked ? undefined : selected === option}
                  disabled={locked}
                  data-sound="lock"
                  onClick={() => select(option)}
                  className={cn(
                    "flex min-h-[46px] w-full shrink-0 cursor-pointer items-center gap-3 rounded-full border-2 py-1.5 pr-4 pl-2 text-left outline-none transition focus-visible:ring-3 focus-visible:ring-white disabled:cursor-default [@media(max-height:720px)]:min-h-[42px] [@media(max-height:720px)]:py-1",
                    !picked && !isSelected && "border-transparent bg-white text-[#050505] active:scale-[0.99]",
                    !picked && isSelected && "border-white bg-[#050505] text-white",
                    isCorrect && "border-transparent bg-[#17883c] text-white",
                    isWrongPick && "border-transparent bg-[#b01d1d] text-white",
                    dimmed && "border-[#3b3b3b] bg-[#050505] text-[#9c9c9c]",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full text-base leading-none font-bold",
                      !picked && !isSelected && "bg-[#050505] text-white",
                      !picked && isSelected && "bg-[#ffffff] text-[#050505]",
                      isCorrect && "bg-[#ffffff] text-[#17883c]",
                      isWrongPick && "bg-[#ffffff] text-[#b01d1d]",
                      dimmed && "bg-[#2b2b2b] text-[#8c8c8c]",
                    )}
                  >
                    {isCorrect ? <CheckIcon /> : isWrongPick ? <CrossIcon /> : LETTERS[i]}
                  </span>

                  <span className="min-w-0 flex-1 text-[17px] leading-[1.2] font-medium tracking-[-0.01em]">{word(option)}</span>

                  {isCorrect && <span className="shrink-0 text-sm leading-none font-bold">{t("Right answer")}</span>}
                  {isWrongPick && <span className="shrink-0 text-sm leading-none font-bold">{t("Your pick")}</span>}
                </button>
              );
            })}
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-2 py-3 text-center [@media(max-height:720px)]:py-1.5">
            <div className="flex w-full max-w-[340px] flex-col items-center gap-2 [@media(max-height:720px)]:gap-1.5">
              {picked ? (
                <>
                  <p
                    className={cn(
                      "font-hand text-[34px] leading-none font-bold tracking-[1.5px] uppercase [@media(max-height:720px)]:text-[30px]",
                      picked.result.correct ? "text-[#2db55d]" : "text-[#ef5a5a]",
                    )}
                  >
                    {picked.result.correct
                      ? `${t("Correct!")} +1`
                      : picked.result.timedOut
                        ? t("Time’s up!")
                        : t("Not quite")}
                  </p>
                  <p className="text-[15px] leading-[1.4] font-normal text-[#a6a6a6] text-balance [@media(max-height:720px)]:text-sm [@media(max-height:720px)]:leading-[1.35]">
                    {resultText?.explanation}
                  </p>
                  {picked.result.source && (
                    <a
                      href={picked.result.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs leading-none font-semibold tracking-wide text-white/90 outline-none transition hover:border-white/50 hover:text-white focus-visible:ring-3 focus-visible:ring-white [@media(max-height:720px)]:py-1"
                    >
                      {t("Read source")}
                      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 17 17 7M9 7h8v8" />
                      </svg>
                    </a>
                  )}
                </>
              ) : (
                <p className="font-hand text-[34px] leading-none font-bold tracking-[1.5px] text-[#8a8a8a] uppercase [@media(max-height:720px)]:text-[30px]">
                  {props.expired ? t("Time’s up!") : t("Pick one answer")}
                </p>
              )}
            </div>
          </div>

          <div className="sticky bottom-0 z-10 -mx-4 mt-3 bg-[#050505] px-4 pt-1 pb-[max(env(safe-area-inset-bottom),1rem)] [@media(max-height:720px)]:mt-2 [@media(max-height:720px)]:pt-0 [@media(max-height:720px)]:pb-[max(env(safe-area-inset-bottom),0.75rem)]">
            {props.error && (
              <p role="alert" className="pb-2 text-center text-sm text-white">
                {t(props.error)}
              </p>
            )}

            {picked ? (
              <button type="button" className={cn(actionClass, whiteAction)} disabled={props.leaving} onClick={props.onNext}>
                {props.leaving && <Spinner />}
                {t(props.nextLabel)}
              </button>
            ) : props.expired && props.error && props.onRetry ? (
              <button type="button" className={cn(actionClass, whiteAction)} disabled={sending} onClick={props.onRetry}>
                {sending && <Spinner />}
                {t("Try again")}
              </button>
            ) : (
              <button
                type="button"
                className={cn(actionClass, selected ? whiteAction : mutedAction)}
                disabled={locked || !selected}
                onClick={check}
              >
                {sending && <Spinner />}
                {t("Check answer")}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5.5 12.5 4.5 4.5 8.5-9" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M6.5 6.5 17.5 17.5M17.5 6.5l-11 11" />
    </svg>
  );
}

export const remember = (id: number, correct: boolean) =>
  updateProgress((p) => ({
    done: p.done + 1,
    right: p.right + (correct ? 1 : 0),
    miss: correct ? p.miss.filter((x) => x !== id) : [...p.miss.filter((x) => x !== id), id],
  }));
