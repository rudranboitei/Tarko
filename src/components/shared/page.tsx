import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Doodle, type DoodleName } from "../sketch/doodle";
import { Screen, Title, TopBar } from "../sketch/screen";
import { T } from "../t";

type Header = { title: ReactNode; sub?: ReactNode; doodle?: DoodleName; sticker?: string; action?: ReactNode; back?: string };

/** The standard screen: heading and doodle on white, content on the black sheet. */
export function Shell({ children, wide, sticker, doodle, title, sub, action, back, ...props }: Header & { wide?: boolean; children: ReactNode; lang?: string }) {
  void wide;
  const picture: DoodleName = doodle ?? (sticker === "trophy" || sticker === "star" ? "trophy" : sticker === "bolt" ? "hills" : "temple");
  const long = typeof title === "string" && title.length > 16;
  return (
    <Screen
      {...props}
      top={
        <>
          <TopBar href={back ?? "/"} />
          <Title className={cn("-mt-3", long ? "text-4xl" : "text-5xl")}>{typeof title === "string" ? <T>{title}</T> : title}</Title>
          {sub && <p className="text-sm text-[#555]">{typeof sub === "string" ? <T>{sub}</T> : sub}</p>}
          <Doodle name={picture} width={130} className="mb-3" />
          {action && <div data-sheet-action className="mb-4 self-stretch">{action}</div>}
        </>
      }
    >
      {children}
    </Screen>
  );
}

/** One column. Kept so pages can lay out blocks side by side or stacked. */
export function Split({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-4 *:flex *:min-w-0 *:flex-col *:gap-4", className)} {...props} />;
}

export function SectionTitle({ className, children, action, ...props }: ComponentProps<"h2"> & { action?: ReactNode }) {
  return (
    <div className="mt-2 flex items-center justify-center gap-3">
      <h2 className={cn("text-center font-hand text-3xl font-bold tracking-[2px] uppercase", className)} {...props}>
        {children}
      </h2>
      {action}
    </div>
  );
}
