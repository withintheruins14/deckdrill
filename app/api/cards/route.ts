import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { Output, generateText } from "ai";
import { SYSTEM, cardsSchema, generateRequest, userPrompt } from "@/lib/cards/generate";
import { LLM_PROVIDERS, type LlmProvider } from "@/lib/providers/catalog";
import { fail, userKey } from "@/lib/server/relay";

// Writes a batch of cards with the visitor's own LLM key. The browser calls this in batches
// of up to 12 so each request stays well inside the function time limit.
export const maxDuration = 300;

function model(provider: LlmProvider, apiKey: string, id: string) {
  if (provider === "anthropic") return createAnthropic({ apiKey })(id);
  if (provider === "openai") return createOpenAI({ apiKey })(id);
  return createGoogleGenerativeAI({ apiKey })(id);
}

export async function POST(req: Request) {
  const key = userKey(req);
  if (!key) return fail(401, "Add an Anthropic, OpenAI or Gemini key in Settings first");
  const raw = (await req.json().catch(() => null)) as { provider?: string; model?: string; request?: unknown } | null;
  const provider = raw?.provider as LlmProvider;
  if (!raw || !(provider in LLM_PROVIDERS)) return fail(400, "Unknown provider");
  const modelId = typeof raw.model === "string" && /^[\w.:\-/]{2,80}$/.test(raw.model) ? raw.model : LLM_PROVIDERS[provider].defaultModel;
  const parsed = generateRequest.safeParse(raw.request);
  if (!parsed.success) return fail(400, "Check the topic, level and card count");

  try {
    const { output } = await generateText({
      model: model(provider, key, modelId),
      system: SYSTEM,
      prompt: userPrompt(parsed.data),
      output: Output.object({ schema: cardsSchema }),
      maxRetries: 1,
    });
    return Response.json({ cards: output.cards.slice(0, parsed.data.count) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = /401|403|invalid.*key|authentication|api key/i.test(msg) ? 401 : /429|rate|quota/i.test(msg) ? 429 : 502;
    const hint = status === 401 ? "the key was rejected" : status === 429 ? "rate limit or quota reached" : "the model didn't return usable cards — try again or pick another model";
    return fail(status, `${LLM_PROVIDERS[provider].name}: ${hint}`);
  }
}
