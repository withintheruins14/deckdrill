"use client";
// One line of audio at a time, anywhere in the studio: auditioning a voice or hearing a card.
// Device voices speak straight away. Paid voices go through the clip cache, so a line heard
// here isn't billed again when the drill is rendered.
import { useSyncExternalStore } from "react";
import { clipBytes } from "@/lib/audio/assemble";
import { systemVoices } from "@/lib/audio/live";
import { clipKey, type VoiceRef } from "@/lib/drill/schedule";
import { baseLang } from "@/lib/providers/catalog";
import { synthesize } from "@/lib/providers/client";

type PreviewState = { key: string; loading: boolean; error: string };

const IDLE: PreviewState = { key: "", loading: false, error: "" };
let state = IDLE;
let audio: HTMLAudioElement | null = null;
let objectUrl = "";
let run = 0;
let onStart: (() => void) | null = null;
const listeners = new Set<() => void>();

function set(next: PreviewState) {
  state = next;
  listeners.forEach((l) => l());
}

/** Something else that makes sound (the live drill) gets told before a preview starts. */
export function onPreviewStart(fn: (() => void) | null) {
  onStart = fn;
}

export function stopPreview() {
  run++;
  audio?.pause();
  audio = null;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = "";
  if (state.key && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  if (state.key || state.error) set(IDLE);
}

/** Plays a line, or stops it if `key` is already playing. A null voice means any device voice for `lang`. */
export async function togglePreview(key: string, voice: VoiceRef | null, text: string, lang: string) {
  const again = state.key === key;
  stopPreview();
  if (again) return;
  onStart?.();
  const mine = ++run;

  if (!voice || voice.provider === "system") {
    if (typeof speechSynthesis === "undefined") return set({ ...IDLE, error: "This browser can't speak with device voices." });
    const device = voice
      ? speechSynthesis.getVoices().find((v) => v.name === voice.id)
      : systemVoices(baseLang(lang)).find((v) => v.lang.replace("_", "-") === lang) ?? systemVoices(baseLang(lang))[0];
    if (!device) return set({ ...IDLE, error: `This device has no voice for that language. Add an ElevenLabs or Azure key to hear it.` });
    const u = new SpeechSynthesisUtterance(text);
    u.voice = device;
    u.lang = device.lang;
    const end = () => { if (mine === run) set(IDLE); };
    u.onend = end;
    u.onerror = end;
    set({ ...IDLE, key });
    speechSynthesis.speak(u);
    return;
  }

  set({ ...IDLE, key, loading: true });
  try {
    const bytes = await clipBytes({ key: clipKey(voice, "normal", text), voice, text, rate: "normal" }, synthesize);
    if (mine !== run) return;
    objectUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
    audio = new Audio(objectUrl);
    audio.onended = () => { if (mine === run) stopPreview(); };
    await audio.play();
    if (mine === run) set({ ...IDLE, key });
  } catch (e) {
    if (mine === run) set({ ...IDLE, error: e instanceof Error ? e.message : String(e) });
  }
}

export function usePreview(): PreviewState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => IDLE,
  );
}
