"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { Button } from "./ui/button";
import { Card, CardTitle } from "./ui/card";

export function Recruit({ id, district, need }: { id: string; district: string; need: number }) {
  const t = useT();
  const [note, setNote] = useState("");

  async function invite() {
    const url = `${location.origin}/challenges/${id}?join=${encodeURIComponent(district)}`;
    const text = `${district} needs you on ${SITE.name}. Play today’s Odisha quiz: ${url}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setNote(t("Copied"));
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setNote(url);
    }
  }

  return (
    <Card variant="ink" className="text-center">
      <CardTitle>{need > 0 ? t("{district} needs {n} more players", { district: t(district), n: need }) : t("Recruit for your district")}</CardTitle>
      <Button variant="accent" block onClick={invite}>
        {t("Invite players")}
      </Button>
      {note && (
        <small role="status" className="text-xs break-all text-ink-muted">
          {note}
        </small>
      )}
    </Card>
  );
}
