"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { pickRecorderType, toMp3 } from "@/lib/audio/record";
import { clipKey, type VoiceRef } from "@/lib/drill/schedule";
import { cloneVoice, listVoices, synthesize, type ListedVoice } from "@/lib/providers/client";
import { setProject, useProject } from "@/lib/store/project";
import { openKeys, useSettings } from "@/lib/store/settings";

const SCRIPTS = [
  {
    lang: "Spanish",
    text: "Cuando llegué al valle, la granja estaba casi abandonada. Había que arreglar la cerca, limpiar el establo y sembrar antes de que llegaran las lluvias. Los primeros días no sabía ni por dónde empezar, pero los vecinos me ayudaron sin que se lo pidiera. Ahora, cada mañana, salgo con el café en la mano y miro los campos. Si me hubieran dicho hace un año que viviría aquí, no lo habría creído. ¿Quién iba a decir que un lugar tan pequeño se convertiría en mi casa?",
  },
  {
    lang: "English",
    text: "I've always learned languages best by listening first. On long drives I play the same lesson again and again until the sentences start to feel like mine. Some days I repeat every line out loud; other days I just let it wash over me. What surprised me most was how much easier it became once I stopped worrying about mistakes and simply copied the rhythm of the speakers. That's the whole idea: hear it, say it, and hear it again.",
  },
];

type Take = { id: string; label: string; file: File; seconds: number; url: string; quiet: boolean };

