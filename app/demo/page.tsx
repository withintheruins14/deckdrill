import type { Metadata } from "next";
import Link from "next/link";
import OpenInStudio from "@/components/OpenInStudio";
import { DEMO_AUDIO, demoEstimate, getDemoDeck, getDemoDecks } from "@/lib/catalog";
import { safeInline } from "@/lib/anki/apkg";
import { demoDeckLd, ldJson } from "@/lib/seo";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ deck?: string }> }): Promise<Metadata> {
  const { deck } = await searchParams;
  const d = deck ? getDemoDeck(deck) : undefined;
  if (!d) {
    const title = "Demo decks: Mexican Spanish Anki decks with audio drills";
    const description = "Free Mexican Spanish Anki decks set on a small farm — vocabulary, coulda/woulda/shoulda, quedar and recipes — ready for Pimsleur- and Glossika-style audio drills.";
    return { title, description, alternates: { canonical: "/demo" }, openGraph: { title, description, url: "/demo" } };
  }
  const title = `${d.name}: ${d.cards.length}-card Mexican Spanish Anki deck`;
  const sample = d.cards.slice(0, 3).map((c) => `${c.front} (${c.gloss})`).join(", ");
  const description = `Free ${d.cards.length}-card Mexican Spanish deck set on a small farm${DEMO_AUDIO[d.slug] ? ", with Pimsleur- and Glossika-style audio drills" : ""}. Includes ${sample}.`;
  const url = `/demo?deck=${d.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function Demo({ searchParams }: { searchParams: Promise<{ deck?: string }> }) {
  const { deck = "coulda-woulda-shoulda" } = await searchParams;
  const decks = getDemoDecks();
  const current = getDemoDeck(deck) ?? getDemoDeck("coulda-woulda-shoulda")!;
  const audio = DEMO_AUDIO[current.slug];
  const est = audio ? demoEstimate(current.slug, "pimsleur") : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(demoDeckLd(current.slug, audio)!)} />
      <h1 className="text-3xl font-bold tracking-tight">Spanish on the farm</h1>
      <p className="mt-3 max-w-2xl text-ink-2">
        Four Mexican Spanish decks set on a small farm in a valley and among its neighbours: everyday vocabulary, the coulda / woulda / shoulda of regret, the many lives of <span className="target">quedar</span>, and recipes. Open any of them in the studio to hear it as a drill.
      </p>

      <nav aria-label="Demo decks" className="segmented mt-8 w-fit max-w-full flex-wrap">
        {decks.map((d) => (
          <Link key={d.slug} href={`/demo?deck=${d.slug}`} aria-current={d.slug === current.slug ? "page" : undefined}
            >
            {d.name} <span className="nums font-normal text-slate">{d.cards}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="cards-h">
          <h2 id="cards-h" className="text-xl font-bold">{current.name} <span className="nums text-base font-normal text-slate">{current.cards.length} cards</span></h2>
          <ul className="panel mt-4 divide-y divide-rule px-4 sm:px-5">
            {current.cards.map((c) => (
              <li key={c.id} className="py-4">
                <p className="target text-xl">{c.front}</p>
                <p className="mt-1">{c.gloss}</p>
                {c.note && <p className="mt-1 text-sm text-ink-2" dangerouslySetInnerHTML={{ __html: safeInline(c.note) }} />}
                {c.example && <p className="target mt-1 text-slate">{c.example}</p>}
              </li>
            ))}
          </ul>
        </section>

        <aside className="panel space-y-5 p-5 lg:sticky lg:top-6 lg:self-start">
          {audio ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Listen</h2>
              <p className="text-sm text-ink-2">The first four minutes of each full drill{est ? ` (the full Pimsleur-style drill runs about ${Math.round(est.minutes)} minutes)` : ""}.</p>
              {(["pimsleur", "glossika"] as const).map((k) => (
                <div key={k}>
                  <p className="text-sm font-semibold">{k === "pimsleur" ? "Pimsleur-style" : "Glossika-style"}</p>
                  <audio controls preload="none" src={audio[k]} className="mt-1 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-2">
              {current.slug === "vocabulary"
                ? "This vocabulary deck is single words, which suit flashcards better than sentence drills."
                : "Open it in the studio to play the drill live with your device's voices, or render it as an MP3 with ElevenLabs or Azure."}
            </p>
          )}
          <OpenInStudio slug={current.slug} name={current.name} />
        </aside>
      </div>
    </div>
  );
}
