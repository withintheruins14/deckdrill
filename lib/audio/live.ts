// Keyless fallback: speak a drill schedule live with the device's own voices (Web Speech API).
// Browsers can't record speechSynthesis, so this plays in real time instead of making an MP3.
// Gaps are sized from how long each line actually took to say.
import { gapSeconds, SLOW_RATE, type Step } from "../drill/schedule";

export function systemVoices(lang?: string): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === "undefined") return [];
  const all = speechSynthesis.getVoices();
  return lang ? all.filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase())) : all;
}

/** Voices load asynchronously in most browsers. */
export function whenVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === "undefined") return Promise.resolve([]);
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export type LiveState = { index: number; total: number; label: string; playing: boolean };

export class LivePlayer {
  private stopped = false;
  private paused = false;
  private wake: (() => void) | null = null;
  constructor(private steps: Step[], private onState: (s: LiveState) => void) {}

  stop() {
    this.stopped = true;
    speechSynthesis.cancel();
    this.wake?.();
  }
  pause() {
    this.paused = true;
    speechSynthesis.pause();
  }
  resume() {
    this.paused = false;
    speechSynthesis.resume();
    this.wake?.();
  }

  private async hold() {
    while (this.paused && !this.stopped) await new Promise<void>((r) => (this.wake = r));
  }

  private wait(sec: number) {
    return new Promise<void>((r) => {
      const id = setTimeout(r, sec * 1000);
      this.wake = () => { clearTimeout(id); r(); };
    });
  }

  private say(text: string, voiceName: string, lang: string, slow: boolean) {
    return new Promise<number>((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = speechSynthesis.getVoices().find((x) => x.name === voiceName) ?? systemVoices(lang.split(/[-_]/)[0])[0];
      if (v) u.voice = v;
      u.lang = v?.lang ?? lang;
      u.rate = slow ? SLOW_RATE : 1;
      const started = performance.now();
      const end = () => resolve((performance.now() - started) / 1000);
      u.onend = end;
      u.onerror = end;
      speechSynthesis.speak(u);
    });
  }

  async play(from = 0) {
    const spoken = new Map<string, number>();
    let label = "";
    for (let i = from; i < this.steps.length && !this.stopped; i++) {
      await this.hold();
      const s = this.steps[i];
      if (s.t === "mark") { label = s.label; continue; }
      this.onState({ index: i, total: this.steps.length, label, playing: true });
      if (s.t === "clip") spoken.set(s.clip.key, await this.say(s.clip.text, s.clip.voice.id, s.clip.voice.lang, s.clip.rate === "slow"));
      else if (s.t === "pause") await this.wait(s.s);
      else await this.wait(gapSeconds(s, spoken.get(s.ref) ?? 1.5));
    }
    this.onState({ index: this.steps.length, total: this.steps.length, label, playing: false });
  }
}
