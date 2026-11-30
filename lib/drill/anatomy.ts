// What a drill is made of, for showing it before anything is rendered: each stretch of the
// schedule classified by what the learner is doing, on the same timeline the renderer uses.
import { estimateClip, gapSeconds, type Clip, type Step } from "./schedule";

export type SegmentKind = "cue" | "say" | "slow" | "chunk" | "you" | "rest";
export type Segment = { kind: SegmentKind; seconds: number; text?: string };

export const SEGMENT_LABELS: Record<SegmentKind, string> = {
  cue: "English cue",
  say: "The sentence",
  slow: "The sentence, slowed down",
  chunk: "Build-up from the ending",
  you: "Your turn to speak",
  rest: "Short pause",
};

export type DrillAnatomy = {
  seconds: number;
  /** Share of the running time left for the learner to speak, 0..1. */
  youShare: number;
  /** One new card, step by step: the first with a build-up, as very short cards don't show the full pattern. */
  first: Segment[];
  /** How the whole drill's running time divides up, in a fixed order so styles can be compared. */
  mix: { kind: SegmentKind; seconds: number }[];
};

type Spoken = { speak: string; en: string };

function classify(clip: Clip, sentences: Set<string>, cues: Set<string>): SegmentKind {
  if (clip.rate === "slow") return "slow";
  if (sentences.has(clip.text)) return "say";
  return cues.has(clip.text) ? "cue" : "chunk";
}

/** Segments in play order. Durations are per clip, like timeline(): a line always takes as long as it first did. */
export function segments(steps: Step[], cards: Spoken[], dur: (c: Clip) => number = estimateClip) {
  const sentences = new Set(cards.map((c) => c.speak));
  const cues = new Set(cards.map((c) => c.en)).add("Listen.");
  const known = new Map<string, number>();
  const out: (Segment | { mark: string })[] = [];
  for (const s of steps) {
    if (s.t === "mark") out.push({ mark: s.label });
    else if (s.t === "pause") out.push({ kind: "rest", seconds: s.s });
    else if (s.t === "gap") out.push({ kind: "you", seconds: gapSeconds(s, known.get(s.ref) ?? 0) });
    else {
      const d = known.get(s.clip.key) ?? dur(s.clip);
      known.set(s.clip.key, d);
      out.push({ kind: classify(s.clip, sentences, cues), seconds: d, text: s.clip.text });
    }
  }
  return out;
}

const MIX_ORDER: SegmentKind[] = ["you", "say", "slow", "chunk", "cue"];

export function describeDrill(steps: Step[], cards: Spoken[], dur: (c: Clip) => number = estimateClip): DrillAnatomy {
  const parts = segments(steps, cards, dur);
  const all = parts.filter((p): p is Segment => "kind" in p);
  const seconds = all.reduce((n, s) => n + s.seconds, 0);
  const total = (kind: SegmentKind) => all.reduce((n, s) => n + (s.kind === kind ? s.seconds : 0), 0);

  // A card's introduction starts at the mark holding its sentence; section marks start with a dash.
  const intros: Segment[][] = [];
  parts.forEach((p, i) => {
    if (!("mark" in p) || p.mark.startsWith("—")) return;
    const rest = parts.slice(i + 1);
    const end = rest.findIndex((x) => "mark" in x);
    intros.push((end < 0 ? rest : rest.slice(0, end)).filter((x): x is Segment => "kind" in x));
  });
  const first = intros.find((x) => x.some((s) => s.kind === "chunk")) ?? intros[0] ?? [];

  return {
    seconds,
    youShare: seconds ? total("you") / seconds : 0,
    first,
    mix: MIX_ORDER.map((kind) => ({ kind, seconds: total(kind) })).filter((m) => m.seconds > 0),
  };
}
