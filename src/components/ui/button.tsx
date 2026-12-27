import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Also used to make links look like buttons: `<Go className={buttonVariants({ variant: "accent" })}>`. */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full text-center font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-95 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/85",
        accent: "bg-accent text-accent-foreground hover:bg-accent/85",
        white: "bg-card text-foreground hover:bg-muted",
        glass: "bg-foreground/8 text-foreground hover:bg-foreground/15",
        ink: "border border-[#999] text-white",
        google: "border border-[#747775] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2]",
        destructive: "bg-destructive-soft text-destructive hover:bg-destructive-soft/70",
        link: "rounded-md text-current underline decoration-current/30 underline-offset-4 hover:decoration-current",
      },
      size: {
        sm: "min-h-9 px-4 py-1.5 text-sm",
        default: "min-h-11 px-5 py-2 text-base",
        lg: "min-h-16 px-7 py-3 font-hand text-[30px] font-bold tracking-[3px] uppercase",
        icon: "size-10",
        inline: "p-0",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, block, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...props} />;
}
