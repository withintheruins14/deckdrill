import { upstream, unreachable, ELEVEN, azureHost, fail, upstreamError, userKey, validRegion } from "@/lib/server/relay";

// Lists the voices a visitor's key can use (and, for ElevenLabs, their remaining credits).
export type ListedVoice = { id: string; name: string; lang: string; gender?: string; cloned?: boolean };

export async function POST(req: Request) {
  const key = userKey(req);
  if (!key) return fail(401, "Add your API key in Settings first");
  const { provider, region } = (await req.json().catch(() => ({}))) as { provider?: string; region?: string };

  if (provider === "elevenlabs") {
    const [vr, sr] = await Promise.all([
      upstream("ElevenLabs", `${ELEVEN}/v1/voices`, { headers: { "xi-api-key": key } }),
      upstream("ElevenLabs", `${ELEVEN}/v1/user/subscription`, { headers: { "xi-api-key": key } }),
    ]);
    if (unreachable(vr)) return vr;
    if (!vr.ok) return upstreamError(vr, "ElevenLabs");
    const v = (await vr.json()) as { voices?: { voice_id: string; name: string; category?: string; labels?: Record<string, string> }[] };
    const s = sr.ok ? ((await sr.json()) as Record<string, unknown>) : null;
    const voices: ListedVoice[] = (v.voices ?? []).map((x) => ({
      id: x.voice_id,
      name: x.name,
      lang: x.labels?.language ?? "multilingual",
      gender: x.labels?.gender,
      cloned: x.category === "cloned" || x.category === "professional",
    }));
    return Response.json({
      voices,
      account: s && {
        plan: s.tier,
        used: s.character_count,
        limit: s.character_limit,
        canClone: s.can_use_instant_voice_cloning,
      },
    });
  }

  if (provider === "azure") {
    if (!validRegion(region)) return fail(400, "Pick your Azure Speech region in Settings");
    const res = await upstream("Azure Speech", `${azureHost(region)}/cognitiveservices/voices/list`, {
      headers: { "Ocp-Apim-Subscription-Key": key },
    });
    if (unreachable(res)) return res;
    if (!res.ok) return upstreamError(res, "Azure Speech");
    const list = (await res.json()) as { ShortName: string; DisplayName: string; Locale: string; Gender: string; VoiceType: string }[];
    const voices: ListedVoice[] = list
      .filter((x) => x.VoiceType === "Neural" && /Neural$/.test(x.ShortName))
      .map((x) => ({ id: x.ShortName, name: x.DisplayName, lang: x.Locale, gender: x.Gender }));
    return Response.json({ voices, account: null });
  }

  return fail(400, "Unknown provider");
}
