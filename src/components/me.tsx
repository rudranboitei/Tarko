"use client";
import Link from "next/link";
import { useState } from "react";
import { resetProgress, useProgress } from "@/lib/progress";
import { Pending } from "./pending";
import { Button, buttonVariants } from "./ui/button";

export function MeView() {
  const p = useProgress();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Link href="/quiz/mistakes" className={buttonVariants({ block: true })}>
        Retry mistakes ({p.miss.length})
        <Pending />
      </Link>
      <Button
        variant="glass"
        block
        onClick={() => {
          if (confirm) resetProgress();
          setConfirm(!confirm);
        }}
      >
        {confirm ? "Tap again to reset" : "Reset progress"}
      </Button>
    </>
  );
}
