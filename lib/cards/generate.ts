import { z } from "zod";
import { langName } from "../providers/catalog";

export const cardSchema = z.object({
  front: z.string().min(1).max(220).describe("The target-language sentence or phrase, starting lowercase unless it begins with a name, no final period"),
  gloss: z.string().min(1).max(220).describe("Natural English meaning"),
  note: z.string().max(320).describe("One or two sentences on grammar or usage; wrap the key form in <b>…</b>, contrasts in <i>…</i>"),
  example: z.string().max(320).describe("One short context sentence in the target language, followed by the front itself as a full sentence"),
  tags: z.array(z.string().max(24)).max(4).describe("Lowercase grammar or topic tags"),
});
export const cardsSchema = z.object({ cards: z.array(cardSchema) });
export type GeneratedCard = z.infer<typeof cardSchema>;

export const generateRequest = z.object({
  language: z.string().max(10),
  topic: z.string().max(400),
  focus: z.string().max(700).default(""),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).default("B2"),
  shape: z.enum(["sentences", "phrases"]).default("sentences"),
  count: z.number().int().min(1).max(12),
  avoid: z.array(z.string().max(220)).max(400).default([]),
});
export type GenerateRequest = z.infer<typeof generateRequest>;

export const SYSTEM = `You write Anki flashcards for adult language learners who also drill them as audio (Pimsleur- and Glossika-style), so every front must sound natural when a native speaker says it aloud.

Card format (match it exactly):
- front: the target-language sentence or phrase. Start lowercase unless it begins with a proper noun; no final period; keep ¿…? on questions.
- gloss: the natural English meaning, not a word-for-word gloss.
- note: one or two sentences on the grammar or usage that make this card worth learning. Wrap the key form in <b>…</b> and contrasts in <i>…</i>. Mention regional usage when it matters.
- example: one short scene-setting sentence, then the front again as a full sentence.
- tags: up to four lowercase tags (grammar point, theme).

Rules:
- Correctness first. Use the requested regional variety for vocabulary, verb forms and register (for Mexico: ustedes not vosotros, jitomate, platicar, "ojalá y", "capaz que"…). Never mix varieties.
- Each card teaches something distinct; don't repeat anything in the "already in the deck" list — extend it with harder or different usage instead.
- Fronts for drilling should be full, speakable sentences of about 5–16 words unless phrases are requested.
- Stay inside the requested topic and grammar focus.`;

export function userPrompt(r: GenerateRequest) {
  return [
    `Target language: ${langName(r.language)} (${r.language})`,
    `Level: ${r.level}`,
    `Topic / setting: ${r.topic}`,
    r.focus ? `Grammar or vocabulary focus: ${r.focus}` : "",
    `Card shape: ${r.shape === "sentences" ? "full sentences (best for audio drills)" : "short phrases or collocations"}`,
    `Write exactly ${r.count} new cards.`,
    r.avoid.length ? `Already in the deck (do not repeat):\n${r.avoid.map((a) => `- ${a}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
}
