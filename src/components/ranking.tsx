"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useLang, useT } from "@/lib/i18n";
import { PERIODS, type DistrictRow, type Period, type RankingBoards, type RankRow } from "@/lib/ranking";
import type { Row } from "@/lib/server/board";
import { cn } from "@/lib/utils";
import { Glyph } from "./icons";
import { PlayerPicture } from "./player-picture";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

export type RankingViewer = { id: string; name: string; district: string | null; photo: string | null };

export function ReportMenu({ row }: { row: Pick<Row, "userId" | "name" | "photo"> }) {
  const [state, setState] = useState<"closed" | "open" | "sending" | "sent" | "failed">("closed");
  async function send(kind: "name" | "photo") {
    setState("sending");
    const response = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, userId: row.userId }),
    }).catch(() => null);
    setState(response?.ok ? "sent" : "failed");
  }
  if (state === "sending") return <Spinner />;
  if (state === "sent" || state === "failed") return <small role="status" className="text-xs">{state === "sent" ? "Reported" : "Try again"}</small>;
  if (state === "open")
    return (
      <span className="flex flex-wrap justify-center gap-1">
        <Button size="sm" variant="destructive" onClick={() => send("name")}>
          Name
        </Button>
        {row.photo && (
          <Button size="sm" variant="destructive" onClick={() => send("photo")}>
            Photo
          </Button>
        )}
        <Button size="sm" variant="glass" onClick={() => setState("closed")} aria-label="Cancel report">
          ✕
        </Button>
      </span>
    );
  return (
    <button type="button" className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full opacity-40 outline-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-ring" onClick={() => setState("open")} aria-label={`Report ${row.name}`}>
      <Glyph name="flag" className="size-4" />
    </button>
  );
}

const LEAVES = [
  { cx: 31.4, cy: 89.88, rotate: 175 },
  { cx: 18.89, cy: 81.11, rotate: 195 },
  { cx: 10.12, cy: 68.6, rotate: 215 },
  { cx: 6.17, cy: 53.83, rotate: 235 },
  { cx: 7.5, cy: 38.61, rotate: 255 },
  { cx: 13.96, cy: 24.76, rotate: 275 },
  { cx: 24.76, cy: 13.96, rotate: 295 },
];

function Laurel({ children }: { children: ReactNode }) {
  const leaves = (prefix: string) =>
    LEAVES.map((leaf, i) => (
      <ellipse
        key={`${prefix}${i}`}
        cx={leaf.cx}
        cy={leaf.cy}
        rx="9"
        ry="4"
        transform={`rotate(${leaf.rotate} ${leaf.cx} ${leaf.cy})`}
      />
    ));
  return (
    <span className="relative grid size-28 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden="true" fill="#D9A62E" stroke="none" className="absolute inset-0 size-full">
        {leaves("a")}
        <g transform="matrix(-1 0 0 1 100 0)">{leaves("b")}</g>
      </svg>
      {children}
    </span>
  );
}

const isPlayer = (row: RankRow | DistrictRow): row is RankRow => "userId" in row;

const initials = (name: string) => Array.from(name).slice(0, 2).join("");

const pillClass =
  "flex-1 cursor-pointer rounded-xl border-2 border-[#050505] bg-white px-2.5 py-2.5 text-center text-[13px] leading-4 font-semibold text-[#050505]";
const pillOn = "bg-[#050505] text-white";

const scoreClass = "font-hand min-h-[26px] shrink-0 text-[26px] leading-none font-bold tracking-[2px] tabular-nums";

