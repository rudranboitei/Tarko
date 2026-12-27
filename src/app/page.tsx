import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { HomeWeek } from "@/components/home-week";
import { JsonLd } from "@/components/json-ld";
import { Doodle, type DoodleName } from "@/components/sketch/doodle";
import { SoundToggle } from "@/components/sound";
import { LangToggle, T } from "@/components/t";
import { type Challenge } from "@/lib/challenge";
import { configured } from "@/lib/env";
import { pageMeta } from "@/lib/seo";
import { challengeBoard } from "@/lib/server/challenges";
import { getViewer } from "@/lib/server/viewer";
import { absolute, SITE } from "@/lib/site";
import { istDay, weekDays, type WeekDay } from "@/lib/streak";
import { db } from "@/lib/supabase/admin";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: SITE.title, path: "/", full: true });

const STRUCTURED = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": absolute("/#org"), name: SITE.name, alternateName: SITE.odiaName, url: absolute("/"), logo: absolute("/icons/512.png") },
    {
      "@type": "WebSite",
      "@id": absolute("/#site"),
      name: SITE.name,
      alternateName: [SITE.odiaName, SITE.domain],
      url: absolute("/"),
      inLanguage: ["en-IN", "or-IN"],
      publisher: { "@id": absolute("/#org") },
    },
    {
      "@type": "WebApplication",
      name: SITE.name,
      url: absolute("/"),
      description: SITE.description,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: ["en-IN", "or-IN"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      areaServed: { "@type": "State", name: "Odisha" },
    },
  ],
};

const TOPICS: { href: string; label: string; art: DoodleName }[] = [
  { href: "/quiz/history", label: "History", art: "history" },
  { href: "/quiz/geography", label: "Geography", art: "hills" },
  { href: "/quiz/culture", label: "Culture", art: "culture" },
  { href: "/quiz/current-affairs", label: "News", art: "news" },
];

const NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/ranking", label: "Ranking", icon: "ranking" },
  { href: "/challenges", label: "Battles", icon: "battles" },
  { href: "/me", label: "Me", icon: "me" },
] as const;

/** Finished ranked days this week for the signed-in player; null for guests (their browser keeps them). */
async function playedThisWeek(week: WeekDay[]): Promise<string[] | null> {
  if (!configured()) return null;
  try {
    const viewer = await getViewer();
    if (!viewer) return null;
    const result = await db()
      .from("attempts")
      .select("day")
      .eq("user_id", viewer.id)
      .not("finished_at", "is", null)
      .gte("day", week[0].day)
      .lte("day", week[6].day)
      .limit(50);
    if (result.error) return [];
    return (result.data ?? []).map((a) => a.day as string);
  } catch {
    return null;
  }
}

