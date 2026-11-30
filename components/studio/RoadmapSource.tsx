"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { conceptsFor, lineage, LEVELS, ROADMAP_LOADERS, roadmapKey, splitCount, STAGES, subjectsFor, type Concept, type Roadmap } from "@/lib/curriculum";
import type { Card } from "@/lib/drill/voices";
import { LLM_PROVIDERS } from "@/lib/providers/catalog";
import { generateCards } from "@/lib/providers/client";
import { getProject, setProject, useProject } from "@/lib/store/project";
import { openKeys, useSettings } from "@/lib/store/settings";

const BATCH = 10;
const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** The roadmap for a language, loaded on demand. Null while loading or if it has none. */
function useRoadmap(lang: string) {
  const key = roadmapKey(lang);
  const [loaded, setLoaded] = useState<Roadmap | null>(null);
  useEffect(() => {
    if (!key) return;
    let live = true;
    ROADMAP_LOADERS[key]().then((r) => live && setLoaded(r)).catch(() => {});
    return () => { live = false; };
  }, [key]);
  return loaded?.lang === key ? loaded : null;
}

/**
 * Building a deck with AI: pick concepts on the language's roadmap (or type your own focus),
 * then a subject. The map also shows how many cards the deck already has on each concept.
 * Mount it with a key per roadmap, so picks don't carry over to another language.
 */
