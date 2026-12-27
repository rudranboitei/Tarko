/* eslint-disable @next/next/no-img-element -- these elements are drawn into a PNG, not a page */
import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { ReactElement, ReactNode } from "react";
import { logoUrl } from "@/lib/brand";
import { seedFaceUrl } from "@/lib/face";
import { photosFor } from "./photos";
import { leader, outcomeText, type Challenge } from "@/lib/challenge";
import { istDay } from "@/lib/streak";
import { allowLocal, clientIp } from "./http";
import type { ResultCard } from "./results";
import { SITE } from "@/lib/site";

const FILES = [
  ["Tarko", "outfit-latin-300-normal.woff", 500],
  ["Tarko", "outfit-latin-600-normal.woff", 700],
] as const;

let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700 }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(
    FILES.map(async ([name, file, weight]) => ({
      name,
      weight,
      data: await readFile(join(process.cwd(), "src/assets/fonts", file)),
    })),
  ));

const ODIA = /[\u0B00-\u0B7F]/;
const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&apos;", '"': "&quot;" };

/**
 * The card renderer cannot join Odia letters and vowel signs, so a line containing Odia is drawn
 * with sharp (which can) and placed on the card as a picture. Other lines stay as text.
 */
async function words(text: string, size: number, color: string, max: number): Promise<ReactNode> {
  if (!ODIA.test(text)) return text;
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}" weight="bold">${text.replace(/[&<>'"]/g, (c) => ENTITIES[c])}</span>`,
      font: `Noto Sans Oriya ${size}`,
      fontfile: join(process.cwd(), "src/assets/fonts/NotoSansOriya.ttf"),
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  const fit = Math.min(1, max / info.width);
  return (
    <img
      src={`data:image/png;base64,${data.toString("base64")}`}
      width={Math.round(info.width * fit)}
      height={Math.round(info.height * fit)}
      alt=""
    />
  );
}

export const cardBlocked = (request: Request) =>
  allowLocal(`card:${clientIp(request)}`, 60, 60) ? null : new Response("Too many requests", { status: 429 });

export async function png(element: ReactElement) {
  return new ImageResponse(element, {
    width: 1200,
    height: 630,
    fonts: await loadFonts(),
    headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
}

const INK = "#050505";
const AQUA = "#ffffff";
const WHITE = "#ffffff";
const MUTED = "#555555";
const RED = "#a8070a";

/** A ring of ticks with a marker, like the dial in the app. */
function ring(value: number) {
  const mark = Math.round(Math.min(1, Math.max(0, value)) * 47);
  const lines = Array.from({ length: 48 }, (_, i) => {
    const far = Math.abs(i - mark);
    const a = (i / 48) * Math.PI * 2;
    const inner = far === 0 ? 66 : far === 1 ? 72 : far === 2 ? 78 : 82;
    const at = (r: number) => `${(100 + Math.sin(a) * r).toFixed(2)} ${(100 - Math.cos(a) * r).toFixed(2)}`;
    return `<path d="M${at(inner)}L${at(96)}" stroke="${INK}" stroke-width="${far <= 1 ? 4 : far === 2 ? 2 : 1}" opacity="${far <= 2 ? 1 : i < mark ? 0.6 : 0.28}" stroke-linecap="round"/>`;
  }).join("");
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">${lines}</svg>`)}`;
}

function Frame({ kicker, footer, children }: { kicker: string; footer: ReactNode; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: AQUA, color: INK, fontFamily: "Tarko", fontWeight: 500 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "28px 48px" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 36, fontWeight: 700 }}>
          <img src={logoUrl} width={52} height={52} alt="" style={{ marginRight: 14 }} />
          {SITE.name}
        </div>
        <div style={{ display: "flex", fontSize: 28, background: RED, color: WHITE, padding: "8px 28px", borderRadius: 99 }}>{kicker}</div>
      </div>
      <div style={{ display: "flex", flex: 1 }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "center", padding: "26px 40px 30px", background: INK, color: WHITE, borderRadius: "48px 48px 0 0", fontSize: 30 }}>
        {footer}
      </div>
    </div>
  );
}

function Half({ dark, lines }: { dark: boolean; lines: [ReactNode, string, string, string] }) {
  const [title, big, small, tag] = lines;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 564, margin: "0 18px 24px", borderRadius: 48, border: `6px solid ${INK}`, background: dark ? INK : WHITE, color: dark ? WHITE : INK }}>
      <div style={{ display: "flex", fontSize: 46, fontWeight: 700 }}>{title}</div>
      <div style={{ display: "flex", fontSize: 148, lineHeight: 1.1 }}>{big}</div>
      <div style={{ display: "flex", fontSize: 30, color: dark ? WHITE : MUTED }}>{small}</div>
      <div style={{ display: "flex", fontSize: 28, marginTop: 8, height: 36 }}>{tag}</div>
    </div>
  );
}

/** The player's own photo, or their cartoon face. Re-encoded because the renderer cannot read WebP. */
async function picture(userId: string, size: number) {
  let src = seedFaceUrl(userId);
  try {
    const url = (await photosFor([userId]))[userId];
    const res = url ? await fetch(url, { signal: AbortSignal.timeout(4000) }) : null;
    if (res?.ok) {
      const data = await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize(size * 2, size * 2).png().toBuffer();
      src = `data:image/png;base64,${data.toString("base64")}`;
    }
  } catch {
    // A missing photo must never stop the card from being drawn.
  }
  return <img src={src} width={size} height={size} alt="" style={{ borderRadius: size, border: `6px solid ${RED}`, objectFit: "cover" }} />;
}

const streakText = (n: number) => `${n}-day streak`;

export async function scoreCard(r: ResultCard) {
  const name = await words(r.name, 68, INK, 600);
  const face = await picture(r.userId, 180);
  return (
    <Frame kicker={`Daily quiz, ${r.day}`} footer="Can you beat my score?">
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 700, padding: "0 48px" }}>
        {face}
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700 }}>{name}</div>
        <div style={{ display: "flex", fontSize: 40, color: MUTED }}>{r.district}</div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 34 }}>{`${streakText(r.streak)}, rank ${r.rank} in Odisha`}</div>
      </div>
      <div style={{ display: "flex", position: "relative", alignItems: "center", justifyContent: "center", width: 500 }}>
        <img src={ring(r.total ? r.score / r.total : 0)} width={388} height={388} alt="" />
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: "100%", height: "100%", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", fontSize: 150, lineHeight: 1 }}>{String(r.score)}</div>
          <div style={{ display: "flex", fontSize: 32, color: MUTED }}>{`out of ${r.total}`}</div>
        </div>
      </div>
    </Frame>
  );
}

export async function challengeCard(c: Challenge) {
  const ahead = leader(c);
  const person = c.final ? c.top : c.creator;
  let line = "Play the daily quiz to add your score";
  if (person) {
    line = `${c.final ? "Top Player" : "Started by"} ${person.name}, ${person.district}`;
    if (person.score !== null) line += `, ${c.final ? "scored" : "last score"} ${person.score}`;
    if (person.streak) line += `, ${streakText(person.streak)}`;
  }
  const who = await words(line, 30, WHITE, 1100);
  const kicker = c.final ? outcomeText(c) : `${c.startsOn === istDay() ? "New " : ""}${c.days}-day challenge`;
  return (
    <Frame kicker={kicker} footer={who}>
      {c.sides.map((s, i) => (
        <Half
          key={s.district}
          dark={ahead ? s.district === ahead : i === 0}
          lines={[s.district, s.players ? s.average.toFixed(2) : "–", `${s.players} players`, c.final && s.district === c.winner ? "Winner" : ""]}
        />
      ))}
    </Frame>
  );
}

export async function duelCard(a: ResultCard, b: ResultCard) {
  const best = a.score === b.score ? null : a.score > b.score ? a : b;
  const footer = await words(best ? `${best.name} takes this round` : "Level scores. Play again tomorrow.", 30, WHITE, 1100);
  const sides = await Promise.all(
    [a, b].map(async (r, i) => {
      const dark = best ? best.id === r.id : i === 0;
      return { r, dark, name: await words(r.name, 40, dark ? WHITE : INK, 360), face: await picture(r.userId, 110) };
    }),
  );
  return (
    <Frame kicker="Friend duel" footer={footer}>
      {sides.map(({ r, dark, name, face }) => (
        <Half
          key={r.id}
          dark={dark}
          lines={[<div key="who" style={{ display: "flex", alignItems: "center", gap: 16 }}>{face}{name}</div>, `${r.score}/${r.total}`, r.district, streakText(r.streak)]}
        />
      ))}
    </Frame>
  );
}
