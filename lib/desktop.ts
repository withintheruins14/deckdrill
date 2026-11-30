"use client";
// The desktop app (desktop/) loads this site and exposes window.deckdrillDesktop from its preload.
// In a normal browser it's absent and everything here falls back to browser behaviour.
import { useEffect, useState } from "react";
import { whenVoicesReady } from "./audio/live";

type DesktopBridge = {
  platform: string;
  ankiConnect(body: string): Promise<string>;
  systemVoices?(voices: { name: string; lang: string }[]): Promise<string[]>;
  systemTts?(request: { name: string; lang: string; text: string; slow: boolean }): Promise<Uint8Array>;
};

export const desktop = (): DesktopBridge | undefined =>
  typeof window === "undefined" ? undefined : (window as { deckdrillDesktop?: DesktopBridge }).deckdrillDesktop;

let saveable: Promise<Set<string>> | null = null;

/** Names of this device's voices the desktop app can render to a file (empty in a browser). */
export function saveableSystemVoices(): Promise<Set<string>> {
  const bridge = desktop();
  if (!bridge?.systemVoices) return Promise.resolve(new Set());
  return (saveable ??= whenVoicesReady()
    .then(async (vs) => {
      // Voices can arrive late (Electron often reports none at first): don't cache an empty answer.
      if (!vs.length) saveable = null;
      return new Set(vs.length ? await bridge.systemVoices!(vs.map((v) => ({ name: v.name, lang: v.lang.replace("_", "-") }))) : []);
    })
    .catch(() => {
      saveable = null;
      return new Set<string>();
    }));
}

/** Same as saveableSystemVoices, for render: empty until the app has answered. */
export function useSaveableSystemVoices() {
  const [names, setNames] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (!desktop()?.systemVoices) return;
    let live = true;
    const check = () => saveableSystemVoices().then((n) => { if (live) setNames(n); });
    check();
    speechSynthesis.addEventListener("voiceschanged", check);
    return () => {
      live = false;
      speechSynthesis.removeEventListener("voiceschanged", check);
    };
  }, []);
  return names;
}

export async function renderSystemVoice(name: string, lang: string, text: string, slow: boolean): Promise<ArrayBuffer> {
  const bridge = desktop();
  if (!bridge?.systemTts || !(await saveableSystemVoices()).has(name)) {
    throw new Error("System voices play live and can't be saved to a file");
  }
  const bytes = await bridge.systemTts({ name, lang, text, slow });
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
