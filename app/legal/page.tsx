import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, VOICE_RIGHTS } from "@/lib/catalog";

const title = "Terms, privacy and licenses";
const description = "How deckdrill handles your keys and data, what you may do with the audio it makes, trademarks, and open-source licenses.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/legal" }, openGraph: { title, description, url: "/legal" } };

const UPDATED = "October 30, 2026";

function Section({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-10 scroll-mt-6">
      <h2 id={`${id}-h`} className="text-xl font-bold">{heading}</h2>
      <div className="mt-3 space-y-3 text-ink-2">{children}</div>
    </section>
  );
}

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Terms, privacy and licenses</h1>
      <p className="mt-2 text-sm text-slate">Last updated {UPDATED}</p>
      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {[["terms", "Terms of use"], ["voices", "Voices and audio"], ["privacy", "Privacy"], ["trademarks", "Trademarks"], ["open-source", "Open-source licenses"]].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="underline hover:text-ink">{label}</a>
        ))}
      </nav>

      <Section id="terms" heading="Terms of use">
        <p>{SITE_NAME} is a free tool, offered as is, without warranties of any kind. By using the website or the desktop app you agree to these terms. We may change or stop the service at any time.</p>
        <p>You bring your own API keys. You&apos;re responsible for what you do with them, for the costs your providers charge, and for following each provider&apos;s terms (Anthropic, OpenAI, Google, ElevenLabs, Microsoft Azure). We&apos;re not responsible for charges, lost data, or what a model or voice service produces.</p>
        <p>Use {SITE_NAME} lawfully. Don&apos;t use it to impersonate anyone, to clone a voice without the speaker&apos;s permission, or to make content that infringes someone else&apos;s rights.</p>
        <p>To the extent the law allows, we aren&apos;t liable for any indirect or consequential damages arising from your use of {SITE_NAME}.</p>
      </Section>

      <Section id="voices" heading="Voices and the audio you make">
        <p><strong className="text-ink">Your computer&apos;s own voices.</strong> {VOICE_RIGHTS.device} They come with macOS and Windows under Apple&apos;s and Microsoft&apos;s license terms, which govern how the speech they produce may be used; {SITE_NAME} doesn&apos;t grant any rights to them. In a browser these voices only play live; the desktop app can also save them to MP3 for your own use.</p>
        <p><strong className="text-ink">ElevenLabs and Azure voices.</strong> {VOICE_RIGHTS.provider} Check your plan before publishing or sharing that audio; some plans don&apos;t allow commercial use.</p>
        <p><strong className="text-ink">Your cloned voice.</strong> {VOICE_RIGHTS.clone} The clone is created in your own ElevenLabs account and is subject to ElevenLabs&apos; voice-cloning terms. {SITE_NAME} never keeps a copy of your recording.</p>
        <p><strong className="text-ink">Cards.</strong> Cards you write are yours. Cards an AI writes for you are subject to your AI provider&apos;s terms. The demo decks are free to use for your own study.</p>
        <p className="text-sm">This is a plain-language summary, not legal advice. If you plan to share or sell audio, read the license terms of the voices you used.</p>
      </Section>

      <Section id="privacy" heading="Privacy">
        <p><strong className="text-ink">Keys.</strong> Your API keys stay in your browser (or the desktop app): in this tab only, or on this device if you tick “remember”. Each request sends the key to our relay, which forwards it to that one provider and keeps nothing: no keys, card text or audio is stored on our servers.</p>
        <p><strong className="text-ink">Audio and decks.</strong> Drills are rendered and encoded on your device. Rendered lines are cached in your browser&apos;s storage so you don&apos;t pay for them twice; you can clear it in your browser&apos;s site settings.</p>
        <p><strong className="text-ink">Assistant and contact form.</strong> Messages to the on-site assistant are processed by an AI model through Vercel&apos;s AI Gateway. If you send us a message through the contact form or the assistant, we receive it by email with the name and address you give, and use it only to reply.</p>
        <p><strong className="text-ink">Analytics.</strong> We use Vercel Web Analytics, which counts page views without cookies and without identifying you.</p>
        <p><strong className="text-ink">Desktop app.</strong> The app loads this website and adds no tracking of its own. It talks to Anki (AnkiConnect) and your computer&apos;s speech engine only on your computer.</p>
      </Section>

      <Section id="trademarks" heading="Trademarks">
        <p>Anki is a trademark of Ankitects Pty Ltd. Pimsleur and Glossika are trademarks of their respective owners; “Pimsleur-style” and “Glossika-style” only describe the kind of drill, in the spirit of those methods. ElevenLabs, Microsoft, Azure, Windows, Apple and macOS are trademarks of their respective owners. The demo decks are original study material; their characters are fictional.</p>
        <p>{SITE_NAME} isn&apos;t affiliated with, sponsored by or endorsed by any of them.</p>
      </Section>

      <Section id="open-source" heading="Open-source licenses">
        <p>{SITE_NAME} is built on open-source software, including Next.js and React (MIT), the Vercel AI SDK (Apache 2.0), sql.js, fflate and fzstd (MIT), the Newsreader and Schibsted Grotesk fonts (SIL Open Font License 1.1), and lamejs for MP3 encoding (GNU LGPL 3.0, used unmodified; source at github.com/shijinyu/lamejs).</p>
        <p>The full list with every license text is in <a href="/third-party-notices.txt" className="underline hover:text-ink">third-party-notices.txt</a>. The desktop app is built with Electron (MIT) and Chromium, whose licenses ship inside the app; its source is at <a href="https://github.com/withintheruins14/deckdrill-desktop" className="underline hover:text-ink">github.com/withintheruins14/deckdrill-desktop</a>.</p>
      </Section>

      <p className="mt-12 text-sm text-slate">Questions about any of this? <Link href="/#contact" className="underline hover:text-ink">Get in touch</Link>.</p>
    </div>
  );
}
