"use client";
import { useMemo, useState, useTransition } from "react";
import { addBulk } from "@/app/admin/actions";
import { BULK_LIMIT, parseBulk } from "@/lib/bulk";
import { play } from "@/lib/sound";
import type { Art, Level } from "@/lib/types";
import { Split } from "./shared/page";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { Card, CardDescription, CardTitle } from "./ui/card";
import { Field, Select, Textarea } from "./ui/field";
import { Spinner } from "./ui/spinner";

const PROMPT = `Write 20 quiz questions about Odisha in exactly this format, with a blank line between questions. No extra text.
Q: question
A: correct answer
W: wrong answer
W: wrong answer
W: wrong answer
E: two sentence explanation
F: one fun fact
S: https link to a real page that proves the answer
L: Easy, Medium or Hard
T: history, geography, culture or news`;

export function BulkAdd() {
  const [text, setText] = useState("");
  const [level, setLevel] = useState<Level>("Easy");
  const [art, setArt] = useState<Art>("history");
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();
  const { good, errors } = useMemo(() => parseBulk(text, { level, art }), [text, level, art]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setNote("Prompt copied. Paste it into any AI chat, then paste the answer here.");
    } catch {
      setNote(PROMPT);
    }
  }

  function save() {
    start(async () => {
      try {
        const result = await addBulk(text, level, art);
        if (result.error) return setNote(result.error);
        play("finish");
        setNote(`Added ${result.added}.${result.skipped ? ` Skipped ${result.skipped} already in the bank.` : ""}`);
        setText("");
      } catch {
        setNote("Could not save. Check your connection and try again.");
      }
    });
  }

  return (
    <Split>
      <Card as="section" className="gap-3">
        <Alert>Paste up to {BULK_LIMIT} questions. Check AI-written answers and links before adding them.</Alert>
        <Button variant="glass" block onClick={copy}>
          Copy AI prompt
        </Button>
        <Field label="Questions">
          <Textarea
            rows={12}
            value={text}
            onChange={(e) => (setText(e.target.value), setNote(""))}
            placeholder={"Q: …\nA: …\nW: …\nW: …\nW: …\nE: …\nF: …\nS: https://…"}
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Level if not given">
            <Select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
              {["Easy", "Medium", "Hard"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </Select>
          </Field>
          <Field label="Topic if not given">
            <Select value={art} onChange={(e) => setArt(e.target.value as Art)}>
              {["history", "temple", "culture", "water", "hills", "dam", "news"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Button block disabled={busy || !good.length} onClick={save}>
          {busy && <Spinner />}
          {busy ? "Adding…" : `Add ${good.length} question${good.length === 1 ? "" : "s"}`}
        </Button>
        {note && (
          <Alert role="status" className="whitespace-pre-wrap">
            {note}
          </Alert>
        )}
      </Card>

      <section>
        <Card>
          <CardTitle>Live preview ({good.length} ready)</CardTitle>
          <CardDescription>Parsed questions and formatting errors appear here before you submit.</CardDescription>
        </Card>
        {errors.map((e) => (
          <Alert key={e} variant="error">
            {e}
          </Alert>
        ))}
        {good.map((q, i) => (
          <Card key={i} className="gap-1">
            <b className="font-semibold">{q.question}</b>
            <small className="text-sm text-muted-foreground">
              ✅ {q.answer} · {q.level} · {q.art}
              {q.odia ? " · Odia" : ""}
            </small>
          </Card>
        ))}
      </section>
    </Split>
  );
}
