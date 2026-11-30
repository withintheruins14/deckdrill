"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import { formatClock } from "@/lib/drill/schedule";
import { setProject, useProject } from "@/lib/store/project";
import CardsStep from "./CardsStep";
import DrillsStep from "./DrillsStep";
import ExportStep from "./ExportStep";
import LanguagePicker from "./LanguagePicker";
import VoicesStep from "./VoicesStep";
import { useDrillPlan } from "./useDrillPlan";
import { stopPreview, usePreview } from "./usePreview";

const stages = [
  { id: "cards", title: "Cards", lead: "The sentences this deck will teach. Edit anything; it saves as you go." },
  { id: "voices", title: "Voices", lead: "Cast who speaks the sentences and who gives the English cues. Press play to audition any voice." },
  { id: "drills", title: "Drills", lead: "Pick a drill style, see what it's made of, then save it as an MP3 or play it right away." },
  { id: "export", title: "Anki deck", lead: "Take the same cards into Anki, with the same voices on them." },
] as const;
type StageId = (typeof stages)[number]["id"];

// The stage lives in the URL hash, so links like /studio#voices and the back button both work.
const subscribeHash = (l: () => void) => {
  window.addEventListener("hashchange", l);
  return () => window.removeEventListener("hashchange", l);
};
const useStage = (): StageId => {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  return stages.find((s) => s.id === hash)?.id ?? "cards";
};

export default function Studio() {
  const p = useProject();
  const plan = useDrillPlan(p);
  const stage = useStage();
  const preview = usePreview();
  const voices = p.speakers.length + (p.primary ? 1 : 0) + p.teachers.length;
  const voicesReady = (p.speakers.length > 0 || !!p.primary) && p.teachers.length > 0;
  const length = plan ? (p.oneFile ? p.styles : p.styles.slice(0, 1)).reduce((n, st) => n + plan.styles[st].anatomy.seconds, 0) : 0;

  const status: Record<StageId, { done: boolean; note: string }> = {
    cards: { done: p.cards.length > 0, note: p.cards.length ? `${p.cards.length} card${p.cards.length === 1 ? "" : "s"}` : "Start here" },
    voices: { done: voicesReady, note: voicesReady ? `${voices} voice${voices === 1 ? "" : "s"}` : "Choose voices" },
    drills: { done: !!plan && p.styles.length > 0, note: !p.cards.length ? "Needs cards" : !voicesReady ? "Needs voices" : length ? `About ${formatClock(length)}` : "Pick a style" },
    export: { done: false, note: p.cards.length ? `${p.cards.length} note${p.cards.length === 1 ? "" : "s"}` : "Needs cards" },
  };

  // Moving between stages starts at the top of the new one, and takes keyboard focus there.
  const top = useRef<HTMLDivElement>(null);
  const shownStage = useRef(stage);
  useEffect(() => {
    if (shownStage.current === stage) return;
    shownStage.current = stage;
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
    if (window.scrollY > y) window.scrollTo({ top: y });
    document.getElementById(`${stage}-h`)?.focus({ preventScroll: true });
  }, [stage]);
  useEffect(() => stopPreview, []);

  const at = stages.findIndex((s) => s.id === stage);
  const next = stages[at + 1];
  const prev = stages[at - 1];

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-3 px-4 pb-4 pt-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0">
            <h1 className="eyebrow">Studio</h1>
            <label htmlFor="deck" className="sr-only">Deck name</label>
            <input id="deck" value={p.deck} spellCheck={false} placeholder="Name this deck" title="Use “Parent::Child” to make a subdeck in Anki"
              onChange={(e) => setProject({ deck: e.target.value })}
              className="-ml-2 mt-0.5 w-full rounded-md border border-transparent bg-transparent px-2 py-0.5 text-2xl font-bold tracking-tight hover:border-rule focus-visible:border-pine focus-visible:outline-none" />
            <p className="text-xs text-slate">Saved in this browser as you work. “Parent::Child” makes a subdeck in Anki.</p>
          </div>
          <div>
            <label htmlFor="lang" className="text-xs font-semibold text-ink-2">Language you&apos;re learning</label>
            <LanguagePicker value={p.lang} onChange={(lang) => setProject({ lang, speakers: [], primary: undefined })} />
          </div>
        </div>
      </header>

      <div ref={top} />
      <nav aria-label="Studio stages" className="sticky top-0 z-20 border-b border-rule bg-paper/95 backdrop-blur">
        <ol className="mx-auto grid w-full max-w-7xl grid-cols-4 px-2 sm:px-4">
          {stages.map((s, i) => {
            const on = s.id === stage;
            const st = status[s.id];
            return (
              <li key={s.id} className="min-w-0">
                <a href={`#${s.id}`} aria-current={on ? "step" : undefined}
                  className={`flex items-center gap-2.5 border-b-2 px-1.5 py-2.5 sm:px-2 ${on ? "border-pine" : "border-transparent hover:border-rule-strong"}`}>
                  <span className={`nums hidden size-7 flex-none items-center justify-center rounded-full text-sm font-bold sm:flex ${on ? "bg-pine text-pine-ink" : st.done ? "bg-pine-soft text-ink" : "bg-paper-2 text-slate"}`} aria-hidden="true">
                    {st.done && !on ? <Icon name="check" size={14} /> : i + 1}
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className={`block truncate text-sm ${on ? "font-bold" : "font-semibold text-ink-2"}`}>{s.title}</span>
                    <span className="block truncate text-xs text-slate">{st.note}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-6 sm:px-6">
        {/* Every stage stays mounted: a render or a half-written card batch keeps going while you look elsewhere. */}
        {stages.map(({ id, title, lead }) => (
          <section key={id} id={`stage-${id}`} aria-labelledby={`${id}-h`} hidden={stage !== id}>
            <h2 id={`${id}-h`} tabIndex={-1} className="text-xl font-bold focus:outline-none">{title}</h2>
            <p className="mb-5 mt-0.5 max-w-3xl text-ink-2">{lead}</p>
            {id === "cards" && <CardsStep plan={plan} />}
            {id === "voices" && <VoicesStep />}
            {id === "drills" && <DrillsStep plan={plan} />}
            {id === "export" && <ExportStep />}
          </section>
        ))}

        {preview.error && <p role="alert" className="mt-5 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{preview.error}</p>}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-rule pt-4">
          {prev ? <a href={`#${prev.id}`} className="btn"><Icon name="back" /> {prev.title}</a> : <span />}
          {next && <a href={`#${next.id}`} className={`btn ${status[stage].done ? "btn-pine" : ""}`}>Next: {next.title} <Icon name="arrow" /></a>}
        </div>
      </div>

      {/* Live playback and render progress dock here, so they stay in view on every stage. */}
      <div id="studio-transport" className="sticky bottom-0 z-20 empty:hidden" />
    </div>
  );
}
