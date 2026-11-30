"use client";

import { useEffect, useState } from "react";
import { whenVoicesReady } from "@/lib/audio/live";
import type { VoiceRef } from "@/lib/drill/schedule";
import { baseLang, langName } from "@/lib/providers/catalog";
import { listVoices, type Account, type ListedVoice } from "@/lib/providers/client";
import { useSettings } from "@/lib/store/settings";

const KEY_SETTLE_MS = 400;

export type VoiceOption = { ref: VoiceRef; name: string; detail: string; cloned?: boolean };

/** "Eddy (Spanish (Mexico))" → "Eddy". Device voices carry their language in the name. */
export const shortVoiceName = (name: string) => name.replace(/\s*\(.*$/, "") || name;

// macOS ships these sound effects and character voices alongside the real ones. They can't teach anyone a language.
const NOVELTY = new Set("Albert,Bad News,Bahh,Bells,Boing,Bubbles,Cellos,Fred,Good News,Jester,Junior,Kathy,Organ,Ralph,Superstar,Trinoids,Whisper,Wobble,Zarvox".split(","));
// macOS's older, robotic voices: usable, so they stay, but listed after the better ones.
const DATED = new Set("Eddy,Flo,Grandma,Grandpa,Reed,Rocko,Sandy,Shelley".split(","));

const sys = (v: SpeechSynthesisVoice): VoiceOption => {
  const lang = v.lang.replace("_", "-");
  return { ref: { provider: "system", id: v.name, name: v.name, lang }, name: shortVoiceName(v.name), detail: langName(lang) };
};

/** Real voices for a language, one per name, closest accent first. Some engines list a voice twice. */
function deviceVoices(all: SpeechSynthesisVoice[], want: string): VoiceOption[] {
  const prefix = baseLang(want);
  const seen = new Set<string>();
  return all
    .filter((v) => baseLang(v.lang) === prefix && !NOVELTY.has(shortVoiceName(v.name)) && !seen.has(v.name) && seen.add(v.name))
    .map(sys)
    .sort((a, b) =>
      Number(DATED.has(a.name)) - Number(DATED.has(b.name))
      || Number(b.ref.lang === want) - Number(a.ref.lang === want)
      || a.name.localeCompare(b.name));
}

/** Every voice the visitor can use for a role, from their keys plus this device's own voices. */
export function useVoiceOptions(lang: string) {
  const s = useSettings();
  const [system, setSystem] = useState<SpeechSynthesisVoice[]>([]);
  const [eleven, setEleven] = useState<ListedVoice[]>([]);
  const [azure, setAzure] = useState<ListedVoice[]>([]);
  const [account, setAccount] = useState<Account>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reload, setReload] = useState(0);
  const [pending, setPending] = useState({ system: true, elevenlabs: false, azure: false });
  const done = (k: keyof typeof pending) => setPending((x) => ({ ...x, [k]: false }));

  useEffect(() => {
    whenVoicesReady().then((v) => { setSystem(v); done("system"); });
    // Some engines (the desktop app's included) report their voices late: pick them up when they do.
    if (typeof speechSynthesis === "undefined") return;
    const update = () => setSystem(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", update);
    return () => speechSynthesis.removeEventListener("voiceschanged", update);
  }, []);
  // Keys change on every keystroke in Settings: wait for the key to settle, and drop answers
  // for a key that has since changed so a stale "invalid key" can't overwrite a good one.
  useEffect(() => {
    if (!s.keys.elevenlabs) { setEleven([]); setAccount(null); setErrors((e) => ({ ...e, elevenlabs: "" })); done("elevenlabs"); return; }
    let live = true;
    setPending((x) => ({ ...x, elevenlabs: true }));
    const t = setTimeout(() => {
      listVoices("elevenlabs")
        .then((r) => { if (live) { setEleven(r.voices); setAccount(r.account); setErrors((e) => ({ ...e, elevenlabs: "" })); } })
        .catch((e) => { if (live) setErrors((x) => ({ ...x, elevenlabs: String(e.message ?? e) })); })
        .finally(() => { if (live) done("elevenlabs"); });
    }, KEY_SETTLE_MS);
    return () => { live = false; clearTimeout(t); };
  }, [s.keys.elevenlabs, reload]);
  useEffect(() => {
    if (!s.keys.azure) { setAzure([]); setErrors((e) => ({ ...e, azure: "" })); done("azure"); return; }
    let live = true;
    setPending((x) => ({ ...x, azure: true }));
    const t = setTimeout(() => {
      listVoices("azure")
        .then((r) => { if (live) { setAzure(r.voices); setErrors((e) => ({ ...e, azure: "" })); } })
        .catch((e) => { if (live) setErrors((x) => ({ ...x, azure: String(e.message ?? e) })); })
        .finally(() => { if (live) done("azure"); });
    }, KEY_SETTLE_MS);
    return () => { live = false; clearTimeout(t); };
  }, [s.keys.azure, s.azureRegion, reload]);

  const forRole = (role: "speaker" | "teacher"): VoiceOption[] => {
    const want = role === "speaker" ? lang : "en-US";
    const prefix = baseLang(want);
    const el: VoiceOption[] = eleven.map((v) => ({
      ref: { provider: "elevenlabs", id: v.id, name: v.name, lang: want },
      name: v.name,
      detail: v.cloned ? "Your clone" : langName(want),
      cloned: v.cloned,
    }));
    const az: VoiceOption[] = azure
      .filter((v) => baseLang(v.lang) === prefix)
      .sort((a, b) => Number(b.lang === want) - Number(a.lang === want))
      .map((v) => ({ ref: { provider: "azure", id: v.id, name: v.name, lang: v.lang }, name: v.name, detail: [langName(v.lang), v.gender].filter(Boolean).join(" · ") }));
    return [...el.sort((a, b) => Number(!!b.cloned) - Number(!!a.cloned)), ...az, ...deviceVoices(system, want)];
  };

  const loading = pending.system || pending.elevenlabs || pending.azure;
  return { forRole, account, errors, loading, refresh: () => setReload((n) => n + 1), hasPaid: !!(s.keys.elevenlabs || s.keys.azure) };
}

export const sameVoice = (a?: VoiceRef, b?: VoiceRef) => !!a && !!b && a.provider === b.provider && a.id === b.id;
