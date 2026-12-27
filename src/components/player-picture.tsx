/* eslint-disable @next/next/no-img-element -- small player photos and letter circles */
import { cn } from "@/lib/utils";

export function PlayerPicture({
  name,
  photo,
  className,
  textClassName,
  alt,
}: {
  name: string;
  photo?: string | null;
  className?: string;
  textClassName?: string;
  alt?: string;
}) {
  const letter = Array.from(name.trim())[0]?.toUpperCase() ?? "?";
  if (photo) {
    return (
      <img
        src={photo}
        alt={alt ?? ""}
        {...(alt ? { role: "img", "aria-label": alt } : {})}
        className={cn("shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-[#eee] font-sans text-[18px] font-bold text-[#050505]",
        className,
        textClassName,
      )}
    >
      {letter}
    </span>
  );
}