function Podium({ tab, rows }: { tab: "players" | "districts"; rows: Array<RankRow | DistrictRow> }) {
  const t = useT();
  const slots = [1, 0, 2] as const;
  return (
    <div className="grid w-full grid-cols-3 items-end gap-2">
      {slots.map((slot) => {
        const row = rows[slot];
        const first = slot === 0;
        const player = row && isPlayer(row) ? row : null;
        const district = row && !isPlayer(row) ? row : null;
        const rankNumber = row ? row.rank : slot + 1;

        let mark: ReactNode;
        if (tab === "players") {
          if (player) {
            mark = first ? (
              <Laurel>
                <PlayerPicture
                  name={player.name}
                  photo={player.photo}
                  alt={player.name}
                  className="relative size-[74px] border-[3px] border-[#D9A62E]"
                />
              </Laurel>
            ) : (
              <PlayerPicture
                name={player.name}
                photo={player.photo}
                alt={player.name}
                className="size-[58px] border-[3px] border-[#A8070A]"
              />
            );
          } else {
            mark = first ? (
              <Laurel>
                <span className="relative size-[74px] rounded-full" />
              </Laurel>
            ) : (
              <span className="block size-[58px] shrink-0" />
            );
          }
        } else if (first) {
          mark = (
            <Laurel>
              <span className="font-hand relative text-[37px] leading-none font-bold tracking-[2px]">
                {district ? initials(t(district.district)) : ""}
              </span>
            </Laurel>
          );
        } else {
          mark = (
            <span className="font-hand block h-[29px] text-[29px] leading-none font-bold tracking-[2px]">
              {district ? initials(t(district.district)) : ""}
            </span>
          );
        }

        const name = (
          <b className="min-h-4 max-w-full truncate text-[13px] leading-4 font-bold">
            {row ? (player ? player.name : t((row as DistrictRow).district)) : ""}
          </b>
        );

        return (
          <div key={slot} className="flex min-w-0 flex-col items-center gap-0.5">
            {tab === "players" ? (
              player ? (
                <Link href={`/players/${player.userId}`} className="flex max-w-full flex-col items-center gap-0.5">
                  {mark}
                  {name}
                </Link>
              ) : (
                <>
                  {mark}
                  {name}
                </>
              )
            ) : (
              <>
                {mark}
                {name}
              </>
            )}
            {tab === "players" && (
              <small className="min-h-[14px] max-w-full truncate text-[11px] leading-[14px] text-[#666]">
                {player ? `${t(player.district)} · ${player.accuracy}%` : ""}
              </small>
            )}
            <span className={scoreClass}>{row ? row.score : ""}</span>
            <div
              className={cn(
                "grid h-9 w-full place-items-center rounded-t-xl border-2 border-[#050505] text-[13px] leading-none font-bold",
                first && "h-[60px] border-[#A8070A] bg-[#A8070A] text-white",
              )}
            >
              {rankNumber}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RankingView({ boards, viewer }: { boards: RankingBoards; viewer: RankingViewer | null }) {
  const t = useT();
  const odia = useLang() === "or";
  const [tab, setTab] = useState<"players" | "districts">("players");
  const [when, setWhen] = useState<Period>("today");

  const playerRows = boards.players[when] ?? [];
  const districtRows = boards.districts[when] ?? [];
  const rows: Array<RankRow | DistrictRow> = tab === "players" ? playerRows : districtRows;
  const rest = rows.slice(3);

  let title: string;
  let sub: string;
  if (tab === "players") {
    const myRow = viewer ? playerRows.find((r) => r.userId === viewer.id) : undefined;
    if (!myRow) {
      title = t("You are not ranked yet");
      sub = viewer ? t("Play to get on the board.") : t("Sign in to save your score and rank.");
    } else if (myRow.rank <= 1) {
      title = t("Top of the board");
      sub = t("Keep playing to climb.");
    } else {
      const above = playerRows.filter((r) => r.rank < myRow.rank);
      const target = above[above.length - 1];
      title = t("You are #{rank}", { rank: myRow.rank });
      sub = t("{n} points behind the next rank", { n: target ? Math.max(0, target.score - myRow.score) : 0 });
    }
  } else {
    const myRow = viewer?.district ? districtRows.find((r) => r.district === viewer.district) : undefined;
    if (!viewer?.district) {
      title = t("Play for your district");
      sub = t("Sign in to save your score and rank.");
    } else if (!myRow) {
      title = t("{district} is not ranked yet", { district: t(viewer.district) });
      sub = t("Play to get on the board.");
    } else if (myRow.rank <= 1) {
      title = t("Top of the board");
      sub = t("Keep playing to climb.");
    } else {
      const above = districtRows.filter((r) => r.rank < myRow.rank);
      const target = above[above.length - 1];
      title = t("{district} is #{rank}", { district: t(viewer.district), rank: myRow.rank });
      sub = target
        ? t("{n} points behind {district}", { n: Math.max(0, target.score - myRow.score), district: t(target.district) })
        : t("Play to get on the board.");
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#050505] text-white">
      <header className="flex shrink-0 flex-col items-center gap-2 bg-white px-5 pt-4 pb-[18px] text-center text-[#050505]">
        <div className="grid h-10 w-full grid-cols-[44px_1fr_44px] items-center">
          <Link
            href="/"
            aria-label={t("Close")}
            data-sound="back"
            className="grid h-10 w-11 place-items-center font-sans text-[30px] leading-none text-[#050505]"
          >
            ×
          </Link>
          <h1
            className={cn(
              "font-hand leading-none font-bold uppercase",
              odia ? "text-[30px] tracking-[1px]" : "text-[40px] tracking-[2px]",
            )}
          >
            {t("Ranking")}
          </h1>
          <span aria-hidden="true" />
        </div>

        <div className="flex w-full gap-2.5" role="group" aria-label={t("Ranking")}>
          <button
            type="button"
            className={cn(pillClass, tab === "players" && pillOn)}
            aria-pressed={tab === "players"}
            data-sound="select"
            onClick={() => setTab("players")}
          >
            {t("Players")}
          </button>
          <button
            type="button"
            className={cn(pillClass, tab === "districts" && pillOn)}
            aria-pressed={tab === "districts"}
            data-sound="select"
            onClick={() => setTab("districts")}
          >
            {t("Districts")}
          </button>
        </div>

        <div className="flex w-full gap-2.5" role="group" aria-label={t("Ranking")}>
          {PERIODS.map((period) => (
            <button
              key={period.id}
              type="button"
              className={cn(pillClass, when === period.id && pillOn)}
              aria-pressed={when === period.id}
              data-sound="select"
              onClick={() => setWhen(period.id)}
            >
              {t(period.label)}
            </button>
          ))}
        </div>

        <Podium tab={tab} rows={rows} />
      </header>

      <section className="flex flex-1 flex-col gap-3 bg-[#050505] p-4 text-white">
        {(!rows.length || rest.length > 0) && (
        <div className="flex flex-col gap-2 rounded-3xl bg-white p-2 text-[#050505]">
          {!rows.length ? (
            <p className="py-4 text-center text-[13px] leading-[19px] text-[#666]">{t("No scores yet")}</p>
          ) : tab === "players" ? (
            (rest as RankRow[]).map((row) => (
              <Link
                key={row.userId}
                href={`/players/${row.userId}`}
                className="flex min-h-[62px] items-center gap-2.5 rounded-2xl border-2 border-[#050505] bg-white px-3 py-2 text-[#050505]"
              >
                <b className="grid size-7 shrink-0 place-items-center rounded-full bg-[#050505] text-[13px] leading-none font-bold text-white tabular-nums">
                  {row.rank}
                </b>
                <PlayerPicture name={row.name} photo={row.photo} alt={row.name} className="size-10 border-2 border-[#050505]" />
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-[16px] leading-5 font-bold">{row.name}</b>
                  <p className="truncate text-[13px] leading-[19px] text-[#666]">
                    {t(row.district)} · {row.accuracy}%
                  </p>
                </div>
                <b className="shrink-0 text-[16px] leading-5 font-bold text-[#888]">–</b>
                <span className="font-hand shrink-0 text-[28px] leading-none font-bold tracking-[2px] tabular-nums">
                  {row.score}
                </span>
              </Link>
            ))
          ) : (
            (rest as DistrictRow[]).map((row) => (
              <div
                key={row.district}
                className="flex min-h-[62px] items-center gap-2.5 rounded-2xl border-2 border-[#050505] bg-white px-3 py-2 text-[#050505]"
              >
                <b className="grid size-7 shrink-0 place-items-center rounded-full bg-[#050505] text-[13px] leading-none font-bold text-white tabular-nums">
                  {row.rank}
                </b>
                <span className="font-hand shrink-0 text-[20px] leading-none font-bold tracking-[2px]">
                  {initials(t(row.district))}
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-[16px] leading-5 font-bold">{t(row.district)}</b>
                  <p className="truncate text-[13px] leading-[19px] text-[#666]">
                    {t("{n} players · average score", { n: row.players })}
                  </p>
                </div>
                <span className="font-hand shrink-0 text-[28px] leading-none font-bold tracking-[2px] tabular-nums">
                  {row.score}
                </span>
              </div>
            ))
          )}
        </div>
        )}

        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-[#A8070A] p-3 text-white">
          {tab === "players" && viewer && (
            <PlayerPicture
              name={viewer.name}
              photo={viewer.photo}
              alt={viewer.name}
              className="size-11 border-[3px] border-[#050505]"
            />
          )}
          <div className="min-w-0 flex-1">
            <b className={cn("block text-[16px] font-bold text-white", odia ? "leading-[24px]" : "leading-5")}>{title}</b>
            <p className={cn("text-[13px] text-white", odia ? "leading-[22px]" : "leading-[19px]")}>{sub}</p>
          </div>
          <Link
            href="/daily"
            data-sound="start"
            className="shrink-0 rounded-xl border-2 border-[#050505] bg-white px-2.5 py-2.5 text-center text-[13px] leading-4 font-semibold text-[#050505]"
          >
            {t("Play")}
          </Link>
        </div>
      </section>
    </main>
  );
}
