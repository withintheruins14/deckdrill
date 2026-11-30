// Read-only views of the site's data and methods, shared by the on-site agent, the MCP server
// and /llms.txt so they never drift from what the studio actually does.
import demo from "./demo/farm.json";
import { buildSchedule, characterCounts, estimateClip, MAX_PAUSE, REVIEW_OFFSETS, SLOW_RATE, timeline, type DrillStyle, type VoiceRef } from "./drill/schedule";
import { describeDrill } from "./drill/anatomy";
import { chunkSentence, speakable } from "./drill/text";
import { assignVoices, type Card } from "./drill/voices";
import { LLM_PROVIDERS, TTS_PROVIDERS } from "./providers/catalog";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.deckdrill.app").replace(/\/$/, "");
export const SITE_NAME = "deckdrill";

export const METHODS = {
  pimsleur: {
    name: "Pimsleur-style",
    tagline: "Break each sentence down, then recall it on a widening schedule.",
    summary:
      "Each new card: English cue → the sentence → a backward build-up from the end (each chunk with a pause to repeat) → slow, then normal. Then a recall prompt (English cue, a pause to say it yourself, the answer) right away, again 1, 4 and 10 cards later, and once more in a final recall pass.",
    why: "Built on retrieval practice and spacing, the two most robust findings in memory research. Building up from the end keeps the sentence's natural final intonation on every repetition.",
  },
  glossika: {
    name: "Glossika-style",
    tagline: "Whole sentences at volume, for rhythm once the pieces are familiar.",
    summary: "Two passes through the deck. Each card: English cue → the sentence twice, each with a pause to repeat. No breakdown and no slowed version.",
    why: "High volume of whole sentences at natural speed — good for listening fluency and rhythm once the pieces are familiar.",
  },
  together: "The studio saves each style as its own MP3, or both in one MP3: the whole Pimsleur-style drill, then the whole Glossika-style drill. Both styles use the same lines, so one file costs no more than two.",
  evidence: [
    "Spacing: distributed review beats massed review (Cepeda et al., 2006 meta-analysis).",
    "Retrieval: trying to produce the answer beats re-hearing it (Roediger & Karpicke, 2006) — which is why the recall pause matters more than the repetition.",
    "Expanding vs. equal intervals is less settled than Pimsleur claimed (Karpicke & Roediger, 2007); what matters most is a short first delay and long delays eventually.",
    "Pure parroting without meaning transferred poorly in the old Audio-Lingual method — drill meaningful sentences with recall, not lists.",
  ],
  pauses: `Repeat pause = clip length + 0.3 s. Recall pause = 0.8 × answer length + 1.2 s. No pause runs longer than ${MAX_PAUSE} s. Slow versions play at 0.8× speed.`,
  reviewOffsets: REVIEW_OFFSETS,
  slowRate: SLOW_RATE,
} as const;

// Who may do what with the audio. Shown in the studio, the FAQ, /download and /legal.
export const VOICE_RIGHTS = {
  device:
    "Your computer's own voices are licensed by Apple (macOS) and Microsoft (Windows) for personal, non-commercial use. Drills you save with them are for your own study: don't sell, publish or share them.",
  provider:
    "ElevenLabs and Azure audio is governed by your own account's terms with them, since it's made with your key, on your plan.",
  clone: "Only clone your own voice, or a voice you have the speaker's explicit permission to use.",
} as const;

export const FAQ = [
  { q: "Will it work with my existing Anki decks?", a: "Yes — import any .apkg (including the newer compressed format). The studio reads the front and the first line of the back of each note, and turns them into MP3 drills." },
  { q: "Do you store my API keys?", a: "No. Keys stay in your browser (this tab only, unless you tick “remember on this device”). Each request sends the key to our stateless relay, which forwards it to that one provider and keeps nothing." },
  { q: "Can I use it without any keys?", a: "Yes. The demo decks and audio are free to browse. Drills can play live with your device's built-in voices, and exported decks can use Anki's own text-to-speech. Saving drill MP3s needs an ElevenLabs or Azure Speech key in the browser; the Mac and Windows app can also save drills spoken by your computer's own voices for free. Writing new cards needs an Anthropic, OpenAI or Gemini key." },
  { q: "How do I use my own voice?", a: "On the Your voice page, record about two minutes of clear speech (or upload a file), confirm it's your voice, and it's cloned into your own ElevenLabs account (Starter plan or higher). Then pick it as the main speaker in the studio — for example on 75% of cards, with another voice on the rest." },
  { q: "What does a drill cost?", a: "You pay the TTS provider directly, per character. A 30-card deck of full sentences is roughly 4,000–7,000 characters for the target-language speaker, depending on sentence length, plus about a third of that for the English cues. Both styles share the same lines — each sentence, its slow version and its chunks are made once — and the studio shows the exact count before you render. Rendered lines are cached in your browser, so re-rendering or exporting the deck afterwards costs nothing extra." },
  { q: "Can I share or sell the drills I make?", a: `It depends on the voices. ${VOICE_RIGHTS.device} ${VOICE_RIGHTS.provider} Cards you write are yours; cards an AI writes follow your AI provider's terms. Details: ${SITE_URL}/legal` },
  { q: "Which languages?", a: `Any language your voice provider speaks: pick one from the list or type its code (like ja-JP or sw-KE). Azure covers 140+ languages and variants, ElevenLabs voices (including your clone) speak about 30, and your computer’s voices depend on what it has installed. Japanese, Chinese and Thai sentences are broken down by word even without spaces. English is the cue language.` },
] as const;

