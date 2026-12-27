"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Card, CardDescription, CardTitle } from "./ui/card";

/** A spoiler-free result: coloured squares only, ready to paste into a chat. */
export function ResultGrid({ marks, label }: { marks: boolean[]; label: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  if (!marks.length) return null;
  const squares = marks.map((m) => (m ? "🟩" : "🟥"));
  const rows = Array.from({ length: Math.ceil(squares.length / 5) }, (_, i) => squares.slice(i * 5, i * 5 + 5).join(""));
  const text = () => `${SITE.name} ${label} ${marks.filter(Boolean).length}/${marks.length}\n${rows.join("\n")}\n${location.origin}/daily`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
    } catch {}
  }

  return (
    <Card as="section" className="items-center text-center">
      <CardTitle>{t("Share your result")}</CardTitle>
      <CardDescription>{t("No spoilers, only squares.")}</CardDescription>
      <div className="grid grid-cols-5 gap-1.5 py-2" role="img" aria-label={`${marks.filter(Boolean).length} / ${marks.length}`}>
        {marks.map((m, i) => (
          <i key={i} className={cn("size-8 animate-rise rounded-lg", m ? "bg-success" : "bg-destructive")} style={{ animationDelay: `${i * 55}ms` }} />
        ))}
      </div>
      <div className="flex w-full flex-col gap-2">
        <Button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(text())}`, "_blank", "noopener,noreferrer")}>
          {t("Share on WhatsApp")}
        </Button>
        <Button variant="glass" onClick={copy}>
          {copied ? t("Copied") : t("Copy")}
        </Button>
      </div>
    </Card>
  );
}
