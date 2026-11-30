import { upstream, unreachable, ELEVEN, azureHost, azureSsml, elevenBody, fail, upstreamError, userKey, validAzureVoice, validElevenId, validRegion } from "@/lib/server/relay";

// Synthesizes one line with the visitor's own ElevenLabs or Azure key. Returns MP3 bytes.
export const maxDuration = 60;

export async function POST(req: Request) {
  const key = userKey(req);
  if (!key) return fail(401, "Add your API key in Settings first");
  let body: { provider?: string; voice?: string; text?: string; rate?: string; region?: string };
  try {
    body = await req.json();
  } catch {
    return fail(400, "Bad request");
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > 600) return fail(400, "Text must be 1–600 characters");
  const slow = body.rate === "slow";

  if (body.provider === "elevenlabs") {
    if (!validElevenId(body.voice)) return fail(400, "Unknown ElevenLabs voice");
    const res = await upstream("ElevenLabs", `${ELEVEN}/v1/text-to-speech/${body.voice}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: elevenBody(text, slow),
    });
    if (unreachable(res)) return res;
    if (!res.ok) return upstreamError(res, "ElevenLabs");
    return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  }

  if (body.provider === "azure") {
    if (!validRegion(body.region)) return fail(400, "Pick your Azure Speech region in Settings");
    if (!validAzureVoice(body.voice)) return fail(400, "Unknown Azure voice");
    const res = await upstream("Azure Speech", `${azureHost(body.region)}/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
        "User-Agent": "deckdrill",
      },
      body: azureSsml(body.voice, text, slow),
    });
    if (unreachable(res)) return res;
    if (!res.ok) return upstreamError(res, "Azure Speech");
    return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  }

  return fail(400, "Unknown provider");
}
