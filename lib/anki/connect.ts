"use client";
// Optional: push straight into a running Anki through the AnkiConnect add-on.
// In a browser the add-on must list this site in its webCorsOriginList setting; the desktop app
// (desktop/) exposes window.deckdrillDesktop and makes the request from its main process instead.
import { desktop } from "../desktop";
import { backHtml, safeInline, type ExportNote } from "./apkg";

const URL_ = "http://127.0.0.1:8765";

export const inDesktopApp = () => !!desktop();

async function call<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
  const body = JSON.stringify({ action, version: 6, params });
  const bridge = desktop();
  const text = bridge ? await bridge.ankiConnect(body) : await (await fetch(URL_, { method: "POST", body })).text();
  const j = JSON.parse(text) as { result: T; error: string | null };
  if (j.error) throw new Error(j.error);
  return j.result;
}

export async function ankiConnectAvailable(): Promise<boolean> {
  try {
    await call<number>("version");
    return true;
  } catch {
    return false;
  }
}

const b64 = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

/** Adds notes as the built-in "Basic" type. Returns how many were added (duplicates are skipped). */
export async function pushToAnki(notes: ExportNote[], onProgress?: (done: number, total: number) => void) {
  for (const deck of new Set(notes.map((n) => n.deck))) await call("createDeck", { deck });
  let added = 0;
  for (const [i, n] of notes.entries()) {
    let front = safeInline(n.front);
    if (n.audio) {
      await call("storeMediaFile", { filename: n.audio.name, data: b64(n.audio.bytes) });
      front += ` [sound:${n.audio.name}]`;
    }
    try {
      await call("addNote", {
        note: {
          deckName: n.deck, modelName: "Basic", fields: { Front: front, Back: backHtml(n) },
          tags: n.tags ?? [], options: { allowDuplicate: false, duplicateScope: "deck" },
        },
      });
      added++;
    } catch (e) {
      if (!/duplicate/i.test(String(e))) throw e;
    }
    onProgress?.(i + 1, notes.length);
  }
  return added;
}
