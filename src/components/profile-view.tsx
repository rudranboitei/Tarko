"use client";
/* eslint-disable @next/next/no-img-element -- local pictures and generated SVG */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { bestStreak } from "@/lib/badges";
import { DISTRICTS } from "@/lib/districts";
import { cleanFace, faceFromSeed, faceUrl, FACE_PARTS, type FaceConfig, type FacePart } from "@/lib/face";
import { facePng } from "@/lib/face-png";
import { useLang, useT } from "@/lib/i18n";
import { resetProgress, useProgress } from "@/lib/progress";
import { ProfileSchema, type ProfileStats } from "@/lib/profile";
import { play, setVoice } from "@/lib/sound";
import { istDay, streak, type WeekDay } from "@/lib/streak";
import { cn } from "@/lib/utils";
import { SignInLink } from "./busy";
import { PlayerPicture } from "./player-picture";
import { Alert } from "./ui/alert";
import { Spinner } from "./ui/spinner";

const KEY = "tk-face";
const GUEST_KEY = "tk-guest";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
const memory: Record<string, string | null> = {};
function readKey(key: string) {
  try {
    const value = localStorage.getItem(key);
    memory[key] = value;
    return value;
  } catch {
    return memory[key] ?? null;
  }
}
function writeKey(key: string, value: string | null) {
  memory[key] = value;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
  listeners.forEach((l) => l());
}

type Guest = { name: string; district: string };
const EMPTY_GUEST: Guest = { name: "", district: "" };
function parseGuest(raw: string | null): Guest {
  if (!raw) return EMPTY_GUEST;
  try {
    const data = JSON.parse(raw) as { name?: unknown; district?: unknown };
    const name = typeof data?.name === "string" ? data.name.slice(0, 30) : "";
    const district =
      typeof data?.district === "string" && (DISTRICTS as readonly string[]).includes(data.district) ? data.district : "";
    if (!name && !district) return EMPTY_GUEST;
    return { name, district };
  } catch {
    return EMPTY_GUEST;
  }
}
function writeGuest(next: Guest) {
  writeKey(GUEST_KEY, next.name || next.district ? JSON.stringify(next) : null);
}

const PART_LABELS: Record<FacePart, string> = { hair: "Hair", eyes: "Eyes", mouth: "Mouth", extra: "Extras" };

const headingClass = "font-hand text-center text-[28px] leading-none font-bold tracking-[2px] uppercase";
const buttonBase =
  "flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2 text-center text-[15px] leading-5 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60";
const redButton = cn(buttonBase, "border-[#A8070A] bg-[#A8070A] text-white");
const whiteButton = cn(buttonBase, "border-white bg-white text-[#050505]");
const lineButton = cn(buttonBase, "border-[#555] bg-transparent text-white");
const pillClass =
  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#050505] bg-white px-2.5 py-2.5 text-center text-[13px] leading-4 font-semibold whitespace-nowrap text-[#050505]";

async function photoProblem(init: RequestInit) {
  const response = await fetch("/api/profile/photo", init).catch(() => null);
  if (response?.ok) return "";
  return (await response?.json().catch(() => null))?.error ?? "Something went wrong. Try again.";
}

type Props = {
  signedIn: boolean;
  seed: string;
  name: string;
  age: number | null;
  gender: string | null;
  district: string;
  photo: string | null;
  stats: ProfileStats | null;
  week: WeekDay[];
  error: "setup" | "failed" | null;
  essentials: ReactNode | null;
};

function Meter({ value }: { value: number }) {
  return (
    <div className="mt-1 h-2 overflow-hidden rounded-lg bg-[#8884]">
      <span className="block h-full bg-[#A8070A]" style={{ width: `${value}%` }} />
    </div>
  );
}

