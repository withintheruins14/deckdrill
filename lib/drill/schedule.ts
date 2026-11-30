// Drill schedules. A schedule is a flat list of steps; pauses that depend on how long a
// clip takes to say are expressed relative to that clip ("gap"), so the same schedule can be
// rendered to an MP3 (where every clip duration is known) or played live with system voices
// (where the duration is measured as it is spoken).

export type Provider = "elevenlabs" | "azure" | "system";
export type VoiceRef = { provider: Provider; id: string; name: string; lang: string };
export type Rate = "normal" | "slow";

export type Clip = { key: string; voice: VoiceRef; text: string; rate: Rate };
export type Step =
  | { t: "clip"; clip: Clip }
  | { t: "pause"; s: number }
  | { t: "gap"; ref: string; mul: number; add: number }
  | { t: "mark"; label: string };

export type DrillCard = {
  id: string;
  speak: string; // target-language sentence, punctuated for TTS
  en: string; // English cue
  chunks: string[]; // backchain chunks, shortest first
  speaker: VoiceRef; // speaks the target language
  teacher: VoiceRef; // speaks the English cues
};

export const DRILL_STYLES = ["pimsleur", "glossika"] as const;
export type DrillStyle = (typeof DRILL_STYLES)[number];

export const SLOW_RATE = 0.8;
/** Pimsleur recall points: each new card comes back right away, then 1, 4 and 10 cards later. */
export const REVIEW_OFFSETS = [1, 4, 10] as const;
/** The longest any speaking pause runs, so long sentences don't leave long stretches of silence. */
export const MAX_PAUSE = 8;

export const clipKey = (voice: VoiceRef, rate: Rate, text: string) =>
  `${voice.provider}|${voice.id}|${rate}|${text}`;

/** How long a pause runs, given the length in seconds of the clip it's measured from. */
export const gapSeconds = (s: Extract<Step, { t: "gap" }>, clipSeconds: number) =>
  Math.min(clipSeconds * s.mul + s.add, MAX_PAUSE);

const clip = (voice: VoiceRef, text: string, rate: Rate = "normal"): Step => ({
  t: "clip",
  clip: { key: clipKey(voice, rate, text), voice, text, rate },
});
const pause = (s: number): Step => ({ t: "pause", s });
const gap = (ref: Step, mul: number, add: number): Step => ({
  t: "gap",
  ref: (ref as Extract<Step, { t: "clip" }>).clip.key,
  mul,
  add,
});
/** Say it, then leave room to repeat it: clip length + 0.3 s. */
const rep = (c: Step): Step[] => [c, gap(c, 1.0, 0.3)];

const LISTEN = "Listen.";
/** Silence between two drills saved back to back in one file. */
const JOIN_PAUSE = 3;

const introSteps = (c: DrillCard, listenWord = LISTEN): Step[] => {
  const es = clip(c.speaker, c.speak);
  const slow = clip(c.speaker, c.speak, "slow");
  return [
    { t: "mark", label: c.speak },
    clip(c.teacher, c.en), pause(0.3),
    clip(c.teacher, listenWord), pause(0.15),
    es, pause(0.6),
    ...c.chunks.flatMap((ch) => rep(clip(c.speaker, ch))),
    ...rep(slow), ...rep(es),
    pause(0.5),
  ];
};
// Anticipation: English cue, a pause to say it yourself, then the answer and a pause to repeat.
const recallSteps = (c: DrillCard): Step[] => {
  const es = clip(c.speaker, c.speak);
  return [clip(c.teacher, c.en), gap(es, 0.8, 1.2), es, gap(es, 1.0, 0.3), pause(0.4)];
};
// Shadowing: English, then the sentence twice, each with room to repeat.
const shadowSteps = (c: DrillCard): Step[] => {
  const es = clip(c.speaker, c.speak);
  return [{ t: "mark", label: c.speak }, clip(c.teacher, c.en), pause(0.3),
    ...rep(es), ...rep(es), pause(0.4)];
};

/**
 * New cards with graduated-interval recall: each card is recalled as soon as it's been taught,
 * then at REVIEW_OFFSETS, then in a final recall pass over the whole deck.
 */
