// The shape every language roadmap follows. Levels are CEFR A1–C1 for every language, so the
// studio's map reads the same whichever one you're learning.

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];
export const STAGES: Record<Level, string> = { A1: "Foundations", A2: "Everyday life", B1: "Connecting ideas", B2: "Nuance", C1: "Fluency" };

export type Concept = {
  /** Unique within its roadmap; also tagged onto the cards written for it. Lowercase, a-z 0-9 and hyphens. */
  id: string;
  level: Level;
  /** Short label for the map, 2–5 words. */
  name: string;
  /** What the cards should practice, in English with example forms in the target language. Sent to the model. */
  focus: string;
  /** Concepts this builds on, all at the same level or lower. */
  after: string[];
  /** Only shown for these exact language tags (a regional line, e.g. ["es-MX"]). */
  only?: string[];
  /** A demo deck slug that already covers this concept. */
  demo?: string;
};

export type Roadmap = {
  /** The base language subtag, e.g. "es", "pt", "zh". */
  lang: string;
  name: string;
  /** Topic for the travel subject preset, set where the language is spoken. */
  travel: string;
  concepts: Concept[];
};
