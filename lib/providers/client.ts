"use client";
// Browser calls to the stateless relay. Each request carries the visitor's key in a header.
import type { GenerateRequest, GeneratedCard } from "../cards/generate";
import { renderSystemVoice } from "../desktop";
import type { Clip } from "../drill/schedule";
import { getSettings } from "../store/settings";
import { LLM_PROVIDERS, type TtsProvider } from "./catalog";

export type ListedVoice = { id: string; name: string; lang: string; gender?: string; cloned?: boolean };
export type Account = { plan?: string; used?: number; limit?: number; canClone?: boolean } | null;

async function errorText(res: Response) {
  try {
    const j = await res.json();
    return j.error ?? `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

function keyFor(provider: TtsProvider | "anthropic" | "openai" | "google") {
  const k = getSettings().keys[provider];
  if (!k) throw new Error(`Add your ${provider === "azure" ? "Azure Speech" : provider === "elevenlabs" ? "ElevenLabs" : LLM_PROVIDERS[provider].name} key in Settings`);
  return k;
}

export async function synthesize(clip: Clip): Promise<ArrayBuffer> {
  const { provider } = clip.voice;
  // Only the desktop app can turn this device's voices into a file; in a browser this throws.
  if (provider === "system") return renderSystemVoice(clip.voice.id, clip.voice.lang, clip.text, clip.rate === "slow");
  const res = await fetch("/api/relay/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-key": keyFor(provider) },
    body: JSON.stringify({ provider, voice: clip.voice.id, text: clip.text, rate: clip.rate, region: getSettings().azureRegion }),
  });
  if (!res.ok) throw new Error(await errorText(res));
  return res.arrayBuffer();
}

export async function listVoices(provider: TtsProvider): Promise<{ voices: ListedVoice[]; account: Account }> {
  const res = await fetch("/api/relay/voices", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-key": keyFor(provider) },
    body: JSON.stringify({ provider, region: getSettings().azureRegion }),
  });
  if (!res.ok) throw new Error(await errorText(res));
  return res.json();
}

export async function cloneVoice(name: string, files: File[], consent: boolean, denoise: boolean) {
  const form = new FormData();
  form.set("name", name);
  form.set("consent", consent ? "yes" : "no");
  form.set("denoise", denoise ? "yes" : "no");
  files.forEach((f) => form.append("files", f, f.name));
  const res = await fetch("/api/relay/clone", { method: "POST", headers: { "x-user-key": keyFor("elevenlabs") }, body: form });
  if (!res.ok) throw new Error(await errorText(res));
  return (await res.json()) as { id: string; name: string };
}

export async function generateCards(request: GenerateRequest): Promise<GeneratedCard[]> {
  const s = getSettings();
  const res = await fetch("/api/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-key": keyFor(s.llm) },
    body: JSON.stringify({ provider: s.llm, model: s.models[s.llm] || LLM_PROVIDERS[s.llm].defaultModel, request }),
  });
  if (!res.ok) throw new Error(await errorText(res));
  return (await res.json()).cards;
}

let sqlPromise: Promise<import("sql.js").SqlJsStatic> | null = null;
export function loadSql() {
  return (sqlPromise ??= import("sql.js").then((m) => m.default({ locateFile: () => "/sql-wasm.wasm" })));
}
