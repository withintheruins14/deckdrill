"use client";
// Turns microphone recordings or uploaded files into compact mono MP3s for voice cloning
// (keeps uploads under the relay's size limit) and reports their length.
import { Mp3Encoder } from "@breezystack/lamejs";

const RATE = 44100;

export async function toMp3(input: Blob, name: string): Promise<{ file: File; seconds: number; peak: number }> {
  const ctx = new OfflineAudioContext(1, 1, RATE);
  const buf = await ctx.decodeAudioData(await input.arrayBuffer());
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels;
  }
  let peak = 0;
  for (const v of mono) peak = Math.max(peak, Math.abs(v));
  const enc = new Mp3Encoder(1, RATE, 128);
  const pcm = new Int16Array(mono.length);
  for (let i = 0; i < mono.length; i++) pcm[i] = Math.max(-32768, Math.min(32767, Math.round(mono[i] * 32767)));
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (let i = 0; i < pcm.length; i += 1152 * 32) parts.push(new Uint8Array(enc.encodeBuffer(pcm.subarray(i, i + 1152 * 32))));
  parts.push(new Uint8Array(enc.flush()));
  return { file: new File(parts, name.replace(/\.[^.]+$/, "") + ".mp3", { type: "audio/mpeg" }), seconds: buf.duration, peak };
}

export function pickRecorderType() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}