function Tile({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-2xl border-2 border-[#444] px-1 py-2">
      <span className="font-hand block text-[34px] leading-none font-bold tracking-[2px]">{value}</span>
      <p className="text-[13px] leading-[19px] text-[#bdbdbd]">{label}</p>
    </div>
  );
}

const BADGE_ICONS = ["★", "⚡\uFE0F", "🏆", "◎"] as const;

function BadgeArt({ icon, earned }: { icon: string; earned: boolean }) {
  return (
    <svg width="112" height="126" viewBox="0 0 64 72" aria-hidden="true" className="shrink-0">
      <path d="M16 44L10 70l12-6 8 8 4-26M48 44l6 26-12-6-8 8-4-26" fill="#A8070A" />
      <circle cx="32" cy="30" r="28" fill={earned ? "#E5B64A" : "#3a3a3a"} />
      <circle cx="32" cy="30" r="21" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="3 4" />
      <text x="32" y="39" textAnchor="middle" fontSize="24" fill="#fff">
        {icon}
      </text>
    </svg>
  );
}

function BadgeCard({ icon, name, detail, value }: { icon: string; name: string; detail: string; value: number }) {
  const t = useT();
  const earned = value >= 100;
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 rounded-[20px] px-1.5 py-3 text-center",
        earned ? "bg-[#2a2108]" : "bg-[#161616]",
      )}
    >
      <BadgeArt icon={icon} earned={earned} />
      <b className="text-[15px] leading-[19px] font-bold">{t(name)}</b>
      <p className="text-[13px] leading-[19px] text-[#bdbdbd]">{detail}</p>
      <div className="mt-1 h-[5px] w-full self-stretch overflow-hidden rounded-lg bg-[#8884]">
        <span className="block h-full bg-[#A8070A]" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}

