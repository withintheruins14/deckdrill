"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import type { Provider, VoiceRef } from "@/lib/drill/schedule";
import { useSaveableSystemVoices } from "@/lib/desktop";
import { AZURE_SUGGESTED, baseLang, langName } from "@/lib/providers/catalog";
import { setProject, useProject } from "@/lib/store/project";
import { openKeys } from "@/lib/store/settings";
import PreviewButton from "./PreviewButton";
import { sameVoice, shortVoiceName, useVoiceOptions, type VoiceOption } from "./useVoiceOptions";

type Role = "main" | "speakers" | "cue";
const MAX_VOICES = 4;
const PROVIDER_NAMES: Record<Provider, string> = { elevenlabs: "ElevenLabs", azure: "Azure", system: "This device" };

// Something for a voice to say before the deck has any cards.
const SAMPLES: Record<string, string> = {
  es: "Hoy quedamos en vernos después del trabajo.",
  pt: "Hoje combinamos de nos ver depois do trabalho.",
  fr: "Nous avons décidé de nous voir après le travail.",
  it: "Oggi ci vediamo dopo il lavoro.",
  de: "Wir treffen uns heute nach der Arbeit.",
  pl: "Spotkamy się dzisiaj po pracy.",
  ja: "今日は仕事のあとで会いましょう。",
  zh: "我们今天下班以后见面吧。",
  ko: "오늘 퇴근하고 만나요.",
};
const CUE_SAMPLE = "We agreed to meet after work.";

