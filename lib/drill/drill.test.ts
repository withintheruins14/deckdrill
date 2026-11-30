import { test } from "node:test";
import assert from "node:assert/strict";
import demo from "../demo/farm.json" with { type: "json" };
import { chunkSentence, speakable, cleanField } from "./text";
import { pimsleur, glossika, backToBack, gapSeconds, MAX_PAUSE, uniqueClips, timeline, estimateClip, characterCounts } from "./schedule";
import { assignVoices, isPrimaryCard } from "./voices";
import { describeDrill } from "./anatomy";
import { knownStyles } from "../store/project";

const me = { provider: "elevenlabs" as const, id: "me", name: "Me", lang: "es-MX" };
const dalia = { provider: "azure" as const, id: "es-MX-DaliaNeural", name: "Dalia", lang: "es-MX" };
const guy = { provider: "azure" as const, id: "en-US-GuyNeural", name: "Guy", lang: "en-US" };

// The demo cards keep the chunks the original Python pipeline produced. (Character names were
// swapped for generic ones; one card was re-chunked because its old name, "Van", is also a verb.)
test("chunker matches the Python pipeline on every demo drill card", () => {
  let n = 0;
  for (const sub of demo.subdecks) for (const c of sub.cards as any[]) {
    if (!c.chunks) continue;
    assert.equal(speakable(c.front, c.example), c.speak, c.front);
    assert.deepEqual(chunkSentence(c.speak), c.chunks, c.speak);
    n++;
  }
  assert.equal(n, 120);
});

test("cleanField strips Anki markup", () => {
  assert.equal(cleanField("¿dónde queda...? [sound:demo_q01.mp3]"), "¿dónde queda?");
  assert.equal(cleanField("a <b>b</b>&nbsp;c"), "a b c");
});

test("primary voice share spreads evenly", () => {
  const hits = Array.from({ length: 100 }, (_, k) => isPrimaryCard(k, 0.75)).filter(Boolean).length;
  assert.equal(hits, 75);
  assert.equal(isPrimaryCard(5, 0), false);
  assert.equal(isPrimaryCard(5, 1), true);
});

test("schedules have the expected shape", () => {
  const cards = assignVoices((demo.subdecks[2].cards as any[]).slice(0, 12),
    { primary: me, primaryShare: 0.75, speakers: [dalia], teachers: [guy] });
  assert.equal(cards.filter((c) => c.speaker.id === "me").length, 9);
  const p = pimsleur(cards);
  const marks = p.filter((s) => s.t === "mark");
  assert.equal(marks.length, 12 + 1);
  // intro cue + a recall right away + 3 spaced recalls + the final pass
  const enCues = p.filter((s) => s.t === "clip" && s.clip.text === cards[0].en).length;
  assert.equal(enCues, 1 + 1 + 3 + 1);
  // one slow and one normal round after the build-up, not two of each
  assert.equal(p.filter((s) => s.t === "clip" && s.clip.rate === "slow" && s.clip.text === cards[0].speak).length, 1);
  const g = glossika(cards);
  // two passes, the sentence twice each time, never slowed
  assert.equal(g.filter((s) => s.t === "clip" && s.clip.rate === "slow").length, 0);
  assert.equal(g.filter((s) => s.t === "clip" && s.clip.text === cards[0].speak).length, 4);
  const t = timeline(p, estimateClip);
  assert.ok(t.seconds > 60 && t.marks.length === 13);
  const counts = characterCounts(p);
  assert.ok(counts.find((x) => x.voice.id === "me")!.chars > 0);
  assert.ok(uniqueClips(p).length < p.filter((s) => s.t === "clip").length);
});

test("pauses follow the sentence's length up to the cap", () => {
  const gap = { t: "gap", ref: "x", mul: 1, add: 0.3 } as const;
  assert.equal(gapSeconds(gap, 2), 2.3);
  assert.equal(gapSeconds(gap, 20), MAX_PAUSE);
  // A long sentence never leaves more than the cap of silence, in any style.
  const long = "palabra ".repeat(60).trim();
  const [card] = assignVoices([{ id: "1", front: long, gloss: "a very long sentence" }], { primaryShare: 0, speakers: [dalia], teachers: [guy] });
  for (const steps of [pimsleur([card]), glossika([card])]) {
    const pauses = steps.filter((s) => s.t === "gap").map((s) => gapSeconds(s as typeof gap, estimateClip({ key: "", voice: dalia, text: long, rate: "slow" })));
    assert.ok(pauses.length && pauses.every((s) => s === MAX_PAUSE));
  }
});

