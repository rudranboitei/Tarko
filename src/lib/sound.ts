"use client";
import { useSyncExternalStore } from "react";

/**
 * All sounds are made in the browser with Web Audio: no files to download and nothing to licence.
 * Taps walk a pentatonic scale, so repeated taps never sound identical and never clash.
 * The player's face picks a "voice", so two players hear different pitches.
 */
export type SoundName = "tap" | "nav" | "back" | "select" | "lock" | "start" | "correct" | "wrong" | "finish" | "crown";

type Note = { f: number; to?: number; at?: number; len: number; vol: number; type?: OscillatorType };

const MUTE = "tk-muted";
const VOICE = "tk-voice";
const SCALE = [0, 2, 4, 7, 9];
const hz = (semi: number) => 523.25 * 2 ** (semi / 12);

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let step = 0;
let memoryMuted = false;
const listeners = new Set<() => void>();

const store = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const muted = () => memoryMuted || store(MUTE) === "1";

export function setMuted(value: boolean) {
  memoryMuted = value;
  try {
    localStorage.setItem(MUTE, value ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
  if (!value) play("select");
}

export function setVoice(semitones: number) {
  try {
    localStorage.setItem(VOICE, String(semitones));
  } catch {}
}

export const useMuted = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    muted,
    () => false,
  );

function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.connect(ctx.destination);
    out = limiter;
  }
  if (ctx.state !== "running") void ctx.resume();
  return ctx;
}

function notes(name: SoundName): Note[] {
  const s = SCALE[step % SCALE.length];
  switch (name) {
    case "tap": // bubble pop
      return [{ f: hz(s - 5), to: hz(s + 3), len: 0.09, vol: 0.22 }];
    case "nav": // marimba
      return [
        { f: hz(s), len: 0.2, vol: 0.2 },
        { f: hz(s) * 4, len: 0.05, vol: 0.05 },
      ];
    case "back":
      return [{ f: hz(s + 2), to: hz(s - 10), len: 0.13, vol: 0.18 }];
    case "select": // two tiny drops
      return [
        { f: hz(s + 7), len: 0.05, vol: 0.14 },
        { f: hz(s + 12), at: 0.05, len: 0.08, vol: 0.12 },
      ];
    case "lock": // soft wooden knock
      return [{ f: 260, to: 150, len: 0.1, vol: 0.3, type: "triangle" }];
    case "start":
      return [0, 7, 12].map((n, i) => ({ f: hz(n - 5), at: i * 0.07, len: 0.16, vol: 0.18, type: "triangle" as const }));
    case "correct":
      return [
        ...[0, 4, 7, 12].map((n, i) => ({ f: hz(n), at: i * 0.075, len: 0.26, vol: 0.2, type: "triangle" as const })),
        { f: hz(24), at: 0.3, len: 0.4, vol: 0.07 },
        { f: hz(28), at: 0.36, len: 0.4, vol: 0.05 },
      ];
    case "wrong": // a kind "uh-oh", not a buzzer
      return [
        { f: hz(-9), to: hz(-10), len: 0.18, vol: 0.24, type: "triangle" },
        { f: hz(-14), to: hz(-17), at: 0.19, len: 0.34, vol: 0.24, type: "triangle" },
      ];
    case "finish":
      return [
        ...[0, 4, 7].map((n, i) => ({ f: hz(n), at: i * 0.11, len: 0.18, vol: 0.18, type: "triangle" as const })),
        ...[12, 7, 4].map((n) => ({ f: hz(n), at: 0.36, len: 0.7, vol: 0.12, type: "triangle" as const })),
      ];
    case "crown":
      return [12, 16, 19, 24].map((n, i) => ({ f: hz(n), at: i * 0.09, len: 0.35, vol: 0.09 }));
  }
}

export function play(name: SoundName) {
  if (typeof window === "undefined" || muted()) return;
  const a = audio();
  if (!a || !out) return;
  // The verdict sounds keep one pitch for everyone so they are instantly recognisable.
  const voice = name === "correct" || name === "wrong" ? 0 : Number(store(VOICE)) || 0;
  const shift = 2 ** (voice / 12);
  for (const n of notes(name)) {
    const t = a.currentTime + (n.at ?? 0);
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = n.type ?? "sine";
    osc.frequency.setValueAtTime(n.f * shift, t);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to * shift, t + n.len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(n.vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + n.len);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + n.len + 0.02);
  }
  if (name === "tap" || name === "nav" || name === "select") step++;
}
