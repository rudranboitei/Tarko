import { cn } from "@/lib/utils";
import { Sticker, type StickerName } from "../art";
import { T } from "../t";
import { Go } from "./go";

/** A glass tile for a practice topic. */
export function Tile(props: { href: string; sticker: StickerName; title: string; text: string; className?: string }) {
  return (
    <Go
      href={props.href}
      data-sound="start"
      className={cn(
        "border-2 border-foreground flex min-w-0 flex-col rounded-3xl bg-foreground/8 p-4 outline-none transition hover:bg-foreground/14 focus-visible:ring-3 focus-visible:ring-ring",
        props.className,
      )}
    >
      <span className="mb-4 grid size-10 place-items-center rounded-full bg-card/60">
        <Sticker name={props.sticker} className="size-6" />
      </span>
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <T>{props.text}</T>
      </span>
      <span className="text-xl font-semibold">
        <T>{props.title}</T>
      </span>
    </Go>
  );
}