export default function VoicesStep() {
  const p = useProject();
  const v = useVoiceOptions(p.lang);
  const saveable = useSaveableSystemVoices();
  const speakers = v.forRole("speaker");
  const teachers = v.forRole("teacher");
  const [role, setRole_] = useState<Role>("speakers");
  const setRole = (r: Role) => {
    setRole_(r);
    if (window.matchMedia("(max-width: 1023px)").matches) document.getElementById("library")?.scrollIntoView({ block: "start" });
  };

  // Sensible first picks once every voice list has loaded: Azure's suggested neural voices,
  // else non-cloned ElevenLabs or device voices. (Your clone is offered as the main speaker instead.)
  useEffect(() => {
    if (v.loading) return;
    if (!p.speakers.length && speakers.length) {
      const pref = (AZURE_SUGGESTED[p.lang] ?? []).map((id) => speakers.find((o) => o.ref.id === id)).filter(Boolean) as VoiceOption[];
      setProject({ speakers: (pref.length ? pref : speakers.filter((o) => !o.cloned).slice(0, 2)).map((o) => o.ref) });
    }
    if (!p.teachers.length && teachers.length) {
      const pref = AZURE_SUGGESTED["en-US"].map((id) => teachers.find((o) => o.ref.id === id)).filter(Boolean) as VoiceOption[];
      setProject({ teachers: (pref.length ? pref : teachers.filter((o) => !o.cloned).slice(0, 1)).map((o) => o.ref) });
    }
  }, [v.loading, speakers.length, teachers.length, p.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const liveOnly = (x: VoiceRef) => x.provider === "system" && !saveable.has(x.id);
  const chosen = [p.primary, ...p.speakers, ...p.teachers].filter(Boolean) as VoiceRef[];
  const stuck = [...new Set(chosen.filter(liveOnly).map((x) => shortVoiceName(x.name)))];
  const hasClone = speakers.some((o) => o.cloned);
  const language = langName(p.lang);

  // Lines for each voice to audition with: the deck's own first card when there is one.
  const sayTarget = p.cards[0]?.speak ?? p.cards[0]?.front ?? SAMPLES[baseLang(p.lang)] ?? "";
  const sayCue = p.cards[0]?.gloss ?? CUE_SAMPLE;

  const share = Math.round(p.primaryShare * 100);
  const mainPct = p.primary ? (p.speakers.length ? share : 100) : 0;
  const mix = [
    ...(p.primary ? [{ ref: p.primary, pct: mainPct }] : []),
    ...p.speakers.map((ref) => ({ ref, pct: (100 - mainPct) / p.speakers.length })),
  ];

  const chip = (x: VoiceRef, say: string, lang: string, remove: () => void) => (
    <li key={`${x.provider}:${x.id}`} className="flex items-center gap-0.5 rounded-full border border-rule bg-paper py-0.5 pl-0.5 pr-1">
      <PreviewButton previewKey={`chip:${x.provider}:${x.id}`} voice={x} text={say} lang={lang} label={`Hear ${shortVoiceName(x.name)}`} disabled={!say} />
      <span className="min-w-0 truncate text-sm font-medium">{shortVoiceName(x.name)}</span>
      <button type="button" className="icon-btn !size-6" aria-label={`Remove ${shortVoiceName(x.name)}`} onClick={remove}><Icon name="x" size={12} /></button>
    </li>
  );

  return (
    <div className="space-y-5">
      {Object.entries(v.errors).filter(([, e]) => e).map(([k, e]) => <p key={k} className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{e}</p>)}

      {!v.hasPaid && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-reel-soft px-3.5 py-2.5 text-sm">
          <span className="min-w-0 flex-1 basis-72">You&apos;re using this device&apos;s voices: free, and they play live. For natural voices and MP3s you can keep, add an ElevenLabs or Azure key.</span>
          <button type="button" className="btn btn-sm" onClick={openKeys}><Icon name="key" size={14} /> Add a voice key</button>
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-3 lg:sticky lg:top-20">
          <RoleCard id="speakers" role={role} onSelect={setRole} title={`${language} speakers`} hint={p.primary ? `Take turns on the other ${100 - share}% of cards.` : "Take turns, card by card."} count={p.speakers.length} max={MAX_VOICES}>
            {p.speakers.length > 0 && <ul className="mt-2.5 flex flex-wrap gap-1.5">{p.speakers.map((x) => chip(x, sayTarget, p.lang, () => setProject({ speakers: p.speakers.filter((y) => !sameVoice(y, x)) })))}</ul>}
          </RoleCard>

          <RoleCard id="cue" role={role} onSelect={setRole} title="English cue voice" hint="Gives the meaning before each sentence." count={p.teachers.length} max={MAX_VOICES}>
            {p.teachers.length > 0 && <ul className="mt-2.5 flex flex-wrap gap-1.5">{p.teachers.map((x) => chip(x, sayCue, "en-US", () => setProject({ teachers: p.teachers.filter((y) => !sameVoice(y, x)) })))}</ul>}
          </RoleCard>

          <RoleCard id="main" role={role} onSelect={setRole} title="Main speaker" optional hint="One voice, often your own, on most cards.">
            {p.primary ? (
              <>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">{chip(p.primary, sayTarget, p.lang, () => setProject({ primary: undefined }))}</ul>
                <label htmlFor="share" className="nums mt-3 flex justify-between text-sm font-medium">
                  <span>Speaks on</span><span>{share}% of cards</span>
                </label>
                <input id="share" type="range" min={0} max={100} step={5} className="mt-1 w-full" value={share} onChange={(e) => setProject({ primaryShare: Number(e.target.value) / 100 })} />
              </>
            ) : !hasClone && (
              <p className="mt-1.5 text-sm text-ink-2"><Link href="/voice" className="link inline-flex items-center gap-1"><Icon name="mic" size={14} /> Clone your own voice</Link> and it can go here.</p>
            )}
          </RoleCard>

          {mix.length > 0 && (
            <div className="px-1 pt-1">
              <h3 className="text-xs font-semibold text-ink-2">Who speaks the {language}</h3>
              <ul className="mt-1.5 space-y-1">
                {mix.map(({ ref, pct }) => (
                  <li key={`${ref.provider}:${ref.id}`} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs">
                    <span className="truncate text-ink-2">{shortVoiceName(ref.name)}</span>
                    <span className="meter"><span style={{ width: `${pct}%` }} /></span>
                    <span className="nums text-right text-ink-2">{Math.round(pct)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <Library role={role} language={language} p={p} options={role === "cue" ? teachers.filter((o) => !o.cloned) : role === "main" ? speakers : speakers.filter((o) => !sameVoice(o.ref, p.primary))}
          liveOnly={liveOnly} loading={v.loading} say={role === "cue" ? sayCue : sayTarget} lang={role === "cue" ? "en-US" : p.lang} />
      </div>

      {v.account && (
        <div className="max-w-md text-sm text-ink-2">
          <p className="nums">ElevenLabs {String(v.account.plan ?? "")} plan: {Number(v.account.used ?? 0).toLocaleString()} of {Number(v.account.limit ?? 0).toLocaleString()} credits used this month</p>
          <div className="meter mt-1.5"><span style={{ width: `${Math.min(100, (Number(v.account.used ?? 0) / Math.max(1, Number(v.account.limit ?? 1))) * 100)}%` }} /></div>
        </div>
      )}

      {chosen.length > 0 && (
        <p className="flex items-start gap-2 text-sm text-ink-2">
          {stuck.length ? (
            <><Icon name="alert" className="mt-0.5 text-slate" /> <span>{stuck.join(", ")} can play live but can&apos;t be saved to an MP3 from a browser. Choose ElevenLabs or Azure voices to download drills.</span></>
          ) : (
            <><Icon name="check" className="mt-0.5 text-pine" /> Every chosen voice can be saved to MP3.</>
          )}
        </p>
      )}
    </div>
  );
}

function RoleCard({ id, role, onSelect, title, hint, optional, count, max, children }: {
  id: Role; role: Role; onSelect: (r: Role) => void; title: string; hint: string; optional?: boolean; count?: number; max?: number; children?: React.ReactNode;
}) {
  const on = role === id;
  return (
    <div className={`panel p-3.5 ${on ? "border-pine shadow-[inset_0_0_0_1px_var(--pine)]" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold">{title} {optional && <span className="text-sm font-normal text-slate">optional</span>}</h3>
          <p className="text-sm leading-snug text-slate">{hint}</p>
        </div>
        <button type="button" className={`btn btn-sm flex-none ${on ? "btn-pine" : ""}`} aria-pressed={on} onClick={() => onSelect(id)}>
          {on ? "Choosing" : "Change"}{max ? <span className="nums font-normal opacity-80">{count}/{max}</span> : null}
        </button>
      </div>
      {children}
    </div>
  );
}

function Library({ role, language, p, options, liveOnly, loading, say, lang }: {
  role: Role; language: string; p: ReturnType<typeof useProject>; options: VoiceOption[]; liveOnly: (x: VoiceRef) => boolean; loading: boolean; say: string; lang: string;
}) {
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState<Provider | "all">("all");

  const counts = useMemo(() => {
    const c: Partial<Record<Provider, number>> = {};
    for (const o of options) c[o.ref.provider] = (c[o.ref.provider] ?? 0) + 1;
    return c;
  }, [options]);
  const providers = Object.keys(counts) as Provider[];
  const active = provider !== "all" && counts[provider] ? provider : "all";
  const q = query.trim().toLowerCase();
  const shown = options.filter((o) => (active === "all" || o.ref.provider === active) && (!q || `${o.name} ${o.detail}`.toLowerCase().includes(q)));

  const chosen = role === "main" ? (p.primary ? [p.primary] : []) : role === "speakers" ? p.speakers : p.teachers;
  const full = role !== "main" && chosen.length >= MAX_VOICES;

  function toggle(ref: VoiceRef, on: boolean) {
    if (role === "main") {
      // Your main voice shouldn't also be in the rotation.
      setProject((cur) => ({ primary: ref, speakers: cur.speakers.filter((x) => !sameVoice(x, ref)) }));
    } else if (role === "speakers") {
      setProject((cur) => ({ speakers: on ? cur.speakers.filter((x) => !sameVoice(x, ref)) : [...cur.speakers, ref] }));
    } else {
      setProject((cur) => ({ teachers: on ? cur.teachers.filter((x) => !sameVoice(x, ref)) : [...cur.teachers, ref] }));
    }
  }

  const title = role === "cue" ? "English voices" : `${language} voices`;

  return (
    <section aria-labelledby="library" className="panel min-w-0">
      <div className="space-y-2.5 border-b border-rule p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 id="library" className="scroll-mt-20 font-semibold">{title}</h3>
          <p className="text-sm text-slate" aria-live="polite">
            {role === "main" ? "Choose one" : full ? `That's ${MAX_VOICES}. Remove one to add another.` : `Choose up to ${MAX_VOICES}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-40 flex-1">
            <Icon name="search" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate" />
            <label htmlFor="voice-search" className="sr-only">Search voices</label>
            <input id="voice-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search voices" className="field py-1 pl-8 text-sm" />
          </div>
          {providers.length > 1 && (
            <div className="segmented" role="group" aria-label="Filter by provider">
              <button type="button" aria-pressed={active === "all"} onClick={() => setProvider("all")}>All</button>
              {providers.map((x) => (
                <button key={x} type="button" aria-pressed={active === x} onClick={() => setProvider(x)}>{PROVIDER_NAMES[x]} <span className="nums font-normal text-slate">{counts[x]}</span></button>
              ))}
            </div>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-slate">
          {loading ? "Looking for voices…" : q ? `No voices match “${query}”.` : `No voices for this language yet. Add an ElevenLabs or Azure key, or check your device's speech settings.`}
        </p>
      ) : (
        <ul className="max-h-[32rem] divide-y divide-rule overflow-y-auto">
          {shown.map((o) => {
            const on = chosen.some((c) => sameVoice(c, o.ref));
            const id = `voice-${role}-${o.ref.provider}-${o.ref.id}`;
            const disabled = !on && full;
            return (
              <li key={`${o.ref.provider}:${o.ref.id}`} className={`flex items-center gap-2 px-2.5 py-1 ${on ? "bg-pine-soft/50" : ""}`}>
                <PreviewButton previewKey={`lib:${role}:${o.ref.provider}:${o.ref.id}`} voice={o.ref} text={say} lang={lang} label={`Hear ${o.name}`} />
                <label htmlFor={id} className={`flex min-w-0 flex-1 items-center gap-3 py-1 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-medium">{o.name}</span>
                    <span className="block truncate text-xs text-slate">{o.detail}</span>
                  </span>
                  <span className="flex flex-none items-center gap-1.5">
                    {o.cloned && <span className="badge badge-pine">Your voice</span>}
                    <span className="badge">{PROVIDER_NAMES[o.ref.provider]}</span>
                    {liveOnly(o.ref) && <span className="badge badge-reel hidden sm:inline-flex" title="Plays live in the browser, but can't be saved to an MP3">Live only</span>}
                  </span>
                  <input id={id} type={role === "main" ? "radio" : "checkbox"} name={role === "main" ? "main-voice" : undefined} className="size-4 flex-none"
                    checked={on} disabled={disabled} onChange={() => toggle(o.ref, on)} />
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {(counts.elevenlabs || counts.azure) && (
        <p className="border-t border-rule px-3.5 py-2 text-xs text-slate">Hearing an ElevenLabs or Azure voice uses a few characters of your key. Each line is kept, so it isn&apos;t billed again in the drill.</p>
      )}
    </section>
  );
}
