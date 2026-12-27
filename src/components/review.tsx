"use client";
import { useLang, useT } from "@/lib/i18n";
import type { Reviewed } from "@/lib/server/marks";
import { Disclosure } from "./shared/disclosure";

export function Review({ items }: { items: Reviewed[] }) {
  const t = useT();
  const lang = useLang();
  if (!items.length) return null;
  return (
    <Disclosure summary={t("Review your answers")}>
      {items.map((item, i) => {
        const text = lang === "or" && item.odia ? item.odia : item;
        return (
          <div key={item.id} className="flex flex-col gap-1 rounded-2xl bg-foreground/5 p-3">
            <b className="font-semibold">
              {i + 1}. {text.question}
            </b>
            {!item.correct && <span className="text-destructive">❌ {text.yours || t("No answer in time")}</span>}
            <span className="text-success-foreground">✅ {text.answer}</span>
            <small className="text-sm text-muted-foreground">{text.explanation}</small>
          </div>
        );
      })}
    </Disclosure>
  );
}
