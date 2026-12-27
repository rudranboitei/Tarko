"use client";
/* eslint-disable @next/next/no-img-element -- local pictures and generated SVG */
import { useEffect, useState } from "react";
import { DISTRICTS } from "@/lib/districts";
import { faceFromSeed, faceUrl } from "@/lib/face";
import { facePng } from "@/lib/face-png";
import { useT } from "@/lib/i18n";
import { ProfileSchema } from "@/lib/profile";
import { play } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { SignOut } from "./busy";
import { Doodle } from "./sketch/doodle";
import { bigButton, closeClass, Screen, Title } from "./sketch/screen";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { Field, Input } from "./ui/field";
import { Spinner } from "./ui/spinner";

type Choice = "saved" | "google" | "upload" | "face";
type Props = { seed: string; name: string; age: number | null; gender: string | null; photo: string | null; googlePhoto: string | null; district: string; next: string };

const problem = async (response: Response | null) =>
  response?.ok ? "" : ((await response?.json().catch(() => null))?.error ?? "Something went wrong. Try again.");

export function Onboarding(props: Props) {
  const t = useT();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(props.name.slice(0, 40));
  const [age, setAge] = useState(props.age ? String(props.age) : "");
  const [gender, setGender] = useState(props.gender ?? "");
  const [choice, setChoice] = useState<Choice>(props.photo ? "saved" : props.googlePhoto ? "google" : "face");
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  const [face, setFace] = useState(() => faceFromSeed(props.seed));
  const [district, setDistrict] = useState(props.district);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => () => void (file && URL.revokeObjectURL(file.url)), [file]);

  const picture =
    choice === "upload" && file ? file.url : choice === "google" ? props.googlePhoto! : choice === "saved" ? props.photo! : faceUrl(face);
  const found = DISTRICTS.filter((d) => `${d} ${t(d)}`.toLowerCase().includes(search.trim().toLowerCase()));

  function go(to: number) {
    setNote("");
    setStep(to);
    scrollTo({ top: 0 });
  }

  function nextFromName() {
    const checked = ProfileSchema.shape.name.safeParse(name);
    if (!checked.success) return setNote(checked.error.issues[0].message);
    const years = ProfileSchema.shape.age.safeParse(age ? Number(age) : undefined);
    if (!years.success) return setNote(years.error.issues[0].message);
    if (!gender) return setNote("Choose male or female");
    go(1);
  }

  function pick(chosen: File | undefined) {
    if (!chosen) return;
    if (chosen.size > 2 * 1024 * 1024) return setNote("Photo must be 2 MB or less");
    setFile({ file: chosen, url: URL.createObjectURL(chosen) });
    setChoice("upload");
    setNote("");
  }

  async function savePicture() {
    if (choice === "saved") return "";
    if (choice === "google") return problem(await fetch("/api/profile/photo/google", { method: "POST" }).catch(() => null));
    const body = new FormData();
    body.set("photo", choice === "upload" && file ? file.file : new File([await facePng(face)], "face.png", { type: "image/png" }));
    return problem(await fetch("/api/profile/photo", { method: "POST", body }).catch(() => null));
  }

  async function finish() {
    setBusy(true);
    setNote("");
    try {
      const pictureError = await savePicture();
      if (pictureError) {
        setBusy(false);
        setStep(1);
        return setNote(pictureError);
      }
      const error = await problem(
        await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, age: Number(age), gender, district }),
        }).catch(() => null),
      );
      if (error) {
        setBusy(false);
        return setNote(error);
      }
      play("finish");
      // A full load, so the header reads the finished profile.
      window.location.replace(props.next);
    } catch {
      setBusy(false);
      setNote("Something went wrong. Try again.");
    }
  }

  const chip = "flex min-h-12 cursor-pointer items-center justify-center rounded-3xl border border-[#999] px-5 text-sm text-white outline-none focus-visible:ring-3 focus-visible:ring-ring aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-[#050505] focus-within:ring-3";
  const titles = ["About you", "Your picture", "Your district"];

  return (
    <Screen
      top={
        <>
          <div className="flex min-h-11 items-center gap-3 self-stretch">
            {step > 0 && (
              <button type="button" className={closeClass} aria-label={t("Back")} data-sound="back" disabled={busy} onClick={() => go(step - 1)}>
                ←
              </button>
            )}
            <div className="h-3.5 flex-1 overflow-hidden rounded-[10px_14px_9px_13px] border-2 border-[#050505]">
              <div className="h-full bg-[#050505] transition-[width]" style={{ width: `${((step + 1) / 3) * 100}%` }} />
            </div>
            <span className="font-hand text-2xl font-bold">{step + 1}/3</span>
          </div>
          <Title className="text-5xl">{t(titles[step])}</Title>
          {step === 1 ? (
            <img className="mb-5 size-36 rounded-full border-[1.5px] border-[#050505] bg-white object-cover" src={picture} alt="" referrerPolicy="no-referrer" />
          ) : (
            <Doodle name={step === 0 ? "culture" : "temple"} width={140} className="mb-4" />
          )}
        </>
      }
    >
      {step === 0 && (
        <form className="flex flex-1 flex-col gap-4" onSubmit={(e) => (e.preventDefault(), nextFromName())}>
          <Field label={t("What should we call you?")}>
            <Input value={name} maxLength={40} autoComplete="name" onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t("Age")}>
            <Input type="number" inputMode="numeric" min={10} max={100} value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label={t("Gender")}>
            {(["male", "female"] as const).map((g) => (
              <button key={g} type="button" className={chip} data-sound="select" aria-pressed={gender === g} onClick={() => setGender(g)}>
                {t(g === "male" ? "Male" : "Female")}
              </button>
            ))}
          </div>
          {note && <Alert variant="error">{t(note)}</Alert>}
          <button type="submit" className={bigButton}>
            {t("Next")}
          </button>
        </form>
      )}

      {step === 1 && (
        <>
          <div className="flex flex-wrap justify-center gap-2.5" role="group">
            {props.photo && (
              <button type="button" className={chip} aria-pressed={choice === "saved"} onClick={() => setChoice("saved")}>
                {t("Current")}
              </button>
            )}
            {props.googlePhoto && (
              <button type="button" className={chip} aria-pressed={choice === "google"} onClick={() => setChoice("google")}>
                {t("Google photo")}
              </button>
            )}
            <label className={cn(chip, choice === "upload" && "border-white bg-white text-[#050505]")}>
              {t("Upload")}
              <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            <button type="button" className={chip} aria-pressed={choice === "face"} onClick={() => setChoice("face")}>
              {t("Cartoon face")}
            </button>
          </div>
          {choice === "face" && (
            <Button variant="ink" block onClick={() => setFace(faceFromSeed(String(Math.random())))}>
              {t("Shuffle face")}
            </Button>
          )}
          {note && <Alert variant="error">{t(note)}</Alert>}
          <button type="button" className={bigButton} onClick={() => go(2)}>
            {t("Next")}
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <Input type="search" value={search} placeholder={t("Search districts")} aria-label={t("Search districts")} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex flex-wrap justify-center gap-2.5">
            {found.map((d) => (
              <button key={d} type="button" className={chip} data-sound="select" aria-pressed={district === d} onClick={() => setDistrict(d)}>
                {t(d)}
              </button>
            ))}
          </div>
          <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-[#050505] py-2">
            {note && <Alert variant="error">{t(note)}</Alert>}
            <button type="button" className={bigButton} disabled={!district || busy} onClick={finish}>
              {busy && <Spinner />}
              {busy ? t("Saving…") : t("Let’s play")}
            </button>
          </div>
        </>
      )}
      {step === 0 && <SignOut />}
    </Screen>
  );
}
