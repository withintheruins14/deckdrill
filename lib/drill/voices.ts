import type { DrillCard, VoiceRef } from "./schedule";
import { chunkSentence, cleanField, speakable } from "./text";

export type Card = {
  id: string;
  front: string;
  gloss: string;
  note?: string;
  example?: string;
  tags?: string[];
  speak?: string;
  chunks?: string[];
};

export type VoicePlan = {
  /** Usually your cloned voice. Speaks the target language on `primaryShare` of the cards. */
  primary?: VoiceRef;
  primaryShare: number; // 0..1
  /** Other target-language speakers, rotated on the remaining cards. */
  speakers: VoiceRef[];
  /** English cue voices, rotated card to card. */
  teachers: VoiceRef[];
};

/** Spread the primary voice evenly: card k is primary when ⌊(k+1)·share⌋ > ⌊k·share⌋. */
export const isPrimaryCard = (k: number, share: number) =>
  share >= 1 || (share > 0 && Math.floor((k + 1) * share) > Math.floor(k * share));

/**
 * Two voices per card — one speaker, one teacher — like the hand-built original drills:
 * the primary voice takes its share of cards and the other speakers rotate through the rest.
 */
export function assignVoices(cards: Card[], plan: VoicePlan, lang = "es"): DrillCard[] {
  const others = plan.speakers.length ? plan.speakers : plan.primary ? [plan.primary] : [];
  if (!others.length || !plan.teachers.length) throw new Error("Pick at least one speaker and one teacher voice");
  let otherTurn = 0;
  return cards.map((c, k) => {
    const usePrimary = plan.primary && isPrimaryCard(k, plan.primaryShare);
    const speaker = usePrimary ? plan.primary! : others[otherTurn++ % others.length];
    const speak = c.speak || speakable(c.front, c.example, lang);
    return {
      id: c.id,
      speak,
      en: cleanField(c.gloss),
      chunks: c.chunks ?? chunkSentence(speak, lang),
      speaker,
      teacher: plan.teachers[k % plan.teachers.length],
    };
  });
}
