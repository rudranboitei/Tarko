/* eslint-disable @next/next/no-img-element -- inline SVG data, nothing to optimise */
import { logoUrl, mascotUrl, type Mood } from "@/lib/brand";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <>
      <img src={logoUrl} width={36} height={36} alt="" className="size-9" />
      <b className="hidden truncate text-base font-semibold tracking-tight min-[360px]:block sm:text-lg" aria-hidden="true">
        {SITE.name}
      </b>
    </>
  );
}

export const Mascot = ({ mood, size = 88, className }: { mood?: Mood; size?: number; className?: string }) => (
  <img src={mascotUrl(mood)} width={size} height={size} alt="" className={cn("shrink-0", className)} />
);
