import type { Metadata } from "next";
import Link from "next/link";
import { DESKTOP } from "@/lib/catalog";

const title = "Download deckdrill for Mac and Windows";
const description =
  "The deckdrill studio as a desktop app for Mac (Apple silicon and Intel) and Windows: send decks straight to Anki, save drills with your system's Save dialog.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/download" }, openGraph: { title, description, url: "/download" } };

export default function DownloadPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">deckdrill for Mac and Windows</h1>
      <p className="mt-3 max-w-2xl text-ink-2">
        The same studio in its own window. It loads the live site, so it&apos;s always up to date and needs an internet connection, plus a few things a browser tab can&apos;t do:
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-2">
        {DESKTOP.extras.map((e) => <li key={e}>{e}</li>)}
      </ul>
      <p className="mt-3 max-w-2xl text-sm text-slate">
        {DESKTOP.voiceNote} <Link href="/legal#voices" className="underline hover:text-ink">Voices and licenses</Link>
      </p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {DESKTOP.downloads.map((d) => (
          <li key={d.id} className="panel flex flex-col p-5">
            <h2 className="font-semibold">{d.label}</h2>
            <p className="mb-4 mt-1 text-sm text-slate">{d.detail}</p>
            <a href={d.url} className="btn btn-primary mt-auto">Download</a>
            <p className="mt-2 text-xs text-slate">Version {DESKTOP.version} · {d.size}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-2">
        Not sure which Mac you have? Apple menu → About This Mac: “Chip: Apple M…” is Apple silicon, “Processor: Intel” is Intel.
      </p>

      <section aria-labelledby="first-open" className="mt-12">
        <h2 id="first-open" className="text-xl font-bold">Opening it the first time</h2>
        <p className="mt-2 max-w-2xl text-ink-2">
          The app isn&apos;t signed with an Apple or Microsoft developer certificate yet, so your computer will ask you to confirm once.
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
        <div>
        <h3 className="font-semibold">Mac</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-2">
          <li>Open the .dmg and drag deckdrill into Applications.</li>
          <li>Open deckdrill. If macOS says it can&apos;t verify the developer, click Done.</li>
          <li>Go to System Settings → Privacy &amp; Security, scroll down and click <strong>Open Anyway</strong> next to deckdrill.</li>
        </ol>
        </div>
        <div>
        <h3 className="font-semibold">Windows</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-2">
          <li>Run deckdrill-Setup.exe.</li>
          <li>If you see “Windows protected your PC”, click <strong>More info</strong>, then <strong>Run anyway</strong>.</li>
          <li>deckdrill installs for your user only and opens straight away; it&apos;s in the Start menu after that.</li>
        </ol>
        </div>
        <div>
        <h3 className="font-semibold">Sending to Anki</h3>
        <p className="mt-2 text-ink-2">
          Install the AnkiConnect add-on in Anki (Tools → Add-ons → Get Add-ons, code 2055492159) and keep Anki open. Unlike in a browser, no CORS settings are needed.
        </p>
        </div>
        </div>
      </section>

      <p className="mt-10 text-sm text-slate">
        Prefer the browser? Everything works at <Link href="/studio" className="underline hover:text-ink">deckdrill.app/studio</Link>.{" "}
        <a href={DESKTOP.releases} className="underline hover:text-ink">All releases</a> ·{" "}
        <Link href="/legal" className="underline hover:text-ink">Terms, privacy and licenses</Link>
      </p>
    </div>
  );
}
