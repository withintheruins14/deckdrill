"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { clipBytes } from "@/lib/audio/assemble";
import { buildApkg, safeInline, type ExportNote } from "@/lib/anki/apkg";
import { ankiConnectAvailable, inDesktopApp, pushToAnki } from "@/lib/anki/connect";
import { useSaveableSystemVoices } from "@/lib/desktop";
import { clipKey } from "@/lib/drill/schedule";
import { assignVoices } from "@/lib/drill/voices";
import { loadSql, synthesize } from "@/lib/providers/client";
import { useProject } from "@/lib/store/project";

type AudioMode = "attach" | "system" | "none";

async function fileName(key: string) {
  const d = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(key));
  return `dd_${[...new Uint8Array(d)].slice(0, 6).map((b) => b.toString(16).padStart(2, "0")).join("")}.mp3`;
}

export default function ExportStep() {
  const p = useProject();
  // Only the speakers that actually get a card matter (a picked speaker at 0% shouldn't block audio).
  const saveable = useSaveableSystemVoices();
  const canAttach = useMemo(() => {
    if (!p.cards.length || !p.teachers.length || !(p.primary || p.speakers.length)) return false;
    const plan = assignVoices(p.cards, { primary: p.primary, primaryShare: p.primaryShare, speakers: p.speakers, teachers: p.teachers }, p.lang);
    return plan.every((d) => d.speaker.provider !== "system" || saveable.has(d.speaker.id));
  }, [p.cards, p.primary, p.primaryShare, p.speakers, p.teachers, p.lang, saveable]);
  // null = follow the voice choice: attach audio when the speakers can make files, else Anki's own voice.
  const [mode, setMode] = useState<AudioMode | null>(null);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | string[]>("");
  const [working, setWorking] = useState(false);
  const effective: AudioMode = mode === null ? (canAttach ? "attach" : "system") : mode === "attach" && !canAttach ? "system" : mode;

  async function notes(): Promise<ExportNote[]> {
    const drill = effective === "attach"
      ? assignVoices(p.cards, { primary: p.primary, primaryShare: p.primaryShare, speakers: p.speakers, teachers: p.teachers }, p.lang)
      : null;
    const out: ExportNote[] = [];
    for (const [i, c] of p.cards.entries()) {
      let audio: ExportNote["audio"];
      if (drill) {
        const d = drill[i];
        const clip = { key: clipKey(d.speaker, "normal", d.speak), voice: d.speaker, text: d.speak, rate: "normal" as const };
        setStatus(`Getting card audio ${i + 1} of ${p.cards.length}…`);
        setProgress({ done: i + 1, total: p.cards.length });
        audio = { name: await fileName(clip.key), bytes: new Uint8Array(await clipBytes(clip, synthesize)) };
      }
      out.push({ deck: p.deck.trim() || "deckdrill", front: c.front, gloss: c.gloss, note: c.note, example: c.example, tags: c.tags, audio });
    }
    return out;
  }

  async function download() {
    setError("");
    setWorking(true);
    try {
      const pkg = await buildApkg(await loadSql(), await notes(), { systemTtsLang: effective === "system" ? p.lang : undefined });
      const url = URL.createObjectURL(new Blob([new Uint8Array(pkg)], { type: "application/octet-stream" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(p.deck.split("::").pop() || "deck").replace(/[^\w\- ]+/g, "").trim() || "deck"}.apkg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus("Downloaded. Double-click the file to import it into Anki.");
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProgress(null);
      setWorking(false);
    }
  }

  async function send() {
    setError("");
    setWorking(true);
    setStatus("Looking for Anki on this computer…");
    try {
      if (!(await ankiConnectAvailable())) {
        setStatus("");
        setError(inDesktopApp()
          ? ["Open Anki with the AnkiConnect add-on installed (Tools → Add-ons → Get Add-ons, code 2055492159).", "Try again, or download the .apkg instead."]
          : ["Open Anki with the AnkiConnect add-on installed (Tools → Add-ons → Get Add-ons, code 2055492159).", `Add "${location.origin}" to its webCorsOriginList setting (Tools → Add-ons → AnkiConnect → Config), then restart Anki.`, "Try again. Safari blocks this, so use Chrome, Edge or Firefox, or download the .apkg instead."]);
        return;
      }
      const n = await notes();
      const added = await pushToAnki(n, (d, t) => { setStatus(`Adding to Anki: ${d} of ${t}`); setProgress({ done: d, total: t }); });
      setStatus(`Added ${added} new cards to “${p.deck}”${added < n.length ? ` (${n.length - added} were already there)` : ""}.`);
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setProgress(null);
      setWorking(false);
    }
  }

  if (!p.cards.length) {
    return (
      <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
        <p className="max-w-md text-ink-2">There&apos;s nothing to export yet. Add some cards, and they&apos;ll be ready to go to Anki from here.</p>
        <a href="#cards" className="btn btn-pine">Go to Cards <Icon name="arrow" /></a>
      </div>
    );
  }

  const sample = p.cards[0];
  const modes: { id: AudioMode; title: string; body: string; off?: boolean }[] = [
    { id: "attach", title: "The drill's voices", body: canAttach ? "Each sentence in the same voice as the drill. Lines you've already made are reused, so it's usually free." : "Needs ElevenLabs or Azure speakers.", off: !canAttach },
    { id: "system", title: "Anki reads it aloud", body: "Your device's own voice, inside Anki. No key, and no audio files added." },
    { id: "none", title: "No audio", body: "Just the text." },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="space-y-5">
        <fieldset>
          <legend className="font-semibold">Audio on each card</legend>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
            {modes.map((m) => (
              <label key={m.id} className="choice flex items-start gap-2.5 p-3.5">
                <input type="radio" name="audio" className="mt-1 flex-none" checked={effective === m.id} disabled={m.off} onChange={() => setMode(m.id)} />
                <span className="min-w-0">
                  <span className="block font-semibold">{m.title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-ink-2">{m.body}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" disabled={working} onClick={download}><Icon name="download" /> Download .apkg</button>
          <button type="button" className="btn" disabled={working} onClick={send}>Send to Anki on this computer</button>
        </div>

        {(status || progress) && (
          <div role="status" className="max-w-xl text-sm">
            <p className="nums">{status}</p>
            {progress && <div className="meter mt-1.5"><span style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }} /></div>}
          </div>
        )}
        {error && (
          <div role="alert" className="max-w-2xl rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm">
            {Array.isArray(error) ? (
              <>
                <p className="font-semibold text-danger">Couldn&apos;t reach Anki.</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-ink-2">{error.map((e) => <li key={e}>{e}</li>)}</ol>
              </>
            ) : <p className="text-danger">{error}</p>}
          </div>
        )}
      </div>

      <figure aria-label="Preview of the first card" className="lg:sticky lg:top-20">
        <figcaption className="mb-1.5 flex justify-between gap-3 text-xs text-slate">
          <span className="truncate">{p.deck.trim() || "deckdrill"}</span>
          <span className="flex-none">Card 1 of {p.cards.length}</span>
        </figcaption>
        <div className="panel overflow-hidden shadow-lift">
          <div className="px-5 pb-5 pt-6 text-center">
            <p className="target text-2xl">{sample.front}</p>
            {effective !== "none" && <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate"><Icon name="play" size={10} /> {effective === "attach" ? "Audio attached" : "Read by Anki"}</p>}
          </div>
          <div className="space-y-1.5 border-t border-rule bg-paper/40 px-5 py-4 text-center">
            <p className="font-medium">{sample.gloss}</p>
            {sample.note && <p className="text-sm text-ink-2" dangerouslySetInnerHTML={{ __html: safeInline(sample.note) }} />}
            {sample.example && <p className="target text-ink-2">{sample.example}</p>}
          </div>
        </div>
      </figure>
    </div>
  );
}
