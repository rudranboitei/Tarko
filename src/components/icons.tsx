import { cn } from "@/lib/utils";

/* Rounded line icons. Each: [soft fill shape, outline]. */
const ICONS = {
  home: ["M5 10.5 12 5l7 5.5V18q0 2-2 2H7q-2 0-2-2z", "M5 10.5 12 5l7 5.5V18q0 2-2 2H7q-2 0-2-2zM10 20v-4q0-2 2-2t2 2v4"],
  play: ["M9 7l8 5-8 5z", "M9 7l8 5-8 5z"],
  versus: ["M4 4h3l11 11-3 3L4 7zM20 4h-3L6 15l3 3L20 7z", "M4 4h3l11 11M4 4v3l11 11M20 4h-3L6 15M20 4v3L9 18M13 20l7-7M4 13l7 7M16 16l4 4M8 16l-4 4"],
  trophy: ["M8 4h8v6a4 4 0 01-8 0z", "M8 4h8v6a4 4 0 01-8 0zM8 6H4q0 5 4 5M16 6h4q0 5-4 5M12 14v5M8 20h8"],
  user: ["M12 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9z", "M12 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zM4 21q1-6 8-6t8 6"],
  book: ["M4 5h6l2 2v13l-2-1H4z", "M4 5h6l2 2 2-2h6v14h-6l-2 1-2-1H4zM12 7v13"],
  redo: ["M12 5a7 7 0 100 14 7 7 0 000-14z", "M5 12a7 7 0 107-7q-4 0-6 3M5 3v5h5"],
  flame: ["M12 12q3 3 3 5a3 3 0 01-6 0q0-2 3-5z", "M12 3q1 5 4 7t2 5a6 6 0 01-12 0q0-3 3-7 0 3 2 3 2-3 1-8z"],
  back: ["", "M14.5 5 8 12l6.5 7"],
  close: ["", "M6 6l12 12M18 6 6 18"],
  arrow: ["", "M7 17 17 7M9 7h8v8"],
  sound: ["M4 9h4l5-4v14l-5-4H4z", "M4 9h4l5-4v14l-5-4H4zM16.5 9q2 3 0 6M19 6.5q4 5.5 0 11"],
  mute: ["M4 9h4l5-4v14l-5-4H4z", "M4 9h4l5-4v14l-5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5"],
  flag: ["", "M6 21V4h11l-2 4 2 4H6"],
} as const;

export type IconName = keyof typeof ICONS;

export function Glyph({ name, className }: { name: IconName; className?: string }) {
  const [soft, line] = ICONS[name];
  return (
    <svg className={cn("size-5 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]", className)} viewBox="0 0 24 24" aria-hidden="true">
      {soft && <path className="fill-current/20 stroke-none" d={soft} />}
      <path d={line} />
    </svg>
  );
}
