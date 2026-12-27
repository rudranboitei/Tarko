"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { updateProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import { saveResult } from "@/lib/result";
import type { RoundId } from "@/lib/rounds";
import type { AnswerResult, PublicQuestion } from "@/lib/types";
import { QuestionScreen, remember, type Picked } from "./question-screen";
import { QuizSkeleton } from "./skeletons";
import { Shell } from "./shared/page";
import { Button, buttonVariants } from "./ui/button";

export function QuizPlayer({ id }: { id: RoundId }) {
  const router = useRouter();
  const [questions, setQuestions] = useState<PublicQuestion[] | null>(null);
  const [n, setN] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const began = useRef(0);
  const [leaving, startLeaving] = useTransition();

  useEffect(() => {
    const controller = new AbortController();
    let query = "";
    if (id === "mistakes") {
      try {
        query = `?ids=${(JSON.parse(localStorage.getItem("kq-state") ?? "{}").miss ?? []).slice(-500).join(",")}`;
      } catch {}
    }
    fetch(`/api/rounds/${id}${query}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((data: { questions: PublicQuestion[] }) => {
        began.current = Date.now();
        setQuestions(data.questions);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load the questions.");
      });
    return () => controller.abort();
  }, [id, attempt]);

  if (!questions) {
    if (!error) return <QuizSkeleton />;
    return (
      <Shell title="Quiz did not load" sub={error} back="/practice">
        <Button block onClick={() => (setError(""), setAttempt((a) => a + 1))}>
          Try again
        </Button>
      </Shell>
    );
  }

  if (!questions.length) {
    return (
      <Shell
        title={id === "mistakes" ? "No mistakes yet" : "No questions right now"}
        sub={id === "mistakes" ? "Questions you miss will wait here for revision." : "Today’s ranked questions are held back. Try another round."}
        back="/practice"
      >
        <Link href="/practice" className={buttonVariants({ block: true })}>
          Play a round
        </Link>
      </Shell>
    );
  }

  const q = questions[n];
  const last = n + 1 === questions.length;

  const score = marks.filter(Boolean).length;

  async function pick(choice: string) {
    if (pending !== null || picked) return;
    setPending(choice);
    setError("");
    try {
      const response = await fetch("/api/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: q.id, choice }),
      });
      if (!response.ok) throw new Error();
      const result: AnswerResult = await response.json();
      setPicked({ choice, result });
      setMarks((m) => [...m, result.correct]);
      remember(q.id, result.correct);
    } catch {
      setError("Could not check that answer. Tap it again.");
    } finally {
      setPending(null);
    }
  }

  function next() {
    if (!last) {
      setN(n + 1);
      setPicked(null);
      return;
    }
    updateProgress((p) => ({ rounds: p.rounds + 1 }));
    play("finish");
    saveResult({ id, marks, score, total: questions!.length, seconds: Math.round((Date.now() - began.current) / 1000) });
    startLeaving(() => router.push(`/results/${id}`));
  }

  return (
    <QuestionScreen
      question={q}
      index={n}
      total={questions.length}
      marks={marks}
      picked={picked}
      pending={pending}
      error={error}
      nextLabel={last ? "See score" : "Next question"}
      exitHref={id === "trial" ? "/daily" : "/practice"}
      leaving={leaving}
      onPick={pick}
      onNext={next}
    />
  );
}
