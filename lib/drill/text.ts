// Text helpers shared by the browser studio, the site agent, the MCP server and /llms.txt.
// Ported from the Python pipeline that built the original demo drills.

const entities: Record<string, string> = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };

/** Strip Anki markup ([sound:], HTML, ellipses) down to speakable text. */
export function cleanField(s: string): string {
  return s
    .replace(/\[sound:[^\]]*\]/g, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, (e) => entities[e] ?? " ")
    .replace(/\.\.\.|…/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Languages written without spaces between words, and their sentence-ending marks.
const UNSPACED = new Set(["ja", "zh", "yue", "wuu", "th", "lo", "km", "my"]);
const CJK = new Set(["ja", "zh", "yue", "wuu"]);
const QMARK: Record<string, string> = { ar: "؟", fa: "؟", ur: "؟", ps: "؟" };
const base = (lang: string) => lang.split(/[-_]/)[0].toLowerCase();

/**
 * Turn a card front into a sentence a TTS voice will read naturally: capitalized, with a final
 * period, or a question mark when the card (or its example sentence) shows it is a question.
 * Only Spanish gets the opening ¿.
 */
export function speakable(front: string, example = "", lang = "es"): string {
  const b = base(lang);
  const cleaned = cleanField(front);
  const core = cleaned.replace(/^[¿?¡!.\s]+|[¿?¡!.。？！؟\s]+$/g, "");
  if (!core) return "";
  let question = cleaned.startsWith("¿") || /[?？؟]$/.test(cleaned);
  if (!question && example) {
    const m = new RegExp(`(¿)?\\s*${escapeRe(core)}\\s*([?？؟])?`, "i").exec(cleanField(example));
    if (m && (m[1] || m[2])) question = true;
  }
  const s = core[0].toLocaleUpperCase(lang) + core.slice(1);
  if (b === "es") return question ? `¿${s}?` : `${s}.`;
  if (CJK.has(b)) return `${s}${question ? "？" : "。"}`;
  if (UNSPACED.has(b)) return question ? `${s}?` : s; // Thai, Lao, Khmer, Burmese: no full stop
  return `${s}${question ? QMARK[b] ?? "?" : "."}`;
}

/** Words of a sentence: split on spaces, or with the browser's word segmenter for unspaced scripts. */
function words_(sentence: string, lang: string): { list: string[]; joiner: string } {
  const bare = sentence.replace(/^[¿¡]/, "").replace(/[.?!。？！؟]+$/, "");
  if (!UNSPACED.has(base(lang)) || typeof Intl.Segmenter !== "function") return { list: bare.split(/\s+/).filter(Boolean), joiner: " " };
  const list: string[] = [];
  for (const seg of new Intl.Segmenter(lang, { granularity: "word" }).segment(bare)) {
    // Punctuation and spaces stay attached to the word before them.
    if (seg.isWordLike || !list.length) list.push(seg.segment);
    else list[list.length - 1] += seg.segment;
  }
  return { list: list.map((w) => w.trim()).filter(Boolean), joiner: "" };
}

// Words that shouldn't end a chunk: articles, clitics, prepositions, conjunctions,
// and auxiliaries/light verbs that belong with what follows them.
const BIND: Record<string, Set<string>> = {
  es: new Set(
    `el la los las un una unos unas lo le les me te se nos os mi mis tu tus su sus
de del a al en con por para sin sobre entre hasta desde hacia que y o ni si no como cuando
donde ya muy más tan
hubiera hubieras hubiéramos hubieran hubiese habría habrías habríamos habrían haber
haberle haberlo haberla haberme haberte haberse había habías habían ha has he han hemos
debió debía debe debería debo pudo podía puede podría iba va voy van dio da dar estaba está`.split(/\s+/),
  ),
  pt: new Set(`o a os as um uma de do da dos das em no na nos nas com por para sem que e ou se não me te se lhe`.split(/\s+/)),
  fr: new Set(`le la les l' un une des de du d' à au aux en dans avec pour sans que qu' et ou si ne me te se lui`.split(/\s+/)),
  it: new Set(`il lo la i gli le un uno una di del della a al in con per su da che e o se non mi ti si`.split(/\s+/)),
  de: new Set(`der die das den dem des ein eine einen einem einer zu zum zur mit von für ohne und oder wenn nicht`.split(/\s+/)),
  pl: new Set(`w we z ze na do od o po za przy dla bez i a ale że czy nie się`.split(/\s+/)),
};

// Particles that attach to the word before them, so a chunk shouldn't start with one.
const NO_START: Record<string, Set<string>> = {
  ja: new Set(`は が を に で と も の へ や か から まで より ね よ`.split(/\s+/)),
  zh: new Set(`的 了 着 过 和 跟 吗 呢 吧 地 得 也 都`.split(/\s+/)),
};

// Same rounding as the original Python pipeline (round half to even), so chunks match it exactly.
const roundHalfEven = (x: number) => {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
};

/**
 * Backchaining chunks: up to three suffixes of the sentence, shortest first, that end on the
 * sentence's real ending (so every chunk keeps the final intonation). Chunk starts avoid
 * splitting an article, clitic or auxiliary from its word, and prefer comma boundaries.
 */
export function chunkSentence(sentence: string, lang = "es"): string[] {
  const { list: words, joiner } = words_(sentence, lang);
  const n = words.length;
  if (n < 3) return [];
  const bind = BIND[base(lang)] ?? new Set<string>();
  const noStart = NO_START[base(lang)] ?? new Set<string>();
  const norm = (w: string) => w.toLowerCase().replace(/[,.;:¿?¡!、，]/g, "");
  const ok: number[] = [];
  for (let i = 1; i < n; i++) if (!bind.has(norm(words[i - 1])) && !noStart.has(norm(words[i]))) ok.push(i);
  if (!ok.length) return [];
  const commas = new Set(ok.filter((i) => /[,、，]$/.test(words[i - 1])));
  const picks: number[] = [];
  for (const frac of [0.25, 0.5, 0.75]) {
    const target = n - Math.max(1, roundHalfEven(n * frac));
    const pool = ok.filter((i) => !picks.includes(i));
    const from = pool.length ? pool : ok;
    let best = from[0];
    let bestScore = Infinity;
    for (const i of from) {
      const score = Math.abs(i - target) - (commas.has(i) ? 1.5 : 0);
      if (score < bestScore) { best = i; bestScore = score; }
    }
    picks.push(best);
  }
  const starts = [...new Set(picks)].sort((a, b) => b - a);
  const out: string[] = [];
  let lastLen = 0;
  for (const i of starts) {
    const len = n - i;
    const chunk = words.slice(i).join(joiner).replace(/[,.;、，]+$/, "");
    if (len > lastLen && len < n && chunk.length >= (joiner ? 4 : 2)) { out.push(chunk); lastLen = len; }
  }
  return out;
}
