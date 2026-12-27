/* eslint-disable @next/next/no-img-element -- tiny avatars, already sized */
import { seedFaceUrl } from "@/lib/face";
import { cn } from "@/lib/utils";

const SIZES = { tiny: "size-7", default: "size-11", large: "size-16", huge: "size-24" };

/** The player's picture, or a cartoon face that is always the same for them. */
export function Avatar({ seed, photo, size = "default", className }: { seed: string; photo?: string | null; size?: keyof typeof SIZES; className?: string }) {
  return <img className={cn("shrink-0 rounded-full bg-card object-cover", SIZES[size], className)} src={photo || seedFaceUrl(seed)} alt="" />;
}
