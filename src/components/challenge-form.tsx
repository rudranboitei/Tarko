"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { DISTRICTS } from "@/lib/districts";
import { cn } from "@/lib/utils";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { chipClass } from "./ui/chip";
import { Field, Select } from "./ui/field";
import { Spinner } from "./ui/spinner";

function useStart() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [moving, startMove] = useTransition();

  async function start(opponent: string, days: number) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opponent, days }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy(false);
    if (!response?.ok || !data?.id) return setError(data?.error ?? "Something went wrong. Try again.");
    startMove(() => router.push(`/challenges/${data.id}`));
  }
  return { start, busy: busy || moving, error };
}

export function ChallengeForm({ mine, initial }: { mine: string; initial: string }) {
  const { start, busy, error } = useStart();
  const [opponent, setOpponent] = useState(initial);
  const [days, setDays] = useState(5);
  return (
    <Card
      as="form"
      className="gap-4"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void start(opponent, days);
      }}
    >
      <Field label={`${mine} challenges`}>
        <Select value={opponent} onChange={(e) => setOpponent(e.target.value)} required>
          <option value="">Choose a district</option>
          {DISTRICTS.filter((d) => d !== mine).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Length</legend>
        <div className="grid grid-cols-2 gap-2">
          {[5, 7].map((n) => (
            <label key={n} className={cn(chipClass, "min-h-12 has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3")}>
              <input type="radio" name="days" className="sr-only" checked={days === n} onChange={() => setDays(n)} />
              {n} days
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" size="lg" block disabled={busy || !opponent}>
        {busy && <Spinner />}
        {busy ? "Starting…" : "Start challenge"}
      </Button>
      {error && <Alert variant="error">{error}</Alert>}
    </Card>
  );
}

export function Rematch({ opponent, days }: { opponent: string; days: number }) {
  const { start, busy, error } = useStart();
  return (
    <>
      <Button block disabled={busy} onClick={() => start(opponent, days)}>
        {busy && <Spinner />}
        {busy ? "Starting…" : `Rematch ${opponent}`}
      </Button>
      {error && <Alert variant="error">{error}</Alert>}
    </>
  );
}
