"use client";

import { useEffect, useMemo, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import demo from "@/lib/demo/farm.json";
import { readApkg } from "@/lib/anki/apkg";
import { chunkSentence, speakable } from "@/lib/drill/text";
import type { Card } from "@/lib/drill/voices";
import { LLM_PROVIDERS } from "@/lib/providers/catalog";
import { generateCards, loadSql } from "@/lib/providers/client";
import { getProject, setProject, useProject } from "@/lib/store/project";
import { openKeys, useSettings } from "@/lib/store/settings";
import PreviewButton from "./PreviewButton";
import RoadmapSource from "./RoadmapSource";
import { roadmapKey } from "@/lib/curriculum";
import type { DrillPlan } from "./useDrillPlan";

type Tab = "write" | "import" | "paste" | "demo";
const tabs: { id: Tab; label: string; icon: IconName; blurb: string }[] = [
  { id: "demo", label: "Demo deck", icon: "deck", blurb: "Start from a ready-made Spanish deck. No key needed." },
  { id: "write", label: "Write with AI", icon: "sparkle", blurb: "Pick what to practice from your language's roadmap, then a subject. Your own AI key writes the cards." },
  { id: "import", label: "Import", icon: "upload", blurb: "Bring in an .apkg from Anki. It's read here, not uploaded." },
  { id: "paste", label: "Paste", icon: "paste", blurb: "Paste sentences and their meanings, one card per line." },
];
const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const BATCH = 10;
const PAGE = 200;

type Undo = { message: string; cards: Card[]; deck: string; lang: string };

export default function CardsStep({ plan }: { plan: DrillPlan | null }) {
  const p = useProject();
  const [undo, setUndo] = useState<Undo | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(t);
  }, [undo]);
  // Anything that drops cards can be taken back, so none of it needs a confirmation dialog.
  const remember = (message: string) => { const c = getProject(); setUndo({ message, cards: c.cards, deck: c.deck, lang: c.lang }); };

  return (
    <>
      {p.cards.length === 0 ? (
        <div className="mx-auto max-w-4xl">
          <Sources tiles remember={remember} />
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <CardList plan={plan} remember={remember} />
          <aside aria-label="Add cards" className="order-first lg:sticky lg:top-20 lg:order-none">
            <details className="disclose panel p-4 lg:hidden">
              <summary className="font-semibold">Add more cards</summary>
              <div className="mt-3"><Sources remember={remember} idPrefix="m-" /></div>
            </details>
            <div className="panel hidden p-4 lg:block">
              <h3 className="mb-3 font-semibold">Add more cards</h3>
              <Sources remember={remember} />
            </div>
          </aside>
        </div>
      )}
      {undo && (
        <div role="status" className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-ink px-4 py-2.5 text-sm text-paper shadow-lift">
          <span>{undo.message}</span>
          <button type="button" className="font-semibold text-reel underline underline-offset-2"
            onClick={() => { setProject({ cards: undo.cards, deck: undo.deck, lang: undo.lang }); setUndo(null); }}>
            Undo
          </button>
        </div>
      )}
    </>
  );
}

