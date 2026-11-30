"use client";
// Visitor keys and preferences. Keys live only in this browser: sessionStorage by default
// (gone when the tab closes), localStorage when the visitor ticks "remember on this device".
import { useSyncExternalStore } from "react";
import type { LlmProvider } from "../providers/catalog";

export type Settings = {
  remember: boolean;
  llm: LlmProvider;
  models: Partial<Record<LlmProvider, string>>;
  keys: { anthropic?: string; openai?: string; google?: string; elevenlabs?: string; azure?: string };
  azureRegion: string;
};

const DEFAULTS: Settings = { remember: false, llm: "anthropic", models: {}, keys: {}, azureRegion: "eastus" };
const KEY = "deckdrill.settings";

function storage(kind: "local" | "session"): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function load(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  for (const kind of ["local", "session"] as const) {
    try {
      const raw = storage(kind)?.getItem(KEY);
      if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch {}
  }
  return DEFAULTS;
}

let state: Settings | null = null;
const listeners = new Set<() => void>();
const current = () => (state ??= load());

export function setSettings(patch: Partial<Settings> | ((s: Settings) => Partial<Settings>)) {
  const s = current();
  state = { ...s, ...(typeof patch === "function" ? patch(s) : patch) };
  const raw = JSON.stringify(state);
  try {
    if (state.remember) {
      storage("local")?.setItem(KEY, raw);
      storage("session")?.removeItem(KEY);
    } else {
      storage("session")?.setItem(KEY, raw);
      storage("local")?.removeItem(KEY);
    }
  } catch {}
  listeners.forEach((l) => l());
}

/** Opens the Keys panel from anywhere, so a missing key can be fixed where it's noticed. */
export const OPEN_KEYS_EVENT = "deckdrill:open-keys";
export const openKeys = () => window.dispatchEvent(new Event(OPEN_KEYS_EVENT));

export function forgetKeys() {
  setSettings({ keys: {}, remember: false });
}

// Keys remembered on this device are shared with other open tabs: pick up their changes.
function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  state = load();
  listeners.forEach((l) => l());
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(l);
      return () => {
        listeners.delete(l);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    current,
    () => DEFAULTS,
  );
}

export const getSettings = current;
