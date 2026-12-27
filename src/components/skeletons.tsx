/** Loading placeholders shaped like the page that is coming. */
import Link from "next/link";
import type { ReactNode } from "react";
import { Doodle } from "./sketch/doodle";
import { bigButton, closeClass, Screen, Title } from "./sketch/screen";
import { T } from "./t";
import { Skeleton as B } from "./ui/skeleton";

function Frame({ children }: { children: ReactNode; wide?: boolean }) {
  return (
    <Screen aria-busy="true" top={<B className="mt-12 mb-6 h-14 w-2/3" />}>
      <span className="sr-only" role="status">
        Loading
      </span>
      {children}
    </Screen>
  );
}
const Rows = ({ n = 4 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="flex items-center gap-3">
        <B className="size-11 shrink-0" />
        <span className="flex flex-1 flex-col gap-2">
          <B className="w-2/3" />
          <B className="h-3 w-2/5" />
        </span>
      </div>
    ))}
  </>
);

export const HomeSkeleton = () => (
  <Frame wide>
    <B className="h-20 w-2/3 rounded-3xl" />
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <B key={i} className="h-36 rounded-3xl" />
      ))}
    </div>
    <B className="h-14" />
    <B className="h-96 rounded-4xl" />
  </Frame>
);

export const PageSkeleton = () => (
  <Frame>
    <B className="h-28 rounded-3xl" />
    <Rows />
  </Frame>
);

export const RankingSkeleton = () => (
  <Frame>
    <B className="h-14 w-2/3 rounded-3xl" />
    <div className="flex gap-2">
      {[0, 1, 2, 3].map((i) => (
        <B key={i} className="h-10 flex-1" />
      ))}
    </div>
    <div className="grid grid-cols-3 items-end gap-2">
      {["h-28", "h-36", "h-24"].map((h) => (
        <B key={h} className={`${h} rounded-3xl`} />
      ))}
    </div>
    <Rows n={3} />
  </Frame>
);

export const ProfileSkeleton = () => (
  <Frame wide>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col items-center gap-3">
        <B className="size-52" />
        <B className="h-8 w-1/2" />
        <B className="h-32 w-full rounded-3xl" />
      </div>
      <div className="flex flex-col gap-4">
        <B className="h-36 rounded-3xl" />
        <Rows n={2} />
      </div>
    </div>
  </Frame>
);

export const BattlesSkeleton = () => (
  <Frame wide>
    <B className="h-20 rounded-3xl" />
    <div className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <B key={i} className="h-52 rounded-4xl" />
      ))}
    </div>
  </Frame>
);

/** Shaped like the question screen: heading on white, answers on the black sheet. */
export const QuizSkeleton = () => (
  <Screen
    aria-busy="true"
    className="fixed inset-0 z-50 h-dvh overflow-y-auto"
    top={
      <>
        <div className="flex min-h-11 items-center gap-3 self-stretch">
          <Link href="/practice" className={closeClass} aria-label="Close" data-sound="back">
            ×
          </Link>
          <div className="h-[18px] flex-1 animate-pulse rounded-full border-2 border-[#050505]" />
          <B className="h-6 w-11" />
        </div>
        <Title className="text-5xl tracking-[3px]">
          <T>Guess it</T>
        </Title>
        <Doodle name="temple" />
        <B className="mb-5 h-12 w-4/5 rounded-[28px]" />
      </>
    }
  >
    <span className="sr-only" role="status">
      Loading questions
    </span>
    <div className="flex min-h-24 shrink-0 items-center justify-center rounded-[26px] border border-[#999]">
      <B className="w-1/2" />
    </div>
    <div className="flex flex-wrap justify-center gap-2.5">
      {["w-44", "w-40", "w-36", "w-40"].map((width, i) => (
        <B key={i} className={`h-12 rounded-3xl ${width}`} />
      ))}
    </div>
    <button type="button" className={bigButton} disabled>
      <T>Check</T>
    </button>
  </Screen>
);
