"use client";

import { useRef, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";

// The hero: one recall prompt from a Pimsleur-style drill, written out as what you hear and
// what you say, so a first-time visitor knows what the MP3 is like before reading any terms.
export default function ListenDemo({ cue, sentence, audio }: { cue: string; sentence: string; audio?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const beats: { who: string; icon: IconName; tone: string; body: React.ReactNode }[] = [
    { who: "You hear the English", icon: "play", tone: "bg-seg-cue", body: <span className="text-ink">“{cue}”</span> },
    {
      who: "You say it in Spanish",
      icon: "mic",
      tone: "bg-seg-you",
      body: (
        <span className="flex items-center gap-2 text-ink-2">
          <span className="relative h-2 w-full max-w-48 overflow-hidden rounded-full bg-reel-soft" aria-hidden="true">
            <span className="fill-pause absolute inset-y-0 left-0 rounded-full bg-reel" />
          </span>
          <span className="whitespace-nowrap text-sm">a pause, timed to the sentence</span>
        </span>
      ),
    },
    { who: "You hear it said right, in your voice", icon: "check", tone: "bg-seg-say", body: <span className="target text-[clamp(1.15rem,2.2vw,1.5rem)] text-ink">{sentence}</span> },
  ];

  return (
    <figure className="panel relative p-5 shadow-lift sm:p-7">
      <p className="eyebrow">What you&apos;ll hear</p>
      <ol className="mt-4 space-y-4">
        {beats.map((b, i) => (
          <li key={b.who} className="rise grid grid-cols-[2rem_1fr] gap-3" style={{ animationDelay: `${0.2 + i * 0.6}s` }}>
            <span className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-white ${b.tone}`}><Icon name={b.icon} size={15} /></span>
            <div>
              <p className="text-sm font-semibold text-ink-2">{b.who}</p>
              <div className="mt-0.5">{b.body}</div>
            </div>
          </li>
        ))}
      </ol>
      <p className="rise mt-5 text-sm text-ink-2" style={{ animationDelay: "2s" }}>
        Then the same prompt comes back a few cards later, and again further apart, so it sticks.
      </p>
      <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-sm text-ink-2">
        <span>{audio ? "4 minutes from a real drill, in a cloned voice" : "From a demo deck"}</span>
        {audio && <><button
          type="button"
          className="btn btn-pine"
          onClick={() => {
            const a = ref.current;
            if (!a) return;
            if (a.paused) a.play(); else a.pause();
          }}
        >
          <Icon name={playing ? "pause" : "play"} size={14} /> {playing ? "Pause" : "Play a sample"}
        </button>
        <audio ref={ref} src={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} /></>}
      </figcaption>
    </figure>
  );
}
