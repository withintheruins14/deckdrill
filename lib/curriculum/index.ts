// Language roadmaps for the studio's Write with AI step. Each language loads on demand, so the
// studio only downloads the one being learned.
import { LEVELS, type Concept, type Roadmap } from "./types";

export * from "./types";

export const ROADMAP_LOADERS: Record<string, () => Promise<Roadmap>> = {
  es: () => import("./roadmaps/es").then((m) => m.default),
  fr: () => import("./roadmaps/fr").then((m) => m.default),
  de: () => import("./roadmaps/de").then((m) => m.default),
  ja: () => import("./roadmaps/ja").then((m) => m.default),
  it: () => import("./roadmaps/it").then((m) => m.default),
  ko: () => import("./roadmaps/ko").then((m) => m.default),
  zh: () => import("./roadmaps/zh").then((m) => m.default),
  hi: () => import("./roadmaps/hi").then((m) => m.default),
  ru: () => import("./roadmaps/ru").then((m) => m.default),
  pt: () => import("./roadmaps/pt").then((m) => m.default),
  ar: () => import("./roadmaps/ar").then((m) => m.default),
  tr: () => import("./roadmaps/tr").then((m) => m.default),
  nl: () => import("./roadmaps/nl").then((m) => m.default),
  sv: () => import("./roadmaps/sv").then((m) => m.default),
  pl: () => import("./roadmaps/pl").then((m) => m.default),
  uk: () => import("./roadmaps/uk").then((m) => m.default),
  el: () => import("./roadmaps/el").then((m) => m.default),
  vi: () => import("./roadmaps/vi").then((m) => m.default),
  nb: () => import("./roadmaps/nb").then((m) => m.default),
  id: () => import("./roadmaps/id").then((m) => m.default),
};

// Language tags whose base subtag differs from the roadmap's.
const ALIASES: Record<string, string> = { no: "nb", nn: "nb", cmn: "zh", in: "id" };

/** The roadmap key for a language tag like "pt-BR", or null if there's no roadmap for it. */
export function roadmapKey(lang: string): string | null {
  const base = lang.toLowerCase().split(/[-_]/)[0];
  const key = ALIASES[base] ?? base;
  return key in ROADMAP_LOADERS ? key : null;
}

export const conceptsFor = (r: Roadmap, lang: string) => r.concepts.filter((c) => !c.only || c.only.includes(lang));

/** Everything a concept builds on, directly or not, from the earliest level up. */
export function lineage(r: Roadmap, id: string): Concept[] {
  const byId = new Map(r.concepts.map((c) => [c.id, c]));
  const seen = new Set<string>();
  const walk = (cid: string) => {
    for (const a of byId.get(cid)?.after ?? []) if (!seen.has(a)) { seen.add(a); walk(a); }
  };
  walk(id);
  const order = (c: Concept) => LEVELS.indexOf(c.level) * 1000 + r.concepts.indexOf(c);
  return [...seen].flatMap((a) => byId.get(a) ?? []).sort((a, b) => order(a) - order(b));
}

/** Split a total across concepts as evenly as possible, earlier concepts taking the remainder. */
export function splitCount(total: number, n: number) {
  return Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
}

export const subjectsFor = (r: Roadmap | null) => [
  { label: "Fantasy adventure", topic: "A young hero crossing a fantasy kingdom: ancient ruins, a captured princess, swords, potions, a fairy companion, temples and a dark lord" },
  { label: "Farming life", topic: "Life on a farm in a small valley: crops, animals, the seasons, the market, and the neighbors in town" },
  { label: "Kitchen & recipes", topic: "Cooking at home and in a family restaurant: ingredients, recipes, the market, guests at the table" },
  ...(r ? [{ label: "Travel", topic: r.travel }] : []),
  { label: "Office life", topic: "Working in an office: meetings, the boss, deadlines, coworkers, lunch breaks, emails" },
  { label: "Family history", topic: "Tracing a family's history: grandparents, old letters, emigration, villages, church records, family stories" },
];