export default function VoiceClone() {
  const s = useSettings();
  const p = useProject();
  const [takes, setTakes] = useState<Take[]>([]);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [name, setName] = useState("My voice");
  const [consent, setConsent] = useState(false);
  const [denoise, setDenoise] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [mine, setMine] = useState<ListedVoice[]>([]);
  const [canClone, setCanClone] = useState<boolean | null>(null);
  const [testUrl, setTestUrl] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Only the latest request may update the page, so an answer for a half-typed key can't land last.
  const latest = useRef(0);
  const refresh = () => {
    const n = ++latest.current;
    return listVoices("elevenlabs")
      .then((r) => { if (n === latest.current) { setMine(r.voices.filter((v) => v.cloned)); setCanClone(r.account?.canClone ?? null); setError(""); } })
      .catch((e) => { if (n === latest.current) setError(String(e.message ?? e)); });
  };
  useEffect(() => {
    if (!s.keys.elevenlabs) return;
    const t = setTimeout(refresh, 400);
    return () => { clearTimeout(t); latest.current++; };
  }, [s.keys.elevenlabs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);

  const total = takes.reduce((n, t) => n + t.seconds, 0);

  async function addTake(blob: Blob, label: string) {
    setStatus("Preparing the recording…");
    try {
      const { file, seconds, peak } = await toMp3(blob, `${label}.mp3`);
      setTakes((t) => [...t, { id: crypto.randomUUID(), label, file, seconds, url: URL.createObjectURL(file), quiet: peak < 0.1 }]);
      setStatus("");
    } catch {
      setStatus("");
      setError("Couldn't read that audio. Try a WAV, MP3 or M4A file.");
    }
  }

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      const type = pickRecorderType();
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        addTake(new Blob(chunks, { type: r.mimeType }), `take-${takes.length + 1}`);
      };
      r.start();
      rec.current = r;
      setRecording(true);
      setElapsed(0);
      const t0 = Date.now();
      timer.current = setInterval(() => setElapsed((Date.now() - t0) / 1000), 250);
    } catch {
      setError("Microphone access was blocked. Allow it in your browser's site settings, or upload a recording instead.");
    }
  }

  function stop() {
    rec.current?.stop();
    rec.current = null;
    setRecording(false);
    if (timer.current) clearInterval(timer.current);
  }

  function makeMain(v: { id: string; name: string }) {
    const ref: VoiceRef = { provider: "elevenlabs", id: v.id, name: v.name, lang: p.lang };
    setProject({ primary: ref, primaryShare: p.primaryShare || 0.75 });
    setStatus(`${v.name} will speak ${Math.round((p.primaryShare || 0.75) * 100)}% of the sentences in the studio.`);
  }

  async function test(v: { id: string; name: string }) {
    setError("");
    try {
      const voice: VoiceRef = { provider: "elevenlabs", id: v.id, name: v.name, lang: "es-MX" };
      const text = "Si me hubieran dicho hace un año que viviría aquí, no lo habría creído.";
      const bytes = await synthesize({ key: clipKey(voice, "normal", text), voice, text, rate: "normal" });
      setTestUrl(URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" })));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function create() {
    setError("");
    setStatus("Creating your voice…");
    try {
      const v = await cloneVoice(name.trim(), takes.map((t) => t.file), consent, denoise);
      setStatus(`Created “${v.name}”.`);
      makeMain(v);
      await refresh();
      await test(v);
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  if (!s.keys.elevenlabs) {
    return (
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-xl">Voice cloning runs in your own ElevenLabs account (Starter plan or higher). Add your ElevenLabs key to begin.</p>
        <button type="button" className="btn btn-primary" onClick={openKeys}><Icon name="key" /> Add your key</button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {mine.length > 0 && (
        <section aria-labelledby="mine">
          <h2 id="mine" className="text-xl font-bold">Your voices on ElevenLabs</h2>
          <ul className="panel mt-3 divide-y divide-rule px-4">
            {mine.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>{v.name}{sameId(p.primary, v.id) && <span className="ml-2 text-sm text-pine">main speaker in the studio</span>}</span>
                <span className="flex gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => test(v)}><Icon name="play" size={12} /> Hear a test sentence</button>
                  <button type="button" className="btn btn-sm btn-pine" onClick={() => makeMain(v)}>Use in the studio</button>
                </span>
              </li>
            ))}
          </ul>
          {testUrl && <audio controls autoPlay src={testUrl} className="mt-3 w-full" />}
        </section>
      )}

      <section aria-labelledby="record" className="space-y-4">
        <h2 id="record" className="flex items-center gap-2.5 text-xl font-bold"><Step n={1} /> {mine.length ? "Make another voice" : "Record your voice"}</h2>
        {canClone === false && <p className="text-sm text-danger">Your ElevenLabs plan doesn&apos;t include voice cloning. It starts on the Starter plan.</p>}
        <p className="max-w-2xl text-ink-2">
          Read one or both passages in a quiet room, at your normal pace, close to the mic. One to three minutes in total works best. If you&apos;re learning the language, reading the Spanish passage helps the clone pick up how you sound in it.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {SCRIPTS.map((sc) => (
            <blockquote key={sc.lang} className="panel p-4 sm:p-5">
              <p className="eyebrow">{sc.lang}</p>
              <p className={`mt-1 ${sc.lang === "Spanish" ? "target text-lg" : ""}`}>{sc.text}</p>
            </blockquote>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {recording ? (
            <button type="button" className="btn btn-primary" onClick={stop}>
              <span className="pulse size-2.5 rounded-full bg-danger" aria-hidden="true" /> Stop recording <span className="nums font-normal">{Math.floor(elapsed)}s</span>
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={start}><Icon name="mic" /> Start recording</button>
          )}
          <label className="btn cursor-pointer">
            <Icon name="upload" /> Upload a recording
            <input type="file" accept="audio/*" multiple className="sr-only"
              onChange={(e) => Array.from(e.target.files ?? []).forEach((f) => addTake(f, f.name.replace(/\.[^.]+$/, "")))} />
          </label>
        </div>

        {takes.length > 0 && (
          <ul className="space-y-2">
            {takes.map((t) => (
              <li key={t.id} className="panel flex flex-wrap items-center gap-3 p-2 pl-3.5">
                <span className="nums w-28 truncate text-sm">{t.label}, {Math.round(t.seconds)}s</span>
                <audio controls src={t.url} className="min-w-0 flex-1" />
                {t.quiet && <span className="text-xs text-danger">Very quiet. Move closer to the mic.</span>}
                <button type="button" className="icon-btn" aria-label={`Remove ${t.label}`} onClick={() => setTakes((x) => x.filter((y) => y.id !== t.id))}><Icon name="x" size={14} /></button>
              </li>
            ))}
            <li className={`nums pt-1 text-sm ${total < 30 ? "text-danger" : "text-ink-2"}`}>
              <div className="meter mb-1.5 max-w-md"><span style={{ width: `${Math.min(100, (total / 120) * 100)}%` }} /></div>
              {Math.round(total)} seconds in total{total < 30 ? ". Record at least 30 seconds, ideally one to three minutes." : total > 240 ? ". That's more than needed; four minutes is the upload limit." : "."}
            </li>
          </ul>
        )}
      </section>

      <section aria-labelledby="create" className="max-w-2xl space-y-4">
        <h2 id="create" className="flex items-center gap-2.5 text-xl font-bold"><Step n={2} /> Create the voice</h2>
        <div>
          <label htmlFor="vname" className="text-sm font-semibold">Name</label>
          <input id="vname" className="field mt-1" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </div>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>This is my own voice, or I have the speaker&apos;s permission to clone it. I&apos;ll only use it for my own study. (<a href="/legal#voices" className="underline hover:text-ink">Voices and licenses</a>)</span>
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={denoise} onChange={(e) => setDenoise(e.target.checked)} />
          <span>Remove background noise (only if the room was noisy; it can dull a clean recording)</span>
        </label>
        <button type="button" className="btn btn-primary" disabled={!consent || total < 30 || total > 240 || !name.trim() || recording || canClone === false} onClick={create}>
          Create my voice
        </button>
        {status && <p className="text-sm" role="status">{status} {status.includes("studio") && <Link href="/studio#voices" className="link">Go to the studio</Link>}</p>}
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        {!mine.length && testUrl && <audio controls autoPlay src={testUrl} className="w-full" />}
      </section>
    </div>
  );
}

const Step = ({ n }: { n: number }) => <span aria-hidden="true" className="nums flex size-7 items-center justify-center rounded-full bg-pine text-sm text-pine-ink">{n}</span>;

const sameId = (a: VoiceRef | undefined, id: string) => a?.provider === "elevenlabs" && a.id === id;
