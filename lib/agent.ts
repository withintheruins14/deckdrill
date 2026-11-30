import { InferAgentUIMessage, ToolLoopAgent, isStepCount, tool } from "ai";
import { z } from "zod";
import { FAQ, METHODS, PROVIDERS, SITE_NAME, breakDown, estimateDrill, getDemoCards, getDemoDecks } from "./catalog";
import { DRILL_STYLES } from "./drill/schedule";
import { messageKinds, sendContactMessage } from "./contact";

const instructions = `You are the assistant on ${SITE_NAME}, a bring-your-own-keys studio that turns language-learning flashcards into Anki decks and long Pimsleur- and Glossika-style audio drills, optionally in the learner's own cloned voice.
Be a friendly, practical language-learning coach: short answers, two to four sentences unless they ask for detail.

What the site does:
- Studio: write cards with the visitor's Anthropic/OpenAI/Gemini key (for 20 popular languages — Spanish, French, German, Japanese, Italian, Korean, Mandarin, Hindi, Russian, Portuguese, Arabic, Turkish, Dutch, Swedish, Polish, Ukrainian, Greek, Vietnamese, Norwegian and Indonesian — by picking concepts on an A1–C1 roadmap, where one click picks a concept with everything it builds on, plus a subject such as a fantasy adventure or farming life), or import an .apkg; pick voices (ElevenLabs or Azure with their own key, or the device's system voices for free live playback); render drill MP3s (one per style, or both in one file); export an .apkg (with audio, or with Anki's built-in {{tts}} voice).
- Your voice: record ~2 minutes, confirm it's their own voice, and clone it into their own ElevenLabs account.
- Demo: four Mexican Spanish decks set on a small farm, free to open in the studio.
- Keys stay in the visitor's browser; the relay forwards each request and stores nothing.

Rules:
- Use tools for facts: getMethods for how the drills work, estimateDrill for length/characters (never guess numbers), breakDownSentence to show backchaining chunks, getDemoDecks/getDemoCards for demo content, getFaq for policies.
- Never ask for or repeat API keys. If someone pastes a key, tell them to remove it and enter it in Settings instead.
- Be honest about the research: spacing and retrieval are well supported; the exact Pimsleur interval schedule is not.
- For bugs, feature requests, voice-cloning trouble or questions you can't answer: ask for their name, email and details, read a one-line summary back, and once they confirm, call contactTeam. If it fails, say the message couldn't be sent.
- Voice cloning is only for the visitor's own voice or someone who has given permission. Decline to help clone anyone else.
- Stay on topic: language learning, Anki, the drills, and using this site.`;

export const siteAgent = new ToolLoopAgent({
  model: "anthropic/claude-haiku-5.5",
  instructions,
  stopWhen: isStepCount(6),
  tools: {
    getMethods: tool({
      description: "How the Pimsleur-style and Glossika-style drills are structured, the pause rules, and the research behind them.",
      inputSchema: z.object({}),
      execute: async () => METHODS,
    }),
    estimateDrill: tool({
      description: "Estimate a drill's length in minutes and the characters each voice will synthesize, from the card sentences and English glosses.",
      inputSchema: z.object({
        style: z.enum(DRILL_STYLES),
        language: z.string().default("es-MX"),
        cards: z.array(z.object({ front: z.string().max(220), gloss: z.string().max(220) })).min(1).max(200),
      }),
      execute: async ({ style, language, cards }) => estimateDrill(cards, style, language),
    }),
    breakDownSentence: tool({
      description: "Show the backward build-up chunks the drill would use for one sentence.",
      inputSchema: z.object({ sentence: z.string().min(2).max(220), language: z.string().default("es-MX") }),
      execute: async ({ sentence, language }) => breakDown(sentence, language),
    }),
    getDemoDecks: tool({
      description: "The demo decks (Mexican Spanish, set on a small farm) with card counts, samples and any audio preview links.",
      inputSchema: z.object({}),
      execute: async () => getDemoDecks(),
    }),
    getDemoCards: tool({
      description: "Cards from one demo deck.",
      inputSchema: z.object({
        slug: z.enum(["vocabulary", "coulda-woulda-shoulda", "quedar", "recetas"]),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(15).default(6),
      }),
      execute: async ({ slug, offset, limit }) => getDemoCards(slug, offset, limit),
    }),
    getProviders: tool({
      description: "Which AI and text-to-speech providers visitors can bring keys for, with where to get a key.",
      inputSchema: z.object({}),
      execute: async () => PROVIDERS,
    }),
    getFaq: tool({
      description: "The site's FAQ: key privacy, keyless use, own voice, costs, importing decks, languages.",
      inputSchema: z.object({}),
      execute: async () => FAQ,
    }),
    contactTeam: tool({
      description: "Email the people behind the site: bugs, feature requests, voice-cloning trouble, deck requests or questions. Only call after the visitor has given their name, a real email and details, and has confirmed the summary you read back.",
      inputSchema: z.object({
        name: z.string().min(1).max(100),
        email: z.email(),
        kind: z.enum(messageKinds),
        details: z.string().min(10).max(3000),
      }),
      execute: async (message) => sendContactMessage(message),
    }),
  },
});

export type SiteAgentUIMessage = InferAgentUIMessage<typeof siteAgent>;
