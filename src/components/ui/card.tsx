import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils";

export const cardVariants = cva("flex flex-col gap-2 rounded-3xl p-4", {
  variants: {
    variant: {
      default: "rounded-[28px] bg-card text-foreground",
      glass: "rounded-[28px] bg-card text-foreground",
      ink: "rounded-[28px] border border-[#999] text-white",
      raised: "bg-ink-raised text-white",
    },
    interactive: { true: "cursor-pointer outline-none transition hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring" },
  },
  defaultVariants: { variant: "default" },
});

type Props<T extends ElementType> = VariantProps<typeof cardVariants> & { as?: T; className?: string } & Omit<ComponentProps<T>, "as" | "className">;

export function Card<T extends ElementType = "div">({ as, className, variant, interactive, ...props }: Props<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cn(cardVariants({ variant, interactive }), className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("text-lg leading-tight font-semibold", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm opacity-70", className)} {...props} />;
}
