import { createAgentUIStreamResponse } from "ai";
import { siteAgent } from "@/lib/agent";

// Public endpoint on the site's own AI Gateway key: keep conversations short so a single
// visitor can't run up the bill. (Visitors' own keys are only used in the studio.)
const MAX_MESSAGES = 20;
const MAX_BODY_BYTES = 24_000;

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return new Response("Conversation too long", { status: 413 });

  let messages: unknown;
  try {
    ({ messages } = JSON.parse(body));
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (!Array.isArray(messages) || messages.length > MAX_MESSAGES) {
    return new Response("Conversation too long", { status: 413 });
  }

  return createAgentUIStreamResponse({ agent: siteAgent, uiMessages: messages });
}
