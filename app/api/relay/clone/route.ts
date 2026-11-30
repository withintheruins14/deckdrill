import { upstream, unreachable, ELEVEN, fail, upstreamError, userKey } from "@/lib/server/relay";

// Creates an ElevenLabs Instant Voice Clone in the visitor's own account.
// The browser only sends this after the visitor confirms the voice is theirs (or that they
// have the speaker's permission), which is also an ElevenLabs terms requirement.
export const maxDuration = 120;
// Vercel functions accept ~4.5 MB request bodies; the browser MP3-encodes recordings first
// (128 kbps ≈ 1 MB a minute), so this allows roughly four minutes of audio.
const MAX_BYTES = 4.4 * 1024 * 1024;

export async function POST(req: Request) {
  const key = userKey(req);
  if (!key) return fail(401, "Add your ElevenLabs key in Settings first");
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BYTES) return fail(413, "Keep recordings under about four minutes in total");

  const form = await req.formData().catch(() => null);
  if (!form) return fail(400, "Bad request");
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  const consent = form.get("consent") === "yes";
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!name) return fail(400, "Give the voice a name");
  if (!consent) return fail(400, "Confirm the voice is yours, or that you have the speaker's permission");
  if (!files.length) return fail(400, "Add at least one recording");

  const up = new FormData();
  up.set("name", name);
  up.set("description", "Created with deckdrill for language drills");
  up.set("remove_background_noise", form.get("denoise") === "yes" ? "true" : "false");
  for (const f of files.slice(0, 5)) up.append("files", f, f.name || "sample.wav");

  const res = await upstream("ElevenLabs", `${ELEVEN}/v1/voices/add`, { method: "POST", headers: { "xi-api-key": key }, body: up });
  if (unreachable(res)) return res;
  if (!res.ok) return upstreamError(res, "ElevenLabs");
  const { voice_id } = (await res.json()) as { voice_id: string };
  return Response.json({ id: voice_id, name });
}
