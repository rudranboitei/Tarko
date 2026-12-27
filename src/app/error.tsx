"use client";
import { Shell } from "@/components/shared/page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Shell title="Something went wrong" sub="Please try again. Check your internet connection first.">
      <Button size="lg" block onClick={reset}>
        Try again
      </Button>
    </Shell>
  );
}
