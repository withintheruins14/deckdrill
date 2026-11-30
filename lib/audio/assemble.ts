// Browser-side drill rendering: fetch every clip (cache first), decode to 24 kHz mono,
// trim each clip's built-in silence, lay the schedule out, and stream it through an MP3
// encoder. Same processing as the Python build: 30 ms lead / 80 ms tail around speech,
// a 20 ms fade on the tail, one static gain to a -1 dBFS peak, and a faint pink room tone
// so the gaps aren't dead digital silence.
import { Mp3Encoder } from "@breezystack/lamejs";
import { formatClock, gapSeconds, uniqueClips, type Clip, type Step } from "../drill/schedule";
import { getClip, putClip } from "./cache";

export const SR = 24000;
const THRESH = 0.005;

export type FetchClip = (clip: Clip) => Promise<ArrayBuffer>;
export type Progress = (p: { phase: "voices" | "encoding"; done: number; total: number; failed: number }) => void;

async function decode(bytes: ArrayBuffer): Promise<Float32Array | null> {
  const ctx = new OfflineAudioContext(1, 1, SR); // decodeAudioData resamples to the context rate
  const buf = await ctx.decodeAudioData(bytes.slice(0));
  const ch = buf.getChannelData(0);
  let mono = ch;
  if (buf.numberOfChannels > 1) {
    mono = new Float32Array(ch.length);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels;
    }
  }
  return trim(mono);
}

export function trim(a: Float32Array): Float32Array | null {
  let first = -1, last = -1;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i]) > THRESH) { if (first < 0) first = i; last = i; }
  if (first < 0) return null;
  const b = a.slice(Math.max(first - Math.round(0.03 * SR), 0), Math.min(last + Math.round(0.08 * SR), a.length));
  const n = Math.min(Math.round(0.02 * SR), b.length);
  for (let i = 0; i < n; i++) b[b.length - n + i] *= 1 - i / n;
  return b;
}

/** Gets one clip's encoded audio, from the cache or the provider (and then caches it). */
export async function clipBytes(clip: Clip, fetchClip: FetchClip): Promise<ArrayBuffer> {
  const hit = await getClip(clip.key);
  if (hit) return hit;
  const bytes = await fetchClip(clip);
  await putClip(clip.key, bytes);
  return bytes;
}

async function pool<T>(items: T[], n: number, fn: (t: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

function pinkTone(seconds: number, peak: number): Float32Array {
  // Paul Kellet's economy pink filter over white noise; deterministic seed.
  const out = new Float32Array(Math.round(seconds * SR));
  let seed = 7, b0 = 0, b1 = 0, b2 = 0, max = 0;
  for (let i = 0; i < out.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const w = seed / 2 ** 31 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    out[i] = b0 + b1 + b2 + w * 0.1848;
    max = Math.max(max, Math.abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] *= peak / max;
  return out;
}

export async function renderDrill(steps: Step[], fetchClip: FetchClip, onProgress?: Progress, signal?: AbortSignal) {
  const clips = uniqueClips(steps);
  const audio = new Map<string, Float32Array>();
  const failed: { clip: Clip; error: string }[] = [];
  let done = 0;
  await pool(clips, 3, async (clip) => {
    if (signal?.aborted) return;
    let lastErr = "";
    for (let attempt = 0; attempt < 3 && !audio.has(clip.key); attempt++) {
      try {
        const a = await decode(await clipBytes(clip, fetchClip));
        if (a) audio.set(clip.key, a);
        else lastErr = "empty audio";
      } catch (e) {
        lastErr = e instanceof Error ? e.message : String(e);
        if (/40[13]|quota|credits/i.test(lastErr)) break; // auth / quota: retrying won't help
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
      }
    }
    if (!audio.has(clip.key)) failed.push({ clip, error: lastErr });
    onProgress?.({ phase: "voices", done: ++done, total: clips.length, failed: failed.length });
  });
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");

  let peak = 1e-9;
  for (const a of audio.values()) for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i]));
  const gain = 10 ** (-1 / 20) / peak;
  const tone = pinkTone(10, 0.0007);

  const enc = new Mp3Encoder(1, SR, 96);
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const block = new Int16Array(1152 * 16);
  let fill = 0, pos = 0;
  const flushBlock = () => {
    if (fill) parts.push(new Uint8Array(enc.encodeBuffer(block.subarray(0, fill))));
    fill = 0;
  };
  const write = (src: Float32Array | null, n: number) => {
    for (let i = 0; i < n; i++) {
      const v = (src ? src[i] * gain : 0) + tone[pos++ % tone.length];
      block[fill++] = Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
      if (fill === block.length) flushBlock();
    }
  };

  const marks: string[] = [];
  let t = 0;
  const kept = steps.filter((s) => s.t !== "clip" || audio.has(s.clip.key));
  for (const [i, s] of kept.entries()) {
    if (s.t === "clip") {
      const a = audio.get(s.clip.key)!;
      write(a, a.length); t += a.length / SR;
    } else if (s.t === "pause" || s.t === "gap") {
      const sec = s.t === "pause" ? s.s : audio.has(s.ref) ? gapSeconds(s, audio.get(s.ref)!.length / SR) : 0;
      const n = Math.round(sec * SR);
      write(null, n); t += n / SR;
    } else marks.push(`${formatClock(t)}  ${s.label}`);
    if (i % 400 === 0) {
      onProgress?.({ phase: "encoding", done: i, total: kept.length, failed: failed.length });
      await new Promise((r) => setTimeout(r)); // keep the page responsive
    }
  }
  flushBlock();
  parts.push(new Uint8Array(enc.flush()));
  onProgress?.({ phase: "encoding", done: kept.length, total: kept.length, failed: failed.length });
  return { mp3: new Blob(parts, { type: "audio/mpeg" }), order: marks.join("\n") + "\n", seconds: t, failed };
}
