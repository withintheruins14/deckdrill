// Stateless relay helpers. Visitors' keys arrive per request in the x-user-key header,
// are forwarded to one fixed upstream host, and are never stored or logged.
import "server-only";
import { AZURE_REGIONS, ELEVEN_MODEL } from "../providers/catalog";

export const ELEVEN = "https://api.elevenlabs.io";
export const azureHost = (region: string) => `https://${region}.tts.speech.microsoft.com`;

export function userKey(req: Request): string | null {
  const k = req.headers.get("x-user-key")?.trim();
  return k && k.length >= 8 && k.length <= 400 && !/\s/.test(k) ? k : null;
}

export const fail = (status: number, error: string) => Response.json({ error }, { status });

export const validRegion = (r: unknown): r is string => typeof r === "string" && AZURE_REGIONS.includes(r);
export const validElevenId = (id: unknown): id is string => typeof id === "string" && /^[A-Za-z0-9]{8,40}$/.test(id);
export const validAzureVoice = (id: unknown): id is string => typeof id === "string" && /^[a-z]{2,3}-[A-Z]{2,4}-[A-Za-z0-9]+Neural$/.test(id);

/** Turn an upstream error into a short message without echoing anything sensitive. */
export async function upstreamError(res: Response, who: string) {
  let detail = "";
  try {
    const j = await res.json();
    detail = j?.detail?.message ?? j?.detail?.status ?? j?.error?.message ?? j?.message ?? "";
  } catch {}
  const hint =
    res.status === 401 || res.status === 403 ? "the key was rejected" :
    res.status === 429 ? "rate limit or quota reached" :
    res.status === 402 ? "out of credits" : `error ${res.status}`;
  return fail(res.status >= 500 ? 502 : res.status, `${who}: ${hint}${detail ? ` — ${String(detail).slice(0, 160)}` : ""}`);
}

const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export function azureSsml(voice: string, text: string, slow: boolean) {
  const lang = voice.split("-").slice(0, 2).join("-");
  const body = slow ? `<prosody rate="-20%">${xml(text)}</prosody>` : xml(text);
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${voice}">${body}</voice></speak>`;
}

export const elevenBody = (text: string, slow: boolean) =>
  JSON.stringify({
    text,
    model_id: ELEVEN_MODEL,
    voice_settings: { stability: 0.5, similarity_boost: 0.8, speed: slow ? 0.8 : 1.0 },
  });

/** fetch() that turns network failures into a clean 502 instead of an unhandled error. */
export async function upstream(who: string, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    return Response.json({ error: `${who}: couldn't reach the service — try again in a moment` }, { status: 502, statusText: "unreachable" });
  }
}
export const unreachable = (r: Response) => r.statusText === "unreachable";
