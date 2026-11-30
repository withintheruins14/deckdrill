"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CardSteps, CardStrip, MixStrip, StripLegend } from "@/components/DrillStrip";
import Icon from "@/components/Icon";
import { renderDrill } from "@/lib/audio/assemble";
import { LivePlayer, type LiveState } from "@/lib/audio/live";
import { backToBack, DRILL_STYLES, formatClock, uniqueClips, type DrillStyle, type Step } from "@/lib/drill/schedule";
import { METHODS, VOICE_RIGHTS } from "@/lib/catalog";
import { useSaveableSystemVoices } from "@/lib/desktop";
import { synthesize } from "@/lib/providers/client";
import { setProject, useProject } from "@/lib/store/project";
import { openKeys, useSettings } from "@/lib/store/settings";
import type { DrillPlan } from "./useDrillPlan";
import { onPreviewStart, stopPreview } from "./usePreview";
import { shortVoiceName } from "./useVoiceOptions";

const slug = (s: string) => s.toLowerCase().replace(/::/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "deck";

// A rendered file: one style, or every chosen style back to back.
type Output = DrillStyle | "together";
type Result = { name: string; fileSuffix: string; url: string; orderUrl: string; seconds: number; failed: number };
type Progress = { label: string; done: number; total: number };

export default function DrillsStep({ plan }: { plan: DrillPlan | null }) {
  const p = useProject();
  const s = useSettings();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Partial<Record<Output, Result>>>({});
  const [live, setLive] = useState<{ style: DrillStyle; state: LiveState } | null>(null);
  const [paused, setPaused] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const player = useRef<LivePlayer | null>(null);

  const stopLive = () => { player.current?.stop(); player.current = null; setLive(null); setPaused(false); };
  useEffect(() => {
    onPreviewStart(() => { player.current?.stop(); player.current = null; setLive(null); setPaused(false); });
    return () => { onPreviewStart(null); player.current?.stop(); abort.current?.abort(); };
  }, []);

  // Only voices the drill actually uses count: a picked speaker that never gets a card (e.g. the
  // main speaker is on 100%) shouldn't block saving.
  // In the desktop app most device voices can be saved too; only the rest block.
  const saveable = useSaveableSystemVoices();
  const deviceVoices = useMemo(() => {
    if (!plan) return [];
    const names = new Set<string>();
    for (const st of p.styles) for (const x of plan.styles[st].steps) {
      if (x.t === "clip" && x.clip.voice.provider === "system" && !saveable.has(x.clip.voice.id)) names.add(shortVoiceName(x.clip.voice.name));
    }
    return [...names];
  }, [plan, p.styles, saveable]);
  // Device voices the desktop app will save: their OS license limits what the MP3 may be used for.
  const savedDeviceVoices = useMemo(() => {
    if (!plan) return false;
    return p.styles.some((st) => plan.styles[st].steps.some((x) => x.t === "clip" && x.clip.voice.provider === "system" && saveable.has(x.clip.voice.id)));
  }, [plan, p.styles, saveable]);
  const canSave = !!plan && p.styles.length > 0 && deviceVoices.length === 0;

  // Characters per paid voice across all chosen styles (lines shared between styles are only made once).
  const paid = useMemo(() => {
    if (!plan) return [];
    const all = new Map<string, { name: string; provider: string; chars: number }>();
    const seen = new Set<string>();
    for (const st of p.styles) for (const x of plan.styles[st].steps) {
      if (x.t !== "clip" || x.clip.voice.provider === "system" || seen.has(x.clip.key)) continue;
      seen.add(x.clip.key);
      const id = `${x.clip.voice.provider}:${x.clip.voice.id}`;
      const cur = all.get(id) ?? { name: shortVoiceName(x.clip.voice.name), provider: x.clip.voice.provider, chars: 0 };
      cur.chars += x.clip.text.length;
      all.set(id, cur);
    }
    return [...all.values()];
  }, [plan, p.styles]);

  // Always in teaching order, whichever order the boxes were ticked in.
  const chosen = DRILL_STYLES.filter((st) => p.styles.includes(st));
  const oneFile = !!p.oneFile && chosen.length > 1;
  const togetherName = chosen.map((st) => METHODS[st].name).join(", then ");

  async function render() {
    if (!plan) return;
    stopLive();
    stopPreview();
    setError("");
    abort.current = new AbortController();
    try {
      const jobs: { key: Output; name: string; fileSuffix: string; steps: Step[] }[] = oneFile
        ? [{
            key: "together",
            name: togetherName,
            fileSuffix: chosen.join("-then-"),
            steps: backToBack(chosen.map((st) => ({ label: METHODS[st].name, steps: plan.styles[st].steps }))),
          }]
        : chosen.map((st) => ({ key: st, name: METHODS[st].name, fileSuffix: st, steps: plan.styles[st].steps }));
      for (const { key, name, fileSuffix, steps } of jobs) {
        const out = await renderDrill(steps, synthesize, (pr) =>
          setProgress(pr.phase === "voices"
            ? { label: `${name}: making voice lines, ${pr.done} of ${pr.total}${pr.failed ? ` (${pr.failed} failed)` : ""}`, done: pr.done, total: pr.total }
            : { label: `${name}: building the MP3`, done: pr.done, total: pr.total }), abort.current.signal);
        if (out.failed.length === uniqueClips(steps).length) throw new Error(out.failed[0]?.error ?? "No voice lines could be made");
        setResults((r) => {
          if (r[key]) { URL.revokeObjectURL(r[key]!.url); URL.revokeObjectURL(r[key]!.orderUrl); }
          return { ...r, [key]: { name, fileSuffix, url: URL.createObjectURL(out.mp3), orderUrl: URL.createObjectURL(new Blob([out.order], { type: "text/plain" })), seconds: out.seconds, failed: out.failed.length } };
        });
        if (out.failed.length) setError(`${out.failed.length} lines couldn't be made and were left out: ${out.failed[0].error}`);
      }
      setProgress(null);
    } catch (e) {
      setProgress(null);
      if ((e as Error).name !== "AbortError") setError(e instanceof Error ? e.message : String(e));
    }
  }

  function playLive(st: DrillStyle) {
    if (!plan) return;
    stopPreview();
    player.current?.stop();
    setPaused(false);
    const pl = new LivePlayer(plan.styles[st].steps, (state) => { if (player.current === pl) setLive(state.playing ? { style: st, state } : null); });
    player.current = pl;
    pl.play();
  }

  function togglePause() {
    if (!player.current) return;
    if (paused) player.current.resume(); else player.current.pause();
    setPaused(!paused);
  }

  if (!plan) {
    const needCards = !p.cards.length;
    return (
      <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
        <p className="max-w-md text-ink-2">{needCards ? "A drill is built from your cards. Add some first, then choose voices." : "Choose at least one speaker and one English cue voice, and the drill takes shape here."}</p>
        <a href={needCards ? "#cards" : "#voices"} className="btn btn-pine">{needCards ? "Go to Cards" : "Go to Voices"} <Icon name="arrow" /></a>
      </div>
    );
  }

  const finished: Output[] = [...(results.together ? ["together" as const] : []), ...chosen.filter((st) => results[st])];
  const dock = typeof document === "undefined" ? null : document.getElementById("studio-transport");

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="sr-only">Drill styles to make</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {DRILL_STYLES.map((st) => {
            const a = plan.styles[st].anatomy;
            return (
              <label key={st} className="choice flex flex-col gap-3 p-4">
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block font-semibold">{METHODS[st].name}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-ink-2">{METHODS[st].tagline}</span>
                  </span>
                  <input type="checkbox" className="mt-1 size-4 flex-none" checked={p.styles.includes(st)}
                    onChange={(e) => setProject({ styles: e.target.checked ? [...p.styles, st] : p.styles.filter((x) => x !== st) })} />
                </span>
                <span className="flex items-baseline gap-4">
                  <span><span className="text-2xl font-bold">{formatClock(a.seconds)}</span> <span className="text-xs text-slate">long</span></span>
                  <span><span className="nums text-2xl font-bold">{Math.round(a.youShare * 100)}%</span> <span className="text-xs text-slate">you speaking</span></span>
                </span>
                <span className="block space-y-2.5">
                  <span className="block">
                    <span className="mb-1 block text-xs font-medium text-ink-2">One new card</span>
                    <CardStrip segments={a.first} label={`${METHODS[st].name}: the pattern for one new card`} />
                  </span>
                  <span className="block">
                    <span className="mb-1 block text-xs font-medium text-ink-2">The whole drill</span>
                    <MixStrip mix={a.mix} label={`${METHODS[st].name}: how the whole drill's time divides up`} />
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <StripLegend />
        <p className="text-xs text-slate">Lengths are estimates until the audio is made.</p>
      </div>

      {p.styles.length > 0 && (
        <details className="disclose">
          <summary className="w-fit text-sm font-medium text-ink-2 hover:text-ink">One new card, line by line</summary>
          <div className="mt-3 grid gap-5 md:grid-cols-2">
            {p.styles.map((st) => (
              <div key={st}>
                <p className="mb-1.5 text-xs font-semibold">{METHODS[st].name}</p>
                <CardSteps segments={plan.styles[st].anatomy.first} />
              </div>
            ))}
          </div>
        </details>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section aria-labelledby="save-h" className="panel p-4 sm:p-5">
          <h3 id="save-h" className="font-semibold">Save as MP3</h3>
          {deviceVoices.length > 0 ? (
            <>
              <p className="mt-1 text-sm text-ink-2">{deviceVoices.join(", ")} can&apos;t be saved from a browser. Choose ElevenLabs or Azure voices to make a file you can keep, or get the desktop app, which can save your computer&apos;s voices.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href="#voices" className="btn btn-sm">Change voices</a>
                {!(s.keys.elevenlabs || s.keys.azure) && <button type="button" className="btn btn-sm" onClick={openKeys}><Icon name="key" size={14} /> Add a voice key</button>}
                <a href="/download" className="btn btn-sm">Desktop app</a>
              </div>
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-2">{p.styles.length ? "Made on your device with your own key, then yours to keep." : "Choose at least one style above."}</p>
          )}

          {paid.length > 0 && (
            <table className="nums mt-3 w-full text-sm">
              <caption className="pb-1 text-left text-xs text-slate">What your voice keys will be billed, at most. Lines already made in this browser are free.</caption>
              <tbody className="divide-y divide-rule border-y border-rule">
                {paid.map((x) => (
                  <tr key={`${x.provider}${x.name}`}>
                    <th scope="row" className="py-1 text-left font-medium">{x.name} <span className="font-normal text-slate">{x.provider === "elevenlabs" ? "ElevenLabs" : "Azure"}</span></th>
                    <td className="py-1 text-right">{x.chars.toLocaleString()} characters</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {chosen.length > 1 && (
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 size-4 flex-none" checked={oneFile} onChange={(e) => setProject({ oneFile: e.target.checked })} />
              <span>Put them in one MP3: {togetherName}. Costs the same as separate files.</span>
            </label>
          )}

          <button type="button" className="btn btn-primary mt-4" disabled={!canSave || !!progress} onClick={render}>
            <Icon name={progress ? "spinner" : "download"} /> {progress ? "Rendering…" : `Render ${chosen.length > 1 && !oneFile ? `${chosen.length} MP3s` : "MP3"}`}
          </button>
          {canSave && savedDeviceVoices && (
            <p className="mt-3 text-xs text-slate">{VOICE_RIGHTS.device} <a href="/legal#voices" className="link">More on voices and licenses</a></p>
          )}
        </section>

        <section aria-labelledby="live-h" className="panel p-4 sm:p-5">
          <h3 id="live-h" className="font-semibold">Play it now</h3>
          <p className="mt-1 text-sm text-ink-2">Free and instant, with this device&apos;s voices. Lines are spoken as the drill runs, so there&apos;s no file to keep.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.styles.map((st) => (
              <button key={st} type="button" className="btn" onClick={() => playLive(st)}><Icon name="play" size={14} /> {METHODS[st].name}</button>
            ))}
            {!p.styles.length && <p className="text-sm text-slate">Choose at least one style above.</p>}
          </div>
        </section>
      </div>

      {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}

      {finished.length > 0 && (
        <section aria-labelledby="done-h">
          <h3 id="done-h" className="mb-2 font-semibold">Your drills</h3>
          <ul className="space-y-3">
            {finished.map((key) => {
              const r = results[key]!;
              return (
                <li key={key} className="panel p-4">
                  <p className="flex items-baseline justify-between gap-3"><span className="font-semibold">{r.name}</span> <span className="text-sm text-slate">{formatClock(r.seconds)}</span></p>
                  <audio controls src={r.url} className="mt-2 w-full" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a className="btn btn-sm btn-pine" href={r.url} download={`${slug(p.deck)}-${r.fileSuffix}.mp3`}><Icon name="download" size={14} /> Download MP3</a>
                    <a className="btn btn-sm" href={r.orderUrl} download={`${slug(p.deck)}-${r.fileSuffix}-order.txt`}>Card timestamps</a>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {dock && (progress || live) && createPortal(
        <div className="border-t border-rule bg-panel shadow-lift">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
            {live ? (
              <>
                <button type="button" className="icon-btn !size-10 bg-pine !text-pine-ink hover:!bg-pine" aria-label={paused ? "Resume" : "Pause"} onClick={togglePause}><Icon name={paused ? "play" : "pause"} /></button>
                <button type="button" className="icon-btn !size-10" aria-label="Stop" onClick={stopLive}><Icon name="stop" /></button>
                <div className="min-w-0 flex-1" role="status">
                  <p className="target truncate text-lg leading-tight">{live.state.label.startsWith("—") ? live.state.label.replace(/—/g, "").trim() : live.state.label || METHODS[live.style].name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="truncate text-xs text-slate">{METHODS[live.style].name}</span>
                    <div className="meter flex-1"><span style={{ width: `${(live.state.index / Math.max(1, live.state.total)) * 100}%` }} /></div>
                    <span className="nums text-xs text-slate">{Math.round((live.state.index / Math.max(1, live.state.total)) * 100)}%</span>
                  </div>
                </div>
              </>
            ) : progress && (
              <>
                <Icon name="spinner" size={18} className="text-pine" />
                <div className="min-w-0 flex-1" role="status">
                  <p className="nums truncate text-sm font-medium">{progress.label}</p>
                  <div className="meter mt-1"><span style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }} /></div>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => abort.current?.abort()}>Cancel</button>
              </>
            )}
          </div>
        </div>,
        dock,
      )}
    </div>
  );
}
