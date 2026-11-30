"use client";
// The studio's working project (cards, voices, styles), autosaved in this browser. No keys here.
import { useSyncExternalStore } from "react";
import { DRILL_STYLES, type DrillStyle, type VoiceRef } from "../drill/schedule";
import type { Card } from "../drill/voices";

export type Project = {
  deck: string;
  lang: string;
  cards: Card[];
  primary?: VoiceRef;
  primaryShare: number;
  speakers: VoiceRef[];
  teachers: VoiceRef[];
  styles: DrillStyle[];
  /** Save the chosen styles back to back in one MP3 instead of one file each. */
  oneFile?: boolean;
};

const DEFAULTS: Project = { deck: "My deck", lang: "es-MX", cards: [], primaryShare: 0.75, speakers: [], teachers: [], styles: [...DRILL_STYLES] };
const KEY = "deckdrill.project";

/** Saved projects can hold styles that no longer exist. A project left with none gets the default. */
export function knownStyles(saved: string[]): DrillStyle[] {
  const kept = saved.filter((s): s is DrillStyle => (DRILL_STYLES as readonly string[]).includes(s));
  return saved.length && !kept.length ? [...DRILL_STYLES] : kept;
}

function load(): Project {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.styles)) saved.styles = knownStyles(saved.styles);
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
}

let state: Project | null = null;
const listeners = new Set<() => void>();
const current = () => (state ??= load());

export function setProject(patch: Partial<Project> | ((p: Project) => Partial<Project>)) {
  const p = current();
  state = { ...p, ...(typeof patch === "function" ? patch(p) : patch) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((l) => l());
}

export function useProject(): Project {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    current,
    () => DEFAULTS,
  );
}

export const getProject = current;