export default function RoadmapSource({ idPrefix = "" }: { idPrefix?: string }) {
  const p = useProject();
  const s = useSettings();
  const hasKey = !!s.keys[s.llm];
  const roadmap = useRoadmap(p.lang);
  const subjects = subjectsFor(roadmap);
  const [picked, setPicked] = useState<string[]>([]);
  const [topic, setTopic] = useState<string>(subjects[0].topic);
  const [count, setCount] = useState(20);
  const [focus, setFocus] = useState("");
  const [level, setLevel] = useState<Concept["level"]>("B1");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const concepts = useMemo(() => (roadmap ? conceptsFor(roadmap, p.lang) : []), [roadmap, p.lang]);
  // In roadmap order, so a deck runs from its foundations up.
  const chosen = concepts.filter((c) => picked.includes(c.id));
  // What the picks build on but was taken out stays shaded, so the lineage is still visible.
  const under = useMemo(() => new Set(chosen.flatMap((c) => lineage(roadmap!, c.id).map((a) => a.id))), [chosen, roadmap]);
  // The picks nothing else picked builds on: what this deck is really about.
  const heads = chosen.filter((c) => !under.has(c.id));
  const total = Math.min(60, Math.max(count, chosen.length));
  const covered = useMemo(() => {
    const m = new Map<string, number>();
    const ids = new Set(concepts.map((c) => c.id));
    for (const card of p.cards) for (const t of card.tags ?? []) if (ids.has(t)) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  }, [p.cards, concepts]);

  // Picking a concept brings its whole lineage with it; clicking any pick takes just that one out.
  const toggle = (id: string) => {
    setError("");
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...new Set([...cur, id, ...lineage(roadmap!, id).map((a) => a.id)])]));
  };

  async function write() {
    setError("");
    if (!chosen.length && !focus.trim()) return setError("Pick a concept on the map, or type your own focus.");
    if (!topic.trim()) return setError("Choose or describe a subject.");
    if (chosen.length && (p.deck === "My deck" || !p.deck.trim())) setProject({ deck: `${roadmap?.name ?? "Deck"}::${heads.map((c) => c.name).join(" + ")}`.slice(0, 120) });
    // With no picks, the typed focus stands in as a one-off concept.
    const jobs: Concept[] = chosen.length ? chosen : [{ id: "", level, name: "Your focus", focus: focus.trim(), after: [] }];
    const shares = splitCount(total, jobs.length);
    try {
      for (const [i, c] of jobs.entries()) {
        let made = 0;
        while (made < shares[i]) {
          const n = Math.min(BATCH, shares[i] - made);
          setBusy(`${c.name}: writing cards ${made + 1}–${made + n} of ${shares[i]}…`);
          const avoid = getProject().cards.map((x) => x.front).slice(-400);
          const cards = await generateCards({ language: p.lang, topic: topic.trim(), focus: c.focus, level: c.level, shape: "sentences", count: n, avoid });
          if (!cards.length) throw new Error("The model returned no cards. Try again or pick another model under Keys.");
          const tagged: Card[] = cards.map((x) => ({ ...x, id: newId(), tags: c.id ? [...new Set([...(x.tags ?? []), c.id])] : x.tags }));
          setProject((cur) => ({ cards: [...cur.cards, ...tagged] }));
          made += cards.length;
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      {!roadmap && <p className="text-sm text-slate" role="status"><Icon name="spinner" size={14} className="mr-1.5 inline" />Loading the {p.lang} roadmap…</p>}
      {roadmap && <fieldset>
        <legend className="text-sm font-semibold">1. What to practice</legend>
        <p className="mt-0.5 text-xs text-slate">Click a concept to pick it with everything it builds on, then click any pick to take it out. Dashed stops were taken out; numbers are cards already in this deck.</p>
        <ol className="mt-3">
          {LEVELS.map((lv, i) => {
            const here = concepts.filter((c) => c.level === lv);
            return (
              <li key={lv} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2.5" style={{ "--c": `var(--lv-${lv.toLowerCase()})` } as React.CSSProperties}>
                <span className="relative" aria-hidden="true">
                  <span className={`absolute left-1/2 top-1.5 w-1 -translate-x-1/2 bg-[var(--c)] ${i === LEVELS.length - 1 ? "bottom-2 rounded-b" : "-bottom-1.5"} ${i === 0 ? "rounded-t" : ""}`} />
                  <span className="absolute left-1/2 top-0.5 size-3.5 -translate-x-1/2 rounded-full border-[3px] border-[var(--c)] bg-panel" />
                </span>
                <div className="min-w-0 pb-3">
                  <p className="text-xs leading-5"><span className="nums font-mono font-semibold text-[var(--c)]">{lv}</span> <span className="font-semibold text-ink-2">{STAGES[lv]}</span></p>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {here.map((c) => (
                      <li key={c.id}><ConceptChip c={c} on={picked.includes(c.id)} under={under.has(c.id)} have={covered.get(c.id) ?? 0} onClick={() => toggle(c.id)} /></li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </fieldset>}

      {chosen.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-rule pt-3 text-sm">
          <p className="min-w-0">
            <span className="nums font-semibold">{chosen.length} concept{chosen.length === 1 ? "" : "s"}</span>
            <span className="text-slate"> leading up to </span>
            <span className="font-semibold">{heads.map((c) => c.name).join(", ")}</span>
          </p>
          <button type="button" className="text-sm text-slate hover:text-ink hover:underline" onClick={() => setPicked([])}>Clear</button>
        </div>
      ) : (
        <details className="disclose">
          <summary className="text-sm font-semibold text-ink-2">Or type your own focus</summary>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
            <div>
              <label htmlFor={`${idPrefix}rm-focus`} className="sr-only">Your own focus</label>
              <input id={`${idPrefix}rm-focus`} value={focus} onChange={(e) => setFocus(e.target.value)} className="field" placeholder="a grammar point, verb or theme" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}rm-level`} className="sr-only">Level</label>
              <select id={`${idPrefix}rm-level`} value={level} onChange={(e) => setLevel(e.target.value as Concept["level"])} className="field">
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </details>
      )}

      <div className="border-t border-rule pt-4">
        <label htmlFor={`${idPrefix}subject`} className="text-sm font-semibold">2. Subject</label>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {subjects.map((sub) => (
            <button key={sub.label} type="button" aria-pressed={topic === sub.topic} onClick={() => setTopic(sub.topic)}
              className={`rounded-full border px-2.5 py-1 text-sm ${topic === sub.topic ? "border-pine bg-pine text-pine-ink" : "border-rule-strong hover:bg-paper-2"}`}>
              {sub.label}
            </button>
          ))}
        </div>
        <textarea id={`${idPrefix}subject`} rows={2} value={topic} onChange={(e) => setTopic(e.target.value)} className="field mt-2 text-sm"
          placeholder="Or describe your own: a game, a show, a book, a place" />
      </div>

      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 border-t border-rule pt-4">
        <div>
          <label htmlFor={`${idPrefix}rm-count`} className="text-sm font-semibold">3. How many</label>
          <input id={`${idPrefix}rm-count`} type="number" min={1} max={60} value={count} onChange={(e) => setCount(Math.min(60, Math.max(1, Number(e.target.value) || 1)))} className="field nums mt-1 w-24" />
        </div>
      </div>

      {!hasKey && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-reel-soft px-3 py-2 text-sm">
          Writing cards uses your own {LLM_PROVIDERS[s.llm].name} key.
          <button type="button" className="btn btn-sm" onClick={openKeys}><Icon name="key" size={14} /> Add a key</button>
        </p>
      )}
      <div>
        <button type="button" className="btn btn-primary" disabled={!!busy || !hasKey || (!chosen.length && !focus.trim())} onClick={write}>
          <Icon name={busy ? "spinner" : "sparkle"} /> Write {total} cards
        </button>
        {chosen.length > 1 && <p className="mt-2 text-xs text-slate">Split across your {chosen.length} picks, foundations first, each at its own level. Then cast voices and render the drills as usual.</p>}
      </div>
      {busy && <p className="flex items-center gap-2 text-sm text-ink-2" role="status"><Icon name="spinner" size={14} /> {busy}</p>}
      {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
    </div>
  );
}

function ConceptChip({ c, on, under, have, onClick }: { c: Concept; on: boolean; under: boolean; have: number; onClick: () => void }) {
  const tone = on
    ? "border-[var(--c)] bg-[var(--c)] text-paper font-semibold"
    : under
      ? "border-dashed border-[var(--c)] bg-[color-mix(in_srgb,var(--c)_12%,transparent)] text-ink"
      : "border-rule text-ink-2 hover:border-[var(--c)] hover:text-ink";
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      title={`${c.focus}${c.demo ? " · There's a demo deck for this one" : ""}`}
      className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-left text-[0.8125rem] leading-5 ${tone}`}>
      {c.only && <span className={`font-mono text-[0.625rem] ${on ? "" : "text-slate"}`}>{c.only.map((t) => t.split("-")[1] ?? t).join("·")}</span>}
      <span>{c.name}</span>
      {have > 0 && <span className={`nums rounded px-1 text-[0.6875rem] font-semibold ${on ? "bg-paper/25" : "bg-paper-2 text-ink"}`} aria-label={`${have} cards in this deck`}>{have}</span>}
      {c.demo && <span className={`size-1.5 rounded-full ${on ? "bg-paper" : "bg-reel"}`} aria-label="has a demo deck" />}
    </button>
  );
}
