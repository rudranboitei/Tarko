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

/** Google's four-colour G, for the "Sign in with Google" button. */
export function GoogleG({ className }: { className?: string }) {
  return (
    <svg className={cn("size-[18px] shrink-0", className)} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