export function pimsleur(cards: DrillCard[], listenWord = LISTEN): Step[] {
  const due = new Map<number, number[]>();
  cards.forEach((_, k) => REVIEW_OFFSETS.forEach((off) => due.set(k + off, [...(due.get(k + off) ?? []), k])));
  const steps: Step[] = [];
  cards.forEach((c, k) => {
    steps.push(...introSteps(c, listenWord), ...recallSteps(c));
    for (const r of due.get(k) ?? []) steps.push(...recallSteps(cards[r]));
  });
  const tail = [...due.entries()].filter(([k]) => k >= cards.length).flatMap(([, rs]) => rs).sort((a, b) => a - b);
  for (const r of tail) steps.push(...recallSteps(cards[r]));
  steps.push({ t: "mark", label: "— final recall pass —" });
  for (const c of cards) steps.push(...recallSteps(c));
  return steps;
}

export function glossika(cards: DrillCard[], passes = 2): Step[] {
  const steps: Step[] = [];
  for (let p = 1; p <= passes; p++) {
    steps.push({ t: "mark", label: `— pass ${p} —` });
    for (const c of cards) steps.push(...shadowSteps(c));
  }
  return steps;
}

export const buildSchedule = (style: DrillStyle, cards: DrillCard[]) =>
  style === "pimsleur" ? pimsleur(cards) : glossika(cards);

/** Whole drills one after the other, for saving as a single file. Each is left exactly as it is. */
export const backToBack = (drills: { label: string; steps: Step[] }[]): Step[] =>
  drills.flatMap((d, i): Step[] => [...(i ? [pause(JOIN_PAUSE)] : []), { t: "mark", label: `— ${d.label} —` }, ...d.steps]);

/** Every distinct clip a schedule needs, in first-use order. */
export function uniqueClips(steps: Step[]): Clip[] {
  const seen = new Map<string, Clip>();
  for (const s of steps) if (s.t === "clip" && !seen.has(s.clip.key)) seen.set(s.clip.key, s.clip);
  return [...seen.values()];
}

/**
 * Spoken length when the real duration isn't known yet. Fitted to the six rendered
 * original demo drills (within ~10%): neural voices say about 30 target-language and
 * 12 English characters a second once silence is trimmed, and slow lines run ~1/0.85 longer.
 * Chinese and Japanese characters each carry a syllable or more, so they go about 7 a second.
 */
const CHARS_PER_SECOND: Record<string, number> = { en: 12, ja: 7, zh: 7, yue: 7, wuu: 7 };
export const estimateSeconds = (text: string, rate: Rate = "normal", lang = "es") =>
  text.length / (CHARS_PER_SECOND[lang.split("-")[0]] ?? 30) / (rate === "slow" ? 0.85 : 1);
export const estimateClip = (c: Clip) => estimateSeconds(c.text, c.rate, c.voice.lang);

/** Lay the schedule out on a timeline. `dur` returns a clip's length in seconds. */
export function timeline(steps: Step[], dur: (c: Clip) => number) {
  const known = new Map<string, number>();
  const marks: { at: number; label: string }[] = [];
  let t = 0;
  for (const s of steps) {
    if (s.t === "clip") {
      const d = known.get(s.clip.key) ?? dur(s.clip);
      known.set(s.clip.key, d);
      t += d;
    } else if (s.t === "pause") t += s.s;
    else if (s.t === "gap") t += gapSeconds(s, known.get(s.ref) ?? 0);
    else marks.push({ at: t, label: s.label });
  }
  return { seconds: t, marks };
}

/** Characters each paid voice will be asked to synthesize (what ElevenLabs/Azure bill on). */
export function characterCounts(steps: Step[]) {
  const per: Record<string, { voice: VoiceRef; chars: number; clips: number }> = {};
  for (const c of uniqueClips(steps)) {
    const id = `${c.voice.provider}:${c.voice.id}`;
    per[id] ??= { voice: c.voice, chars: 0, clips: 0 };
    per[id].chars += c.text.length;
    per[id].clips += 1;
  }
  return Object.values(per);
}

export const formatClock = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};