export const PROVIDERS = {
  llm: Object.entries(LLM_PROVIDERS).map(([id, p]) => ({ id, name: p.name, defaultModel: p.defaultModel, keyUrl: p.keyUrl })),
  tts: Object.entries(TTS_PROVIDERS).map(([id, p]) => ({ id, name: p.name, keyUrl: p.keyUrl, note: p.note })),
  fallback: "System voices (Web Speech API) for live playback, and Anki's {{tts}} tag for decks — no key needed.",
};

// Desktop app (desktop/): installers live on GitHub Releases under versionless names, so the
// "latest" links below keep working when a new version is published.
const DESKTOP_REPO = "withintheruins14/deckdrill-desktop";
const latest = (file: string) => `https://github.com/${DESKTOP_REPO}/releases/latest/download/${file}`;
export const DESKTOP = {
  version: "1.0.4",
  releases: `https://github.com/${DESKTOP_REPO}/releases`,
  downloads: [
    { id: "mac-arm64", label: "Mac with Apple silicon", detail: "M1 or later · macOS 13+", url: latest("deckdrill-mac-arm64.dmg"), size: "121 MB" },
    { id: "mac-x64", label: "Mac with Intel", detail: "macOS 13+", url: latest("deckdrill-mac-x64.dmg"), size: "127 MB" },
    { id: "windows", label: "Windows", detail: "Windows 10 or 11, 64-bit", url: latest("deckdrill-Setup.exe"), size: "121 MB" },
  ],
  extras: [
    "Save drills as MP3s spoken by your computer's own voices, free and with no voice key.",
    "Send to Anki works without touching AnkiConnect's CORS settings.",
    "Drills and decks save through your system's own Save dialog.",
    "Its own window and Dock or taskbar icon, with your keys kept in the app.",
  ],
  // Shown next to the downloads: what saving with device voices allows.
  voiceNote: VOICE_RIGHTS.device,
} as const;

type DemoCard = Card & { speak?: string; chunks?: string[] };
const subdecks = demo.subdecks as { slug: string; name: string; cards: DemoCard[] }[];
// 4-minute previews of each demo drill, in public/demo/<slug>-<style>.mp3. Decks without an
// entry show no players.
export const DEMO_AUDIO: Partial<Record<string, { pimsleur: string; glossika: string }>> = {
  "coulda-woulda-shoulda": { pimsleur: "/demo/coulda-woulda-shoulda-pimsleur.mp3", glossika: "/demo/coulda-woulda-shoulda-glossika.mp3" },
  quedar: { pimsleur: "/demo/quedar-pimsleur.mp3", glossika: "/demo/quedar-glossika.mp3" },
  recetas: { pimsleur: "/demo/recetas-pimsleur.mp3", glossika: "/demo/recetas-glossika.mp3" },
};

export const getDemoDecks = () =>
  subdecks.map((s) => ({
    slug: s.slug,
    name: s.name,
    cards: s.cards.length,
    sample: s.cards.slice(0, 2).map((c) => ({ front: c.front, gloss: c.gloss })),
    audioPreview: DEMO_AUDIO[s.slug] ? { ...DEMO_AUDIO[s.slug]!, note: "First 4 minutes of each full drill" } : null,
  }));

export const getDemoDeck = (slug: string) => subdecks.find((s) => s.slug === slug);

export function getDemoCards(slug: string, offset = 0, limit = 10) {
  const s = getDemoDeck(slug);
  if (!s) return null;
  return {
    deck: s.name,
    total: s.cards.length,
    cards: s.cards.slice(offset, offset + limit).map(({ front, gloss, note, example, tags }) => ({ front, gloss, note, example, tags })),
  };
}

export function breakDown(sentence: string, lang = "es-MX") {
  const speak = speakable(sentence, "", lang);
  return { sentence: speak, chunks: chunkSentence(speak, lang), order: "shortest first — each chunk ends on the sentence's real ending" };
}

const placeholder = (provider: "elevenlabs" | "azure", id: string, lang: string): VoiceRef => ({ provider, id, name: id, lang });

/** Length and TTS characters for a drill, estimated from the card text (real renders measure each clip). */
export function estimateDrill(sentences: { front: string; gloss: string }[], style: DrillStyle, lang = "es-MX") {
  const cards = assignVoices(
    sentences.map((s, i) => ({ id: String(i), front: s.front, gloss: s.gloss })),
    { primaryShare: 0, speakers: [placeholder("elevenlabs", "speaker", lang)], teachers: [placeholder("azure", "teacher", "en-US")] },
    lang,
  );
  const steps = buildSchedule(style, cards);
  const t = timeline(steps, estimateClip);
  const chars = characterCounts(steps);
  return {
    style,
    cards: cards.length,
    minutes: Math.round(t.seconds / 6) / 10,
    speakerCharacters: chars.find((c) => c.voice.id === "speaker")?.chars ?? 0,
    teacherCharacters: chars.find((c) => c.voice.id === "teacher")?.chars ?? 0,
  };
}

export const demoEstimate = (slug: string, style: DrillStyle) => {
  const s = getDemoDeck(slug);
  return s ? estimateDrill(s.cards, style) : null;
};

/** What a demo deck's drill is made of, for showing its pattern without rendering it. */
export function demoAnatomy(slug: string, style: DrillStyle, lang = "es-MX") {
  const s = getDemoDeck(slug);
  if (!s) return null;
  const cards = assignVoices(s.cards, { primaryShare: 0, speakers: [placeholder("elevenlabs", "speaker", lang)], teachers: [placeholder("azure", "teacher", "en-US")] }, lang);
  return describeDrill(buildSchedule(style, cards), cards);
}