test("two drills in one file play whole, one after the other, at no extra cost", () => {
  const cards = assignVoices((demo.subdecks[2].cards as any[]).slice(0, 12), { primaryShare: 0, speakers: [dalia], teachers: [guy] });
  const p = pimsleur(cards);
  const g = glossika(cards);
  const both = backToBack([{ label: "Pimsleur-style", steps: p }, { label: "Glossika-style", steps: g }]);
  // Section mark, the first drill untouched, a pause, section mark, the second drill untouched.
  assert.deepEqual(both, [{ t: "mark", label: "— Pimsleur-style —" }, ...p, { t: "pause", s: 3 }, { t: "mark", label: "— Glossika-style —" }, ...g]);
  const seconds = (steps: typeof p) => timeline(steps, estimateClip).seconds;
  assert.ok(Math.abs(seconds(both) - (seconds(p) + seconds(g) + 3)) < 1e-6);
  // Glossika only uses lines Pimsleur already made, so the file bills the same as Pimsleur alone.
  assert.deepEqual(uniqueClips(both).map((c) => c.key).sort(), uniqueClips(p).map((c) => c.key).sort());
});

test("saved projects drop the retired mixed style", () => {
  assert.deepEqual(knownStyles(["mixed", "pimsleur", "glossika"]), ["pimsleur", "glossika"]);
  assert.deepEqual(knownStyles(["mixed", "glossika"]), ["glossika"]);
  assert.deepEqual(knownStyles(["mixed"]), ["pimsleur", "glossika"]);
  assert.deepEqual(knownStyles([]), []);
});

test("anatomy describes a drill on the same timeline the renderer uses", () => {
  const cards = assignVoices((demo.subdecks[2].cards as any[]).slice(0, 12), { primaryShare: 0, speakers: [dalia], teachers: [guy] });
  for (const steps of [pimsleur(cards), glossika(cards)]) {
    const a = describeDrill(steps, cards);
    assert.ok(Math.abs(a.seconds - timeline(steps, estimateClip).seconds) < 1e-6);
    assert.ok(a.youShare > 0.2 && a.youShare < 0.8, String(a.youShare));
    assert.equal(a.mix[0].kind, "you");
    assert.ok(a.mix.every((m) => m.kind !== "rest" && m.seconds > 0));
    assert.ok(a.mix.reduce((n, m) => n + m.seconds, 0) <= a.seconds);
    // A new card opens on its English cue and always leaves room to speak.
    assert.equal(a.first[0].kind, "cue");
    assert.ok(a.first.some((s) => s.kind === "you"));
  }
  // The example card skips any too short to build up, so the pattern is the full one.
  assert.ok(cards[0].chunks.length === 0 && cards.some((c) => c.chunks.length));
  const kinds = (steps: ReturnType<typeof pimsleur>) => new Set(describeDrill(steps, cards).first.map((s) => s.kind));
  assert.ok(kinds(pimsleur(cards)).has("chunk"));
  assert.ok(!kinds(glossika(cards)).has("chunk"));
  assert.deepEqual(describeDrill([], []), { seconds: 0, youShare: 0, first: [], mix: [] });
});

test("other languages: no Spanish ¿, native question marks, word chunks without spaces", () => {
  assert.equal(speakable("tu viens ce soir?", "", "fr-FR"), "Tu viens ce soir?");
  assert.equal(speakable("هل أنت قادم الليلة؟", "", "ar-EG"), "هل أنت قادم الليلة؟");
  assert.equal(speakable("vienes esta noche?", "", "es-MX"), "¿Vienes esta noche?");
  const ja = speakable("今日は友達と一緒に図書館で勉強しました", "", "ja-JP");
  assert.equal(ja.at(-1), "。");
  const chunks = chunkSentence(ja, "ja-JP");
  assert.ok(chunks.length >= 2 && chunks.every((c) => ja.includes(c) && !/^[はがをにでとの]/.test(c)), String(chunks));
});