function Sources({ tiles, remember, idPrefix = "" }: { tiles?: boolean; remember: (message: string) => void; idPrefix?: string }) {
  const p = useProject();
  const s = useSettings();
  const [tab, setTab] = useState<Tab>(p.cards.length ? "write" : "demo");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [imported, setImported] = useState<{ name: string; cards: Card[] }[] | null>(null);
  const [addedDecks, setAddedDecks] = useState<string[]>([]);
  const [pasted, setPasted] = useState("");
  const [dragging, setDragging] = useState(false);
  const hasKey = !!s.keys[s.llm];

  const add = (cards: Card[], replace = false) => setProject((cur) => ({ cards: replace ? cards : [...cur.cards, ...cards] }));

  async function write(form: FormData) {
    setError("");
    const total = Math.min(60, Math.max(1, Number(form.get("count")) || 10));
    const base = {
      language: p.lang,
      topic: String(form.get("topic") ?? "").trim(),
      focus: String(form.get("focus") ?? "").trim(),
      level: String(form.get("level")) as "B2",
      shape: String(form.get("shape")) as "sentences",
    };
    if (!base.topic) return setError("Describe a topic or setting first.");
    let made = 0;
    try {
      while (made < total) {
        const count = Math.min(BATCH, total - made);
        setBusy(`Writing cards ${made + 1}–${made + count} of ${total}…`);
        const avoid = getProject().cards.map((c) => c.front).slice(-400);
        const cards = await generateCards({ ...base, count, avoid });
        if (!cards.length) throw new Error("The model returned no cards. Try again or pick another model under Keys.");
        add(cards.map((c) => ({ ...c, id: newId() })));
        made += cards.length;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }

  async function importFile(file: File) {
    setError("");
    setBusy("Reading the deck…");
    try {
      const decks = readApkg(await loadSql(), new Uint8Array(await file.arrayBuffer()));
      if (!decks.length) throw new Error("No cards found in that file");
      setImported(decks);
      setAddedDecks([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file. Export it from Anki as an .apkg and try again.");
    } finally {
      setBusy("");
    }
  }

  const parsed = useMemo(() => pasted.split(/\r?\n/).map((line) => line.split(/\t|\s\|\s|;\s?/)).filter((x) => x[0]?.trim() && x[1]?.trim()), [pasted]);
  function addPasted() {
    if (!parsed.length) return setError("Put one card per line: the sentence, a tab (or “ | ”), then the English meaning.");
    setError("");
    add(parsed.map(([front, gloss, note, example]) => ({ id: newId(), front: front.trim(), gloss: gloss.trim(), note: note?.trim(), example: example?.trim() })));
    setPasted("");
  }

  function loadDemo(d: (typeof demo.subdecks)[number]) {
    const deck = `deckdrill demo::${d.name}`;
    if (p.cards.length) remember(`Replaced your ${p.cards.length} cards with ${d.name}.`);
    add(d.cards as Card[], true);
    // Voices picked for another language wouldn't speak this one.
    setProject((cur) => (cur.lang === "es-MX" ? { deck } : { deck, lang: "es-MX", speakers: [], primary: undefined }));
  }

  const field = (id: string) => `${idPrefix}${id}`;
  const twoCol = tiles ? "sm:grid-cols-2" : "";
  const span = tiles ? "sm:col-span-2" : "";

  return (
    <div>
      <div role="tablist" aria-label="Where the cards come from" className={tiles ? "grid grid-cols-2 gap-3 lg:grid-cols-4" : "segmented"}>
        {tabs.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => { setTab(t.id); setError(""); }}
            className={tiles ? "choice flex flex-col items-start justify-start p-3.5" : ""}>
            {tiles ? (
              <>
                <span className="flex items-center gap-2 font-semibold"><Icon name={t.icon} /> {t.label}</span>
                <span className="mt-1 block text-sm leading-snug text-ink-2">{t.blurb}</span>
              </>
            ) : t.label.replace(" with AI", "").replace(" deck", "")}
          </button>
        ))}
      </div>

      <div role="tabpanel" className={tiles ? "panel mt-4 p-4 sm:p-5" : "mt-4"}>
        {tab === "write" && roadmapKey(p.lang) && <RoadmapSource key={roadmapKey(p.lang)} idPrefix={idPrefix} />}

        {tab === "write" && !roadmapKey(p.lang) && (
          <form className={`grid gap-4 ${twoCol}`} action={write}>
            {!hasKey && (
              <p className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-reel-soft px-3 py-2 text-sm ${span}`}>
                Writing cards uses your own {LLM_PROVIDERS[s.llm].name} key.
                <button type="button" className="btn btn-sm" onClick={openKeys}><Icon name="key" size={14} /> Add a key</button>
              </p>
            )}
            <div className={span}>
              <label htmlFor={field("topic")} className="text-sm font-semibold">Topic or setting</label>
              <textarea id={field("topic")} name="topic" rows={2} className="field mt-1" placeholder="Life on a farm in a small valley: crops, animals, neighbors, the seasons" />
            </div>
            <div className={span}>
              <label htmlFor={field("focus")} className="text-sm font-semibold">Grammar or vocabulary focus <span className="font-normal text-slate">(optional)</span></label>
              <input id={field("focus")} name="focus" className="field mt-1" placeholder="would have / should have / could have" />
            </div>
            <div className={`grid grid-cols-2 gap-4 ${span}`}>
              <div>
                <label htmlFor={field("level")} className="text-sm font-semibold">Level</label>
                <select id={field("level")} name="level" defaultValue="B2" className="field mt-1">
                  {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={field("count")} className="text-sm font-semibold">How many</label>
                <input id={field("count")} name="count" type="number" min={1} max={60} defaultValue={20} className="field nums mt-1" />
              </div>
            </div>
            <fieldset className={span}>
              <legend className="text-sm font-semibold">Card shape</legend>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <label className="flex items-center gap-2"><input type="radio" name="shape" value="sentences" defaultChecked /> Full sentences (best for drills)</label>
                <label className="flex items-center gap-2"><input type="radio" name="shape" value="phrases" /> Short phrases</label>
              </div>
            </fieldset>
            <div className={span}>
              <button type="submit" className="btn btn-primary" disabled={!!busy || !hasKey}>
                <Icon name={busy ? "spinner" : "sparkle"} /> Write cards
              </button>
              {p.cards.length > 0 && <p className="mt-2 text-xs text-slate">Added to the {p.cards.length} you have, without repeating them.</p>}
            </div>
          </form>
        )}

        {tab === "import" && (
          <div className="space-y-3">
            <label htmlFor={field("apkg")}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files[0]) importFile(e.dataTransfer.files[0]); }}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-8 text-center hover:border-pine ${dragging ? "border-pine bg-pine-soft" : "border-rule-strong"}`}>
              <Icon name="upload" size={22} className="text-pine" />
              <span className="font-semibold">Choose an Anki deck, or drop it here</span>
              <span className="text-sm text-slate">.apkg or .colpkg</span>
              <input id={field("apkg")} type="file" accept=".apkg,.colpkg" className="sr-only" onChange={(e) => { if (e.target.files?.[0]) importFile(e.target.files[0]); e.target.value = ""; }} />
            </label>
            <p className="text-xs text-slate">In Anki: File → Export, then choose the deck. It&apos;s read here in your browser and never uploaded.</p>
            {imported && (
              <ul className="divide-y divide-rule border-t border-rule">
                {imported.map((d) => {
                  const added = addedDecks.includes(d.name);
                  return (
                    <li key={d.name} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span className="min-w-0">{d.name} <span className="nums text-sm text-slate">{d.cards.length} cards</span></span>
                      <button type="button" className="btn btn-sm" disabled={added}
                        onClick={() => { add(d.cards.map((c) => ({ ...c, id: newId() }))); setProject({ deck: d.name }); setAddedDecks((a) => [...a, d.name]); }}>
                        {added ? <><Icon name="check" size={14} /> Added</> : "Add these cards"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {tab === "paste" && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); addPasted(); }}>
            <label htmlFor={field("list")} className="text-sm font-semibold">One card per line: the sentence, a tab or “ | ”, then the English</label>
            <textarea id={field("list")} rows={6} className="field target" value={pasted} onChange={(e) => setPasted(e.target.value)}
              placeholder={"quedamos en vernos | we agreed to meet\nno queda de otra | there's no other way"} />
            <button type="submit" className="btn btn-primary" disabled={!parsed.length}>
              <Icon name="plus" /> {parsed.length ? `Add ${parsed.length} card${parsed.length === 1 ? "" : "s"}` : "Add cards"}
            </button>
          </form>
        )}

        {tab === "demo" && (
          <ul className="divide-y divide-rule">
            {demo.subdecks.map((d) => {
              const loaded = p.deck === `deckdrill demo::${d.name}` && p.cards.length > 0;
              return (
                <li key={d.slug} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="font-semibold">{d.name}</span> <span className="nums text-sm text-slate">{d.cards.length} cards</span>
                    <span className="target block truncate text-ink-2">{d.cards[0].front}</span>
                  </span>
                  <button type="button" className={`btn btn-sm flex-none ${loaded ? "" : "btn-pine"}`} disabled={loaded} onClick={() => loadDemo(d)}>
                    {loaded ? <><Icon name="check" size={14} /> Loaded</> : "Load"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {busy && <p className="mt-3 flex items-center gap-2 text-sm text-ink-2" role="status"><Icon name="spinner" size={14} /> {busy}</p>}
        {error && <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
      </div>
    </div>
  );
}

function CardList({ plan, remember }: { plan: DrillPlan | null; remember: (message: string) => void }) {
  const p = useProject();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);

  const planned = useMemo(() => new Map(plan?.cards.map((c) => [c.id, c])), [plan]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? p.cards.filter((c) => c.front.toLowerCase().includes(q) || c.gloss.toLowerCase().includes(q)) : p.cards;
  }, [p.cards, query]);

  // What a card says follows from its text, so editing either clears the old spoken version.
  const update = (id: string, patch: Partial<Card>) =>
    setProject((cur) => ({
      cards: cur.cards.map((c) => (c.id !== id ? c : { ...c, ...patch, ...("front" in patch || "example" in patch ? { speak: undefined, chunks: undefined } : {}) })),
    }));

  return (
    <section aria-labelledby="cardlist" className="panel min-w-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-rule px-3 py-2.5 sm:px-4">
        <h3 id="cardlist" className="nums font-semibold">{p.cards.length} card{p.cards.length === 1 ? "" : "s"}</h3>
        <div className="relative min-w-40 flex-1">
          <Icon name="search" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate" />
          <label htmlFor="card-search" className="sr-only">Search cards</label>
          <input id="card-search" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} placeholder="Search" className="field py-1 pl-8 text-sm" />
        </div>
        <button type="button" className="text-sm text-danger hover:underline"
          onClick={() => { remember(`Removed all ${p.cards.length} cards.`); setProject({ cards: [] }); }}>
          Remove all
        </button>
      </div>

      <div className="hidden grid-cols-[2rem_minmax(0,1.25fr)_minmax(0,1fr)_6rem] gap-2 border-b border-rule px-3 py-1.5 text-xs font-semibold text-slate sm:grid sm:px-4">
        <span aria-hidden="true" />
        <span className="px-[0.45rem]">Sentence</span>
        <span className="px-[0.45rem]">English</span>
      </div>

      {shown.length === 0 && <p className="px-4 py-6 text-center text-sm text-slate">No cards match “{query}”.</p>}
      <ul className="divide-y divide-rule">
        {shown.slice(0, limit).map((c) => {
          const n = p.cards.indexOf(c) + 1;
          const drill = planned.get(c.id);
          const text = drill?.speak ?? speakable(c.front, c.example, p.lang);
          const isOpen = open === c.id;
          return (
            <li key={c.id} className={isOpen ? "" : "lazy-row"}>
              <div className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-2 px-3 py-1.5 sm:grid-cols-[2rem_minmax(0,1.25fr)_minmax(0,1fr)_6rem] sm:px-4">
                <span className="nums pt-1.5 text-right text-xs text-slate" aria-hidden="true">{n}</span>
                <textarea rows={1} aria-label={`Card ${n} sentence`} className="cell target text-lg" defaultValue={c.front}
                  onKeyDown={blurOnEnter} onBlur={(e) => e.target.value !== c.front && update(c.id, { front: e.target.value })} />
                <textarea rows={1} aria-label={`Card ${n} English`} className="cell col-start-2 row-start-2 text-ink-2 sm:col-start-auto sm:row-start-auto" defaultValue={c.gloss}
                  onKeyDown={blurOnEnter} onBlur={(e) => e.target.value !== c.gloss && update(c.id, { gloss: e.target.value })} />
                <div className="col-start-3 row-span-2 row-start-1 flex justify-end sm:col-start-auto sm:row-auto">
                  <PreviewButton previewKey={`card:${c.id}`} voice={drill?.speaker ?? null} text={text} lang={p.lang} label={`Hear card ${n}${drill ? ` in ${drill.speaker.name}` : ""}`} />
                  <button type="button" className="icon-btn" aria-expanded={isOpen} aria-label={`${isOpen ? "Hide" : "Show"} details for card ${n}`} title="Note, example and build-up" onClick={() => setOpen(isOpen ? null : c.id)}>
                    <Icon name="chevron" size={14} className={isOpen ? "rotate-180" : ""} />
                  </button>
                  <button type="button" className="icon-btn hover:!text-danger" aria-label={`Remove card ${n}`} title="Remove"
                    onClick={() => { remember("Removed a card."); setProject((cur) => ({ cards: cur.cards.filter((x) => x.id !== c.id) })); }}>
                    <Icon name="x" size={14} />
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="grid gap-4 bg-paper/50 px-4 py-3 sm:ml-10 sm:grid-cols-2">
                  <div className="space-y-3">
                    <div>
                      <label htmlFor={`note-${c.id}`} className="text-xs font-semibold text-ink-2">Note</label>
                      <textarea id={`note-${c.id}`} rows={2} className="field mt-1 text-sm" defaultValue={c.note ?? ""} placeholder="Shown on the back of the Anki card"
                        onBlur={(e) => e.target.value !== (c.note ?? "") && update(c.id, { note: e.target.value })} />
                    </div>
                    <div>
                      <label htmlFor={`example-${c.id}`} className="text-xs font-semibold text-ink-2">Example</label>
                      <textarea id={`example-${c.id}`} rows={2} className="field target mt-1" defaultValue={c.example ?? ""}
                        onBlur={(e) => e.target.value !== (c.example ?? "") && update(c.id, { example: e.target.value })} />
                    </div>
                  </div>
                  <BuildUp text={text} chunks={drill?.chunks ?? c.chunks ?? chunkSentence(text, p.lang)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length > limit && (
        <div className="border-t border-rule p-3 text-center">
          <button type="button" className="btn btn-sm" onClick={() => setLimit((l) => l + PAGE)}>Show more ({shown.length - limit} left)</button>
        </div>
      )}
    </section>
  );
}

const blurOnEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
  if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }
};

/** How the drills will take this sentence apart. Right-aligned: every step shares the same ending. */
function BuildUp({ text, chunks }: { text: string; chunks: string[] }) {
  return (
    <div>
      <p className="text-xs font-semibold text-ink-2">How the drill builds it up</p>
      {chunks.length ? (
        <ol className="mt-1.5 space-y-0.5 text-right">
          {chunks.map((ch) => <li key={ch} className="target text-ink-2">{ch}</li>)}
          <li className="target text-lg">{text}</li>
        </ol>
      ) : (
        <p className="mt-1.5 text-sm text-slate">Too short to break down. The drill repeats it whole.</p>
      )}
    </div>
  );
}
