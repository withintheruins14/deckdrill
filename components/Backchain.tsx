"use client";

import { useRef, useState } from "react";
import Icon from "@/components/Icon";

// The hero: one demo sentence building up from its ending, the way the Pimsleur-style drill
// teaches it. Lines are right-aligned so every step visibly shares the same ending.
export default function Backchain({ cue, chunks, sentence, audio }: { cue: string; chunks: string[]; sentence: string; audio?: string }) {
  const lines = [...chunks, sentence];
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="panel relative p-5 shadow-lift sm:p-7">
      <p className="text-right text-sm text-slate"><span className="eyebrow mr-2">English cue</span>{cue}</p>
      <ol className="mt-4 space-y-2 text-right" aria-label="Backward build-up">
        {lines.map((l, i) => {
          const last = i === lines.length - 1;
          return (
            <li
              key={l}
              className={`target rise ${last ? "text-[clamp(1.5rem,3.2vw,2.35rem)] text-ink" : "text-[clamp(1.05rem,2.1vw,1.45rem)] text-ink-2"}`}
              style={{ animationDelay: `${0.25 + i * 0.55}s` }}
            >
              <span className={last ? "bg-[linear-gradient(transparent_62%,var(--reel)_62%)] [box-decoration-break:clone]" : ""}>{l}</span>
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-sm text-ink-2">
        <span>{audio ? "From the Coulda Woulda Shoulda drill, spoken in a cloned voice" : "From the Coulda Woulda Shoulda demo deck"}</span>
        {audio && <><button
          type="button"
          className="btn btn-sm btn-pine"
          onClick={() => {
            const a = ref.current;
            if (!a) return;
            if (a.paused) a.play(); else a.pause();
          }}
        >
          <Icon name={playing ? "pause" : "play"} size={14} /> {playing ? "Pause" : "Play the drill"}
        </button>
        <audio ref={ref} src={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} /></>}
      </figcaption>
    </figure>
  );
}
