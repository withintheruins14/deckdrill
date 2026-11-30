import Link from "next/link";
import { Fragment } from "react";
import Chat from "@/components/Chat";
import ContactForm from "@/components/ContactForm";
import Icon from "@/components/Icon";
import ListenDemo from "@/components/ListenDemo";
import { DEMO_AUDIO, DESKTOP, FAQ, METHODS, getDemoDeck } from "@/lib/catalog";
import { homeLd, ldJson } from "@/lib/seo";

const hero = getDemoDeck("coulda-woulda-shoulda")!.cards[0] as { gloss: string; speak: string };

const steps = [
  { icon: "deck", title: "Load your Anki deck", body: "Import any .apkg straight from Anki. No deck yet? Describe a topic and your own AI key writes one." },
  { icon: "mic", title: "Pick a voice, or use yours", body: "Clone your voice from a two-minute recording, or choose native voices. Your device's built-in voices are free." },
  { icon: "headphones", title: "Get MP3 drills", body: "Long drills with pauses timed for you to speak. Play them in any app, on a commute, a run or the dishes." },
] as const;

const methods = [
  {
    k: "pimsleur",
    bestFor: "Learning new sentences",
    plain: "You hear the English, say it yourself, then hear it right. Long sentences are built up piece by piece, and each one comes back at growing intervals, so it sticks.",
  },
  {
    k: "glossika",
    bestFor: "Fluency and rhythm",
    plain: "You hear each sentence at natural speed and repeat it, many sentences in a row. It builds your ear and your speed once the pieces are familiar.",
  },
] as const;

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(homeLd())} />
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:pt-20">
        <div>
          <p className="eyebrow text-pine">Anki deck → MP3 drills</p>
          <h1 className="mt-3 text-[clamp(2.1rem,5vw,3.4rem)] font-bold leading-[1.05] tracking-tight">
            Listen to your Anki deck, in your own voice.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg text-ink-2">
            deckdrill turns any Anki deck into MP3 speaking drills. You hear a prompt, say the sentence out loud, then hear it said right, in proven Pimsleur- and Glossika-style patterns.
          </p>
          <ul className="mt-5 space-y-1.5 text-ink-2">
            {["Works with the decks you already have", "Your cloned voice, or native speakers", "Free to try, no sign-up"].map((t) => (
              <li key={t} className="flex gap-2"><Icon name="check" className="mt-1 text-pine" /> {t}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/studio" className="btn btn-primary"><Icon name="upload" /> Load your Anki deck</Link>
            <Link href="/demo" className="btn">Hear the demo decks</Link>
          </div>
          <p className="mt-4 text-sm text-ink-2">
            Also for Mac and Windows: <Link href="/download" className="link">download the desktop app</Link>.
          </p>
        </div>
        <ListenDemo cue={hero.gloss} sentence={hero.speak} audio={DEMO_AUDIO["coulda-woulda-shoulda"]?.pimsleur} />
      </section>

      <section aria-labelledby="how" className="border-y border-rule bg-paper-2">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 id="how" className="text-2xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-start">
            {steps.map((s, i) => (
              <Fragment key={s.title}>
                {i > 0 && <li aria-hidden="true" className="hidden pt-5 text-rule-strong md:block"><Icon name="arrow" size={28} /></li>}
                <li className="panel flex gap-4 p-5 md:flex-col md:gap-3">
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-pine text-pine-ink"><Icon name={s.icon} size={24} /></span>
                  <div>
                    <span className="nums text-sm font-bold text-pine">Step {i + 1}</span>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-1 text-ink-2">{s.body}</p>
                  </div>
                </li>
              </Fragment>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="styles" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 id="styles" className="text-2xl font-bold">Two proven ways to drill</h2>
        <p className="mt-2 max-w-2xl text-ink-2">
          Every deck becomes both. They rest on two of the best-supported findings in memory research: trying to recall something beats hearing it again, and spaced reviews beat cramming.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {methods.map(({ k, bestFor, plain }) => {
            const audio = DEMO_AUDIO.quedar?.[k];
            return (
              <article key={k} className="panel flex flex-col p-5">
                <p className="text-sm font-bold text-pine">Best for: {bestFor}</p>
                <h3 className="mt-1 text-xl font-semibold">{METHODS[k].name}</h3>
                <p className="mt-2 text-ink-2">{plain}</p>
                <div className="mt-auto pt-5">
                  {audio
                    ? <audio controls preload="none" src={audio} className="w-full" aria-label={`${METHODS[k].name} sample, Quedar deck`} />
                    : <Link href="/studio" className="btn btn-sm">Try it in the studio</Link>}
                </div>
              </article>
            );
          })}
        </div>
        <details className="disclose mt-6 max-w-3xl text-sm">
          <summary className="font-medium text-ink-2 hover:text-ink">The research behind it</summary>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-2">
            {METHODS.evidence.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </details>
      </section>

      <section aria-labelledby="voice" className="bg-pine text-pine-ink">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 id="voice" className="text-2xl font-bold">Hear the sentences in your own voice</h2>
            <p className="mt-3 max-w-xl opacity-90">
              Record about two minutes, confirm the voice is yours, and it&apos;s cloned into your own ElevenLabs account. Then let it speak most of the sentences while a native voice takes the rest, so you hear both the target and yourself saying it right.
            </p>
          </div>
          <div className="md:text-right">
            <Link href="/voice" className="btn btn-primary"><Icon name="mic" /> Set up your voice</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="desktop" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="panel grid gap-6 p-6 sm:p-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 id="desktop" className="text-2xl font-bold">The studio, as a Mac and Windows app</h2>
            <ul className="mt-3 space-y-1.5 text-ink-2">
              {DESKTOP.extras.map((e) => <li key={e} className="flex gap-2"><Icon name="check" className="mt-1 text-pine" /> {e}</li>)}
            </ul>
          </div>
          <div className="md:text-right">
            <Link href="/download" className="btn btn-primary"><Icon name="download" /> Download the app</Link>
            <p className="mt-2 text-sm text-slate">Free · Mac (Apple silicon and Intel) and Windows</p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <section aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-bold">Questions</h2>
          <div className="mt-5 divide-y divide-rule border-y border-rule">
            {FAQ.map((f) => (
              <details key={f.q} className="disclose py-3.5">
                <summary className="font-semibold">{f.q}</summary>
                <p className="mt-2 text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="space-y-12">
          <section aria-labelledby="ask">
            <h2 id="ask" className="text-2xl font-bold">Ask the assistant</h2>
            <div className="mt-5"><Chat /></div>
          </section>

          <section id="contact" aria-labelledby="contact-h" className="scroll-mt-6">
            <h2 id="contact-h" className="text-2xl font-bold">Contact</h2>
            <p className="mt-1 text-ink-2">Bugs, ideas, or a deck you&apos;d like to see.</p>
            <div className="mt-4"><ContactForm /></div>
          </section>
        </div>
      </div>
    </>
  );
}
