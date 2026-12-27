"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useT } from "@/lib/i18n";
import { play } from "@/lib/sound";
import type { DailyState } from "@/lib/server/daily";
import type { AnswerResult } from "@/lib/types";
import { QuestionScreen, remember, type Picked } from "./question-screen";
import type { Timer } from "./quiz-timer";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

type Shown = DailyState & { timer?: Timer };

/** Ranked play. Score, progress and the clock always come from the server. */
export function DailyPlayer({ resume, rival }: { resume: boolean; rival?: string }) {
  const router = useRouter();
  const t = useT();
  const [shown, setShown] = useState<Shown | null>(null);
  const [upcoming, setUpcoming] = useState<DailyState | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [error, setError] = useState("");
  const [leaving, startLeaving] = useTransition();
  // Refs, because a tap and the end of the timer can arrive before React re-renders.
  const sending = useRef(false);
  const tapped = useRef("");
  const current = useRef<number | null>(null);

  async function post<T>(url: string, body?: unknown): Promise<T> {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    if (!response?.ok || !data) throw new Error(data?.error ?? "Something went wrong. Try again.");
    return data as T;
  }

  function clear() {
    sending.current = false;
    tapped.current = "";
    current.current = null;
    setPicked(null);
    setUpcoming(null);
    setPending(null);
    setExpired(false);
    setError("");
  }

  const show = (state: DailyState) => {
    if (state.finished) {
      play("finish");
      startLeaving(() => router.push(rival ? `/duel/${rival}?vs=${state.attemptId}` : `/results/${state.attemptId}`));
      return;
    }
    clear();
    current.current = state.question?.id ?? null;
    const { secondsLeft, limit } = state;
    setShown({
      ...state,
      timer:
        secondsLeft === undefined || !limit
          ? undefined
          : { left: secondsLeft, limit, deadline: performance.now() + secondsLeft * 1000 },
    });
  };

  /** Starts the quiz, and fetches each following question. */
  async function load(url: string, body?: unknown) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const state = await post<DailyState>(url, body);
      sending.current = false;
      show(state);
    } catch (e) {
      sending.current = false;
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function pick(choice: string) {
    if (!shown?.question || sending.current || picked) return;
    const questionId = shown.question.id;
    sending.current = true;
    tapped.current = choice;
    setPending(choice);
    setError("");
    try {
      const { result, state } = await post<{ result: AnswerResult; state: DailyState }>("/api/daily/answer", {
        attemptId: shown.attemptId,
        questionId,
        choice,
      });
      // The player left the quiz while this was on its way.
      if (current.current !== questionId) return;
      setPicked({ choice, result });
      setUpcoming(state);
      setMarks((m) => [...m, result.correct]);
      remember(questionId, result.correct);
    } catch (e) {
      if (current.current === questionId) setError((e as Error).message);
    } finally {
      if (current.current === questionId) {
        sending.current = false;
        setPending(null);
      }
    }
  }

  function next() {
    if (!upcoming) return;
    // The last question, or a database without the timer, already sent everything needed.
    if (upcoming.finished || upcoming.question) show(upcoming);
    else void load("/api/daily/next", { attemptId: upcoming.attemptId });
  }

  function exit() {
    clear();
    setShown(null);
    setMarks([]);
    router.refresh();
  }

  if (!shown?.question) {
    return (
      <>
        <Button variant="accent" size="lg" block data-sound="start" disabled={busy || leaving} onClick={() => load("/api/daily/start")}>
          {(busy || leaving) && <Spinner />}
          {t(busy || leaving ? "Loading…" : resume ? "Resume quiz" : "Start quiz")}
        </Button>
        {error && <Alert variant="error">{t(error)}</Alert>}
      </>
    );
  }

  return (
    <QuestionScreen
      exitHref="/daily"
      onExit={exit}
      question={shown.question}
      index={shown.index}
      total={shown.total}
      marks={marks}
      picked={picked}
      pending={pending}
      error={error}
      timer={shown.timer}
      expired={expired}
      onExpire={(selected) => {
        setExpired(true);
        // Send what was checked, or else what is in the box; the server decides whether it was in time.
        void pick(tapped.current || selected);
      }}
      onRetry={() => void pick(tapped.current)}
      nextLabel={upcoming?.finished ? "See score" : "Next question"}
      leaving={leaving || busy}
      onPick={pick}
      onNext={next}
    />
  );
}
