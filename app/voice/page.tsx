import type { Metadata } from "next";
import VoiceClone from "@/components/VoiceClone";

const title = "Your voice: clone your voice for language drills";
const description =
  "Clone your own voice into your ElevenLabs account and use it to speak your drill sentences, mixed with native neural voices.";

export const metadata: Metadata = { title, description, alternates: { canonical: "/voice" }, openGraph: { title, description, url: "/voice" } };

export default function VoicePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Your voice</h1>
      <p className="mt-3 max-w-2xl text-ink-2">
        Hearing a sentence said well in your own voice is a strong cue for saying it yourself. Your recording goes from this browser, through the relay, straight into your own ElevenLabs account. We don&apos;t keep a copy.
      </p>
      <div className="mt-10"><VoiceClone /></div>
    </div>
  );
}