export default async function Home() {
  const week = weekDays();
  const [board, days] = await Promise.all([challengeBoard(), playedThisWeek(week)]);
  const today = istDay();
  const players = (c: Challenge) => c.sides[0].players + c.sides[1].players;
  const running = [...(board?.running ?? [])].sort((a, b) => players(b) - players(a))[0] ?? null;
  const score = running ? running.sides.map((s) => (s.players ? s.average.toFixed(1) : "–")).join(" · ") : "– · –";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#050505] text-white">
      <JsonLd data={STRUCTURED} />

      <header className="flex shrink-0 flex-col items-center bg-white px-4 pt-4 pb-3 text-[#050505]">
        <div className="flex h-11 w-full items-start justify-end gap-2">
          <LangToggle />
          <SoundToggle />
        </div>
        <h1 className="font-hand text-[56px] leading-none font-bold tracking-[4px] whitespace-nowrap uppercase">{SITE.name}</h1>
        <Doodle name="temple" width={130} className="mt-[6px]" />
        <p className="mt-[5px] text-[14px] leading-5 text-[#555]">
          <T>The daily Odisha quiz</T>
        </p>
      </header>

      <div className="flex flex-1 flex-col px-4 pt-4">
        <section className="rounded-[28px] bg-white px-4 pt-[13px] pb-4 text-[#050505]" aria-labelledby="today-quiz">
          <div className="flex items-start justify-between gap-2">
            <h2 id="today-quiz" className="font-hand text-[34px] leading-none font-bold tracking-[1px] uppercase">
              <T>Today’s quiz</T>
            </h2>
            <Countdown pill endsOn={today} className="mt-[5px]" />
          </div>
          <p className="mt-[5px] text-[13px] leading-5 text-[#555]">
            <T>10 questions · 15 seconds each · one try</T>
          </p>
          <Link
            href="/daily"
            data-sound="start"
            className="mt-2.5 flex h-[58px] w-full items-center justify-center rounded-full bg-[#a8070a] pt-px font-hand text-[34px] leading-none font-bold tracking-[2.4px] text-white uppercase outline-none transition active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-ring"
          >
            <T>Start the quiz</T>
          </Link>
        </section>

        <HomeWeek week={week} days={days} />

        <h2 className="mt-[14px] font-hand text-[28px] leading-none font-bold tracking-[2px] text-white uppercase">
          <T>Practice</T>
        </h2>

        <div className="mt-2 grid grid-cols-4 gap-2" aria-label="Practice topics">
          {TOPICS.map((topic) => (
            <Link
              key={topic.href}
              href={topic.href}
              className="flex h-20 flex-col items-center rounded-[20px] bg-white text-[#050505] outline-none transition active:scale-[0.97] focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Doodle name={topic.art} width={47} strokeWidth={5.5} className="mt-[11px]" />
              <span className="mt-2 text-[12px] leading-none font-semibold whitespace-nowrap">
                <T>{topic.label}</T>
              </span>
            </Link>
          ))}
        </div>

        <Link
          href={running ? `/challenges/${running.id}` : "/challenges"}
          className="mt-3 flex h-[54px] items-center justify-between gap-3 rounded-full border border-[#999] px-[18px] text-white outline-none transition active:scale-[0.99] focus-visible:ring-3 focus-visible:ring-ring"
        >
          <span className="flex min-w-0 translate-y-px flex-col">
            <span className="text-[11px] leading-none font-medium text-[#a6a6a6] uppercase">
              <T>District battle</T>
            </span>
            <span className="mt-1 truncate text-[15px] leading-none font-bold">
              {running ? (
                <>
                  <T>{running.challenger}</T> vs <T>{running.opponent}</T>
                </>
              ) : (
                <T>No battle is running</T>
              )}
            </span>
          </span>
          <span className="shrink-0 text-[15px] leading-none font-bold text-white tabular-nums">{score}</span>
        </Link>
      </div>

      <div className="mt-auto flex flex-col">
        <nav className="mt-5 flex -translate-y-px items-center justify-center gap-[22px] text-[12px] leading-5 text-[#bdbdbd]" aria-label="Site">
          <Link href="/about" className="underline underline-offset-[1px] outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-ring">
            <T>About</T>
          </Link>
          <Link href="/privacy" className="underline underline-offset-[1px] outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-ring">
            <T>Privacy</T>
          </Link>
          <Link href="/terms" className="underline underline-offset-[1px] outline-none hover:text-white focus-visible:ring-3 focus-visible:ring-ring">
            <T>Terms</T>
          </Link>
        </nav>
        <nav className="sr-only" aria-label="More">
          <Link href="/odisha-gk">Odisha GK</Link>
          <Link href="/odia-quiz" lang="or">
            ଓଡ଼ିଆ କୁଇଜ୍
          </Link>
          <Link href="/districts">Districts</Link>
        </nav>

        <nav className="mx-[10px] mt-7 mb-2.5 flex h-[76px] items-start rounded-[30px] bg-white p-1.5 text-[#050505]" aria-label="Main">
          {NAV.map((item) => {
            const active = item.href === "/";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="relative flex h-16 flex-1 flex-col items-center outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <NavIcon name={item.icon} active={active} />
                <span className={cn("font-hand text-[22px] leading-none font-bold tracking-[0.5px] whitespace-nowrap", active ? "text-[#050505]" : "text-[#5c5c5c]")}>
                  <T>{item.label}</T>
                </span>
                {active && (
                  <svg aria-hidden="true" viewBox="0 0 38 6" className="pointer-events-none absolute top-[59.5px] left-1/2 h-[6px] w-[38px] -translate-x-1/2" fill="none" stroke="#A8070A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1.5 4.1C3.3 1.5 6.6 1.2 9.5 2.9 12.6 4.7 14.7 5 17.7 3.7 20.5 2.5 22.1 1.3 25.1 1.7 27.7 2.1 29.3 4.2 31.7 4.5 33.7 4.7 35.4 3.4 36.5 2.2" />
                  </svg>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </main>
  );
}

function NavIcon({ name, active }: { name: (typeof NAV)[number]["icon"]; active: boolean }) {
  const gray = active ? "#050505" : "#5c5c5c";
  const red = "#A8070A";
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 shrink-0" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {name === "home" && (
        <>
          <path d="M3.65 16.4 17.55 5.6l13.9 10.8" stroke={gray} strokeWidth="2.4" />
          <path d="M7.55 13.5V29.9h20.1V13.5" stroke={gray} strokeWidth="2.4" />
          <path d="M24.65 8.8V6.5h2.8v8.1" stroke={gray} strokeWidth="2.4" />
          <path d="M14.55 30.9V24.4a3.3 3.3 0 0 1 6.6 0v6.5" stroke={red} strokeWidth="2.2" />
        </>
      )}
      {name === "ranking" && (
        <>
          <path d="M2.4 31.1h29.8M4.75 31.1V23.2q0-.9.9-.9H12.75M12.75 31.1V17.1q0-1 1-1h7.75q1 0 1 1V31.1M21.5 22.3h6.9q.9 0 1 .9l.45 7.9" stroke={gray} strokeWidth="2.2" />
          <path d="M17.75 16V4.9M17.75 4.7l7.35 2.7-7.35 3z" stroke={red} strokeWidth="2.1" />
        </>
      )}
      {name === "battles" && (
        <>
          <path d="M12.75 8.2 25.9 32.5M22 8.2 9.25 32.5" stroke={gray} strokeWidth="2.2" />
          <path d="M4.1 8.5c3.4-.8 6.4-.1 9.2.5l2 4.9-5.7 1.8z" fill="#ffffff" stroke={red} strokeWidth="2.2" />
          <path d="M31.4 8.4c-3.3-.7-6.2 0-9 .4l-2.2 5 6.6 1.9z" fill="#ffffff" stroke={red} strokeWidth="2.2" />
        </>
      )}
      {name === "me" && (
        <>
          <circle cx="17" cy="14.1" r="7.6" stroke={gray} strokeWidth="2.2" />
          <path d="M16.3 5.5c-.4-2.3 1-3.6 3.4-3.6 1.6 0 2.7.8 2.6 2.1" stroke={gray} strokeWidth="2.1" />
          <circle cx="13.65" cy="13.9" r="1.3" fill={gray} stroke="none" />
          <circle cx="20.85" cy="13.9" r="1.3" fill={gray} stroke="none" />
          <path d="M13.8 17.2c.6 4.2 6.6 4.2 7.2 0" stroke={red} strokeWidth="2.2" />
          <path d="M6.2 32.6c2.6-7 19.5-7 22.1 0" stroke={gray} strokeWidth="2.2" />
        </>
      )}
    </svg>
  );
}
