"use client";
import { useActionState, type ReactNode } from "react";
import type { ActionFeedback } from "@/app/admin/actions";
import { Alert } from "./ui/alert";

export function AdminForm(props: {
  action: (prev: ActionFeedback, formData: FormData) => Promise<ActionFeedback>;
  className?: string;
  children: ReactNode;
}) {
  const [state, dispatch] = useActionState(props.action, null);
  return (
    <form action={dispatch} className={props.className}>
      {state && (
        <Alert variant={state.ok ? "success" : "error"} role="status" className="w-full">
          {state.message}
        </Alert>
      )}
      {props.children}
    </form>
  );
}
