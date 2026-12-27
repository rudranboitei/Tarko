"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

/** Submit button; destructive ones need a second tap and auto-disarm after 4s. */
export function SubmitButton(props: { children: ReactNode; confirm?: boolean; danger?: boolean; primary?: boolean; name?: string; value?: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  const danger = props.danger || props.confirm;

  return (
    <Button
      type="submit"
      size="sm"
      variant={danger ? "destructive" : props.primary ? "default" : "glass"}
      className={cn(armed && "bg-destructive text-white hover:bg-destructive/90", props.className)}
      name={props.name}
      value={props.value}
      disabled={pending}
      onClick={(e) => {
        if (props.confirm && !armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
    >
      {pending && <Spinner />}
      {pending ? "Working…" : armed ? "Tap again to confirm" : props.children}
    </Button>
  );
}
