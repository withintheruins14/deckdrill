import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { FAQ, METHODS, PROVIDERS, breakDown, estimateDrill, getDemoCards, getDemoDecks } from "@/lib/catalog";
import { buildSchedule, DRILL_STYLES, MAX_PAUSE, type VoiceRef } from "@/lib/drill/schedule";
import { assignVoices } from "@/lib/drill/voices";

// Public, read-only MCP server so AI assistants (Claude, ChatGPT, Cursor…) can plan drills,
// break sentences down and browse the demo decks. Connect with: <site>/api/mcp
const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });

const cardList = z.array(z.object({
  front: z.string().max(220).describe("Target-language sentence"),
  gloss: z.string().max(220).describe("English meaning (used as the cue)"),
})).min(1).max(200);
const voice = (id: string, lang: string): VoiceRef => ({ provider: "system", id, name: id, lang });

const handler = createMcpHandler(
  (server) => {
    server.registerTool("get_methodology", {
      title: "How the drills work",
      description: "Structure of the Pimsleur-style and Glossika-style drills, pause rules, review offsets, and the research behind them.",
      inputSchema: z.object({}),
    }, async () => json(METHODS));

    server.registerTool("break_down_sentence", {
      title: "Backchaining chunks",
      description: "The backward build-up chunks (shortest first) a drill would use for a sentence.",
      inputSchema: z.object({ sentence: z.string().min(2).max(220), language: z.string().default("es-MX") }),
    }, async ({ sentence, language }) => json(breakDown(sentence, language)));

    server.registerTool("estimate_drill", {
      title: "Estimate a drill",
      description: "Estimated length (minutes) and TTS characters for a Pimsleur- or Glossika-style drill built from these cards.",
      inputSchema: z.object({ style: z.enum(DRILL_STYLES), language: z.string().default("es-MX"), cards: cardList }),
    }, async ({ style, language, cards }) => json(estimateDrill(cards, style, language)));

    server.registerTool("build_drill_script", {
      title: "Drill script",
      description: "The full step-by-step drill script (what is said, by which role, at which speed, and every pause) — enough to render it with any TTS.",
      inputSchema: z.object({ style: z.enum(DRILL_STYLES), language: z.string().default("es-MX"), cards: cardList.max(60) }),
    }, async ({ style, language, cards }) => {
      const drill = assignVoices(cards.map((c, i) => ({ id: String(i), ...c })),
        { primaryShare: 0, speakers: [voice("speaker", language)], teachers: [voice("teacher", "en-US")] }, language);
      const steps = buildSchedule(style, drill).map((s) =>
        s.t === "clip" ? { say: s.clip.text, role: s.clip.voice.id, speed: s.clip.rate === "slow" ? 0.8 : 1 }
        : s.t === "pause" ? { pause_seconds: s.s }
        : s.t === "gap" ? { pause: `${s.mul} × length of "${s.ref.split("|").pop()}" + ${s.add}s, at most ${MAX_PAUSE}s` }
        : { section: s.label });
      return json({ style, steps });
    });

    server.registerTool("list_demo_decks", {
      title: "Demo decks",
      description: "Demo decks (Mexican Spanish, set on a small farm) with card counts, samples and any audio preview URLs.",
      inputSchema: z.object({}),
    }, async () => json(getDemoDecks()));

    server.registerTool("get_demo_cards", {
      title: "Demo cards",
      description: "Cards (front, gloss, grammar note, example) from one demo deck.",
      inputSchema: z.object({
        slug: z.enum(["vocabulary", "coulda-woulda-shoulda", "quedar", "recetas"]),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(50).default(10),
      }),
    }, async ({ slug, offset, limit }) => json(getDemoCards(slug, offset, limit)));

    server.registerTool("get_faq", {
      title: "FAQ and providers",
      description: "Key privacy, keyless use, own-voice cloning, costs, supported providers and languages.",
      inputSchema: z.object({}),
    }, async () => json({ faq: FAQ, providers: PROVIDERS }));
  },
  { serverInfo: { name: "deckdrill", version: "1.0.0" } },
);

export { handler as GET, handler as POST };