export function ProfileView(props: Props) {
  const t = useT();
  const odia = useLang() === "or";
  const titleClass = cn(
    "font-hand leading-none font-bold uppercase",
    odia ? "text-[30px] tracking-[1px]" : "text-[40px] tracking-[2px]",
  );
  const router = useRouter();
  const progress = useProgress();
  const stored = useSyncExternalStore(subscribe, () => readKey(KEY), () => null);
  const guestRaw = useSyncExternalStore(subscribe, () => readKey(GUEST_KEY), () => null);
  const guest = parseGuest(guestRaw);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<FaceConfig | null>(null);
  const [part, setPart] = useState<FacePart>("hair");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const [all, setAll] = useState(false);
  const [resetStep, setResetStep] = useState<"idle" | "confirm" | "done">("idle");

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [districtDraft, setDistrictDraft] = useState<string | null>(null);
  const [photoDraft, setPhotoDraft] = useState<string | null | undefined>(undefined);
  const name = props.signedIn ? (nameDraft ?? props.name) : guest.name;
  const district = props.signedIn ? (districtDraft ?? props.district) : guest.district;
  const photo = props.signedIn ? (photoDraft === undefined ? props.photo : photoDraft) : null;

  let parsed: unknown = null;
  try {
    parsed = stored ? JSON.parse(stored) : null;
  } catch {}
  const fallbackFace = faceFromSeed(props.seed);
  const savedFace = parsed && typeof parsed === "object" ? cleanFace(parsed, fallbackFace) : null;
  const face = draft ?? cleanFace(parsed, fallbackFace);

  const guestStats: ProfileStats = {
    streak: streak(progress.days),
    bestStreak: bestStreak(progress.days),
    accuracy: progress.done ? Math.round((progress.right / progress.done) * 100) : 0,
    correct: progress.right,
    rounds: progress.rounds,
    bestScore: null,
    mistakes: progress.miss.length,
    bestRun: 0,
    ledBattle: false,
    topics: [],
    districtRank: null,
    playedToday: progress.days.includes(istDay()),
  };
  const stats = props.stats ?? guestStats;
  const played = stats.rounds > 0;

  const xp = stats.correct * 10;
  const level = Math.floor(xp / 100) + 1;
  const bar = xp % 100;

  const attempted = stats.topics.filter((topic) => topic.total > 0);
  const weakest = attempted.length
    ? attempted.reduce((low, topic) => (topic.accuracy < low.accuracy ? topic : low))
    : stats.topics[0];

  const badges = [
    {
      icon: BADGE_ICONS[0],
      name: "First round",
      detail: stats.rounds > 0 ? t("Earned") : t("Play 1 quiz"),
      value: stats.rounds > 0 ? 100 : 0,
    },
    {
      icon: BADGE_ICONS[1],
      name: "On fire",
      detail: stats.bestStreak >= 7 ? t("Earned") : t("{n} of 7 days", { n: stats.bestStreak }),
      value: Math.min(100, Math.floor((stats.bestStreak / 7) * 100)),
    },
    {
      icon: BADGE_ICONS[2],
      name: "Top player",
      detail: stats.ledBattle ? t("Earned") : t("Lead a battle"),
      value: stats.ledBattle ? 100 : 0,
    },
    {
      icon: BADGE_ICONS[3],
      name: "Sharp shooter",
      detail:
        stats.bestRun >= 10
          ? t("Earned")
          : stats.bestRun > 0
            ? t("{n} of 10 right in a row", { n: stats.bestRun })
            : t("10 right in a row"),
      value: Math.min(100, Math.floor((stats.bestRun / 10) * 100)),
    },
  ];

  function clearNote() {
    setNote("");
    setNoteError(false);
  }

  function change(next: FaceConfig) {
    setDraft(next);
    clearNote();
  }

  function openFace() {
    setDraft(null);
    setPart("hair");
    clearNote();
    setEditing(true);
  }

  function exitFace() {
    setDraft(null);
    setPart("hair");
    clearNote();
    setEditing(false);
  }

  async function saveFace() {
    if (busy) return;
    setBusy(true);
    clearNote();
    if (props.signedIn) {
      let failed = false;
      try {
        const body = new FormData();
        body.set("photo", new File([await facePng(face)], "face.png", { type: "image/png" }));
        const response = await fetch("/api/profile/photo", { method: "POST", body }).catch(() => null);
        failed = !response?.ok;
      } catch {
        failed = true;
      }
      if (failed) {
        setBusy(false);
        setNote("Could not save the face. Try again.");
        setNoteError(true);
        return;
      }
    }
    writeKey(KEY, JSON.stringify(face));
    // Each face also gets its own tap pitch.
    setVoice(((face.hair * 2 + face.eyes * 3 + face.mouth) % 9) - 4);
    setBusy(false);
    play("finish");
    setDraft(null);
    setPart("hair");
    setEditing(false);
    setNote(props.signedIn ? "Looking good! Saved." : "Saved on this device. Sign in to show it on the ranking.");
    setNoteError(false);
    router.refresh();
  }

  async function savePhoto(init: RequestInit) {
    setBusy(true);
    clearNote();
    const error = await photoProblem(init);
    setBusy(false);
    if (error) {
      setNote(error);
      setNoteError(true);
      return;
    }
    setPhotoDraft(undefined);
    setNote("Saved");
    setNoteError(false);
    router.refresh();
  }

  function upload(file: File | undefined) {
    if (!file || busy) return;
    if (file.size > 2 * 1024 * 1024) {
      setNote("Photo must be 2 MB or less");
      setNoteError(true);
      return;
    }
    const body = new FormData();
    body.set("photo", file);
    void savePhoto({ method: "POST", body });
  }

  async function removePicture() {
    if (busy) return;
    setBusy(true);
    clearNote();
    if (props.signedIn) {
      const error = await photoProblem({ method: "DELETE" });
      if (error) {
        setBusy(false);
        setNote(error);
        setNoteError(true);
        return;
      }
    }
    writeKey(KEY, null);
    setDraft(null);
    setPhotoDraft(null);
    setBusy(false);
    setNote("Removed");
    setNoteError(false);
    router.refresh();
  }

  async function saveProfile(nextName: string, nextDistrict: string) {
    const checked = ProfileSchema.safeParse({ name: nextName, age: props.age, gender: props.gender, district: nextDistrict });
    if (!checked.success) {
      setNote(checked.error.issues[0].message);
      setNoteError(true);
      return false;
    }
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(checked.data),
    }).catch(() => null);
    if (!response?.ok) {
      const message = (await response?.json().catch(() => null))?.error ?? "Something went wrong. Try again.";
      setNote(message);
      setNoteError(true);
      return false;
    }
    setNameDraft(checked.data.name);
    setDistrictDraft(checked.data.district);
    clearNote();
    router.refresh();
    return true;
  }

  function changeName(value: string) {
    if (!props.signedIn) {
      writeGuest({ ...guest, name: value });
      return;
    }
    setNameDraft(value);
  }

  function blurName() {
    if (!props.signedIn) return;
    if (name === props.name) {
      setNameDraft(null);
      return;
    }
    void saveProfile(name, district);
  }

  function changeDistrict(value: string) {
    if (!props.signedIn) {
      writeGuest({ ...guest, district: value });
      return;
    }
    setDistrictDraft(value);
    if (value !== props.district) void saveProfile(name, value);
  }

  function resetTap() {
    if (resetStep === "idle") setResetStep("confirm");
    else if (resetStep === "confirm") {
      resetProgress();
      setResetStep("done");
    }
  }

  if (editing) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-[#050505] text-white">
        <header className="flex shrink-0 flex-col items-center gap-2 bg-white px-5 pt-4 pb-[18px] text-center text-[#050505]">
          <div className="grid h-10 w-full grid-cols-[44px_1fr_44px] items-center">
            <button
              type="button"
              onClick={exitFace}
              aria-label={t("Close")}
              data-sound="back"
              className="grid h-10 w-11 cursor-pointer place-items-center font-sans text-[30px] leading-none text-[#050505]"
            >
              ×
            </button>
            <h1 className={titleClass}>{t("Your face")}</h1>
            <span aria-hidden="true" />
          </div>
          <img src={faceUrl(face)} alt="" className="block size-[170px] shrink-0" />
        </header>
        <section className="flex flex-1 flex-col gap-3 bg-[#050505] p-4 text-white">
          <div className="flex w-full gap-2.5" role="group" aria-label={t("Face part")}>
            {(Object.keys(FACE_PARTS) as FacePart[]).map((key) => (
              <button
                key={key}
                type="button"
                className={cn(
                  "flex min-h-[54px] flex-1 cursor-pointer items-center justify-center rounded-2xl border-2 px-1 py-2 text-center text-[15px] leading-5 font-bold",
                  part === key ? "border-white bg-white text-[#050505]" : "border-[#555] bg-transparent text-white",
                )}
                aria-pressed={part === key}
                data-sound="select"
                onClick={() => setPart(key)}
              >
                {t(PART_LABELS[key])}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {FACE_PARTS[part].map((value, i) => (
              <button
                key={value}
                type="button"
                className={cn(
                  "aspect-square cursor-pointer rounded-2xl border-[3px] border-transparent bg-white p-1",
                  face[part] === i && "border-[#A8070A] ring-2 ring-[#A8070A]",
                )}
                aria-pressed={face[part] === i}
                aria-label={`${t(PART_LABELS[part])} ${i + 1}`}
                data-sound="select"
                onClick={() => change({ ...face, [part]: i })}
              >
                <img src={faceUrl({ ...face, [part]: i })} alt="" className="block size-full" />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={lineButton}
            data-sound="select"
            onClick={() => change(faceFromSeed(String(Math.random())))}
          >
            {t("Surprise me")}
          </button>
          <div className="flex-1" />
          {note && (
            <p role="status" className="text-center text-[13px] leading-[19px] text-[#e8868a]">
              {t(note)}
            </p>
          )}
          <button type="button" className={redButton} disabled={busy} onClick={saveFace}>
            {busy && <Spinner />}
            {t("Use this face")}
          </button>
          <button type="button" className={lineButton} data-sound="back" onClick={exitFace}>
            {t("Cancel")}
          </button>
        </section>
      </main>
    );
  }

  let avatar: ReactNode;
  if (photo) {
    avatar = (
      <img
        src={photo}
        alt={t("Your photo")}
        className="size-[120px] shrink-0 rounded-full border-[3px] border-[#050505] bg-[#eee] object-cover"
      />
    );
  } else if (savedFace) {
    avatar = <img src={faceUrl(savedFace)} alt={t("Your photo")} className="size-[120px] shrink-0" />;
  } else {
    avatar = (
      <PlayerPicture
        name={name}
        alt={t("Your photo")}
        className="size-[120px] border-[3px] border-[#050505] bg-[#eee]"
        textClassName="text-[44px]"
      />
    );
  }

  const resetLabel =
    resetStep === "idle" ? "Reset progress" : resetStep === "confirm" ? "Tap again to erase all progress" : "Progress reset";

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
          <h1 className={titleClass}>{t("My profile")}</h1>
          <span aria-hidden="true" />
        </div>

        {avatar}

        <div className="flex w-full gap-2.5">
          {props.signedIn ? (
            <label title={t("JPG, PNG or WebP, up to 2 MB.")} className={pillClass}>
              {t("Upload photo")}
              <input
                type="file"
                className="sr-only"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  upload(file);
                }}
              />
            </label>
          ) : (
            <SignInLink next="/me" className={pillClass}>
              {t("Upload photo")}
            </SignInLink>
          )}
          <button type="button" className={pillClass} data-sound="select" onClick={openFace}>
            {t("Make a face")}
          </button>
          {(photo || savedFace) && (
            <button type="button" className={pillClass} disabled={busy} onClick={removePicture}>
              {t("Remove")}
            </button>
          )}
        </div>

        <p
          role="status"
          className={cn(
            "max-w-full text-center text-[13px] leading-[19px]",
            noteError ? "text-[#A8070A]" : "text-[#666]",
          )}
        >
          {note ? t(note) : ""}
        </p>

        <input
          className="h-10 w-full min-w-0 self-stretch rounded-xl border-2 border-[#050505] bg-white px-2.5 py-2.5 text-left text-[13px] leading-4 font-semibold text-[#050505] outline-none placeholder:text-[#888] focus-visible:ring-3 focus-visible:ring-ring/30"
          aria-label={t("Your name")}
          placeholder={t("Your name")}
          maxLength={30}
          autoComplete="off"
          value={name}
          onChange={(e) => changeName(e.target.value)}
          onBlur={blurName}
        />

        <select
          className="h-[42px] w-full min-w-0 self-stretch rounded-xl border-2 border-[#050505] bg-white px-2.5 py-2.5 text-left text-[13px] leading-[18px] font-semibold text-[#050505] outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          aria-label={t("Your district")}
          value={district}
          onChange={(e) => changeDistrict(e.target.value)}
        >
          <option value="">{t("Choose your district")}</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {t(d)}
            </option>
          ))}
        </select>

        <div className="w-full self-stretch">
          <div className="flex justify-between text-[13px] leading-[19px] text-[#666]">
            <p>
              <b>
                {t("Level")} {level}
              </b>
            </p>
            <p>{bar} / 100 XP</p>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-lg bg-[#8884]">
            <span className="block h-full bg-[#A8070A]" style={{ width: `${bar}%` }} />
          </div>
        </div>
      </header>

      <section className="flex flex-1 flex-col gap-3 bg-[#050505] p-4 text-white">
        {props.error && (
          <Alert variant="error">
            {t(
              props.error === "setup"
                ? "Sign-in is not set up yet. Add the Supabase values to .env.local and restart."
                : "Sign-in did not finish. Please try again.",
            )}
          </Alert>
        )}

        <Link href="/daily" data-sound="start" className={redButton}>
          {t(played ? "Play today’s quiz" : "Play your first quiz")}
        </Link>

        {played ? (
          <>
            {stats.districtRank && (
              <div className="flex items-center gap-3 rounded-2xl border-2 border-[#444] px-3.5 py-3">
                <span className="font-hand shrink-0 text-[44px] leading-none font-bold tracking-[2px]">
                  #{stats.districtRank.rank}
                </span>
                <div className="min-w-0">
                  <b className="block text-[16px] leading-5 font-bold">
                    {t("In {district}", {
                      district: stats.districtRank.district ? t(stats.districtRank.district) : t("your district"),
                    })}
                  </b>
                  <p className="text-[13px] leading-[19px] text-[#bdbdbd]">
                    {stats.districtRank.battle
                      ? t("You added {n} points to this battle.", { n: stats.districtRank.points })
                      : t("You have {n} points for your district.", { n: stats.districtRank.points })}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center">
              <Tile value={stats.streak} label={t("Day streak")} />
              <Tile value={`${stats.accuracy}%`} label={t("Accuracy")} />
              <Tile value={stats.correct} label={t("Correct")} />
            </div>

            <button type="button" className={lineButton} aria-expanded={all} onClick={() => setAll((v) => !v)}>
              {t(all ? "Show less" : "See all stats")}
            </button>

            {all && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <Tile value={stats.rounds} label={t("Rounds")} />
                <Tile value={stats.bestScore ?? "–"} label={t("Best score")} />
                <Tile value={stats.mistakes} label={t("Mistakes")} />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#444] px-3.5 py-3 text-center">
            <h2 className={headingClass}>{t("No scores yet")}</h2>
            <p className="text-[13px] leading-[19px] text-[#bdbdbd]">
              {t("Play your first round to unlock your streak, accuracy and district rank.")}
            </p>
          </div>
        )}

        {played && (
          <>
            <h2 className={headingClass}>{t("This week")}</h2>
            <div className="grid grid-cols-7 gap-1.5" role="group" aria-label={t("This week")}>
              {props.week.map((d) => (
                <div
                  key={d.day}
                  className={cn(
                    "grid aspect-square place-items-center rounded-xl border-2 text-[13px] leading-none font-bold",
                    d.today ? "border-[#A8070A] bg-[#A8070A] text-white" : "border-[#444] text-white",
                  )}
                >
                  {d.label}
                </div>
              ))}
            </div>
            <p className="text-center text-[13px] leading-[19px] text-[#bdbdbd]">
              {stats.playedToday
                ? t("You played today. Come back tomorrow to keep your {n}-day streak.", { n: stats.streak })
                : stats.streak > 0
                  ? t("Play today to keep your {n}-day streak.", { n: stats.streak })
                  : t("Play today to start a streak.")}
            </p>

            {stats.topics.length > 0 && (
              <>
                <h2 className={headingClass}>{t("Topic accuracy")}</h2>
                {stats.topics.map((topic) => (
                  <div key={topic.id}>
                    <div className="flex justify-between text-[13px] leading-[19px] text-[#bdbdbd]">
                      <p>{t(topic.label)}</p>
                      <p>{topic.accuracy}%</p>
                    </div>
                    <Meter value={topic.accuracy} />
                  </div>
                ))}
                {weakest && (
                  <Link href={`/quiz/${weakest.id}`} data-sound="start" className={whiteButton}>
                    {t("Practice {topic}", { topic: t(weakest.label) })}
                  </Link>
                )}
              </>
            )}
          </>
        )}

        <h2 className={headingClass}>{t("Badges")}</h2>
        <div className="grid grid-cols-2 gap-2.5 text-center">
          {badges.map((badge) => (
            <BadgeCard key={badge.name} icon={badge.icon} name={badge.name} detail={badge.detail} value={badge.value} />
          ))}
        </div>

        {played && stats.mistakes > 0 && (
          <Link href="/quiz/mistakes" data-sound="start" className={whiteButton}>
            {t("Retry {n} mistakes", { n: stats.mistakes })}
          </Link>
        )}

        {props.signedIn ? (
          props.essentials && (
            <div data-sheet className="flex flex-col gap-3">
              {props.essentials}
            </div>
          )
        ) : (
          <>
            <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#444] px-3.5 py-3 text-center">
              <p className="text-[13px] leading-[19px] text-[#bdbdbd]">
                {t("Sign in to save progress, play for your district and appear on the ranking.")}
              </p>
              <SignInLink next="/me" className={redButton}>
                {t("Sign in with Google")}
              </SignInLink>
            </div>
            <button type="button" className={lineButton} onClick={resetTap}>
              {t(resetLabel)}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
