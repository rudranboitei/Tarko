import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const alertVariants = cva("rounded-2xl px-4 py-3 text-center text-sm font-medium break-words", {
  variants: {
    variant: { info: "border border-[#999] text-foreground", error: "bg-destructive-soft text-destructive", success: "bg-success text-success-foreground" },
  },
  defaultVariants: { variant: "info" },
});

export function Alert({ className, variant, ...props }: ComponentProps<"p"> & VariantProps<typeof alertVariants>) {
  return <p role={variant === "error" ? "alert" : undefined} className={cn(alertVariants({ variant }), className)} {...props} />;
}
