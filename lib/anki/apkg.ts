// .apkg export and import, entirely in the browser (sql.js + fflate).
// Export writes the legacy schema-11 collection that every Anki version imports (the same
// layout Anki itself produces with "support older versions"). Import also reads the newer
// zstd-compressed collection.anki21b.
import { unzipSync, zipSync } from "fflate";
import { decompress as zstd } from "fzstd";
import type { SqlJsStatic } from "sql.js";
import { cleanField } from "../drill/text";
import type { Card } from "../drill/voices";

export type ExportNote = {
  deck: string; // "Parent::Child"
  front: string;
  gloss: string;
  note?: string;
  example?: string;
  tags?: string[];
  audio?: { name: string; bytes: Uint8Array };
};

export type ExportOptions = {
  /** When notes have no audio file, let Anki read the front with the device's own voices. */
  systemTtsLang?: string; // e.g. "es-MX" → {{tts es_MX:Front}}
};

const enc = new TextEncoder();
async function sha1Hex(s: string) {
  const d = await crypto.subtle.digest("SHA-1", enc.encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Allow only <b> and <i> from generated notes; escape everything else. */
export const safeInline = (s = "") => esc(s).replace(/&lt;(\/?)(b|i)&gt;/g, "<$1$2>");

export function backHtml(n: Pick<ExportNote, "gloss" | "note" | "example">) {
  return [
    safeInline(n.gloss),
    n.note ? `<br><span style="color:#666;font-size:0.85em">${safeInline(n.note)}</span>` : "",
    n.example ? `<br><br><span style="color:#888">${safeInline(n.example)}</span>` : "",
  ].join("");
}

const CSS = `.card { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; font-size: 22px; text-align: center; color: #1d1b16; background: #fbf8f1; line-height: 1.45; padding: 12px; }
.nightMode.card, .night_mode .card { color: #ece6d8; background: #1e1c18; }
hr#answer { border: 0; border-top: 1px solid #d9d1bf; margin: 18px 0; }`;

export async function buildApkg(SQL: SqlJsStatic, notes: ExportNote[], opts: ExportOptions = {}): Promise<Uint8Array> {
  const db = new SQL.Database();
  db.run(`
CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);
CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);
CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);
CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);
CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
CREATE INDEX ix_notes_usn on notes (usn); CREATE INDEX ix_cards_usn on cards (usn); CREATE INDEX ix_revlog_usn on revlog (usn);
CREATE INDEX ix_cards_nid on cards (nid); CREATE INDEX ix_cards_sched on cards (did, queue, due); CREATE INDEX ix_revlog_cid on revlog (cid); CREATE INDEX ix_notes_csum on notes (csum);`);

  const nowMs = Date.now();
  const now = Math.floor(nowMs / 1000);
  const tts = opts.systemTtsLang ? `<br>{{tts ${opts.systemTtsLang.replace("-", "_")}:Front}}` : "";
  const mid = 1730000000000 + (opts.systemTtsLang ? 1 : 0);
  const model = {
    id: mid, name: opts.systemTtsLang ? "deckdrill (system voice)" : "deckdrill", type: 0, mod: now, usn: -1, sortf: 0, did: 1,
    tmpls: [{ name: "Card 1", ord: 0, qfmt: `{{Front}}${tts}`, afmt: "{{FrontSide}}\n\n<hr id=answer>\n\n{{Back}}", bqfmt: "", bafmt: "", did: null, bfont: "", bsize: 0 }],
    flds: ["Front", "Back"].map((name, ord) => ({ name, ord, sticky: false, rtl: false, font: "Arial", size: 20, media: [] })),
    css: CSS, latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
    latexPost: "\\end{document}", latexsvg: false, req: [[0, "any", [0]]], tags: [], vers: [],
  };

  // Every deck plus its parents ("A::B" also needs "A").
  const deckNames = new Set<string>();
  for (const n of notes) {
    const parts = n.deck.split("::");
    for (let i = 1; i <= parts.length; i++) deckNames.add(parts.slice(0, i).join("::"));
  }
  const deckIds = new Map<string, number>();
  const decks: Record<string, unknown> = {
    "1": { id: 1, name: "Default", mod: now, usn: -1, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, browserCollapsed: false, desc: "", dyn: 0, conf: 1, extendNew: 0, extendRev: 0 },
  };
  [...deckNames].sort().forEach((name, i) => {
    const id = nowMs + 1000 + i;
    deckIds.set(name, id);
    decks[id] = { ...(decks["1"] as object), id, name, desc: "Made with deckdrill" };
  });
  const dconf = {
    "1": { id: 1, name: "Default", mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, dyn: false,
      new: { delays: [1, 10], ints: [1, 4, 0], initialFactor: 2500, order: 1, perDay: 20, bury: false },
      rev: { perDay: 200, ease4: 1.3, ivlFct: 1, maxIvl: 36500, bury: false, hardFactor: 1.2 },
      lapse: { delays: [10], mult: 0, minInt: 1, leechFails: 8, leechAction: 1 } },
  };
  const conf = { activeDecks: [1], curDeck: 1, newSpread: 0, collapseTime: 1200, timeLim: 0, estTimes: true, dueCounts: true, curModel: mid, nextPos: notes.length + 1, sortType: "noteFld", sortBackwards: false, addToCur: true, schedVer: 2 };
  db.run("INSERT INTO col VALUES (1,?,?,?,11,0,0,0,?,?,?,?,'{}')", [
    now, nowMs, nowMs, JSON.stringify(conf), JSON.stringify({ [mid]: model }), JSON.stringify(decks), JSON.stringify(dconf),
  ]);

  const media: Record<string, string> = {};
  const files: Record<string, Uint8Array> = {};
  const insNote = db.prepare("INSERT INTO notes VALUES (?,?,?,?,-1,?,?,?,?,0,'')");
  const insCard = db.prepare("INSERT INTO cards VALUES (?,?,?,0,?,-1,0,0,?,0,0,0,0,0,0,0,0,'')");
  for (const [i, n] of notes.entries()) {
    const id = nowMs + 100000 + i;
    let front = safeInline(n.front);
    if (n.audio) {
      const slot = String(Object.keys(media).length);
      media[slot] = n.audio.name;
      files[slot] = n.audio.bytes;
      front += ` [sound:${n.audio.name}]`;
    }
    const sfld = cleanField(n.front);
    const guid = (await sha1Hex(`${n.deck}\u001f${sfld}`)).slice(0, 16);
    const csum = parseInt((await sha1Hex(sfld)).slice(0, 8), 16);
    const tags = (n.tags ?? []).map((t) => t.replace(/\s+/g, "_")).filter(Boolean);
    insNote.run([id, guid, mid, now, tags.length ? ` ${tags.join(" ")} ` : "", `${front}\u001f${backHtml(n)}`, sfld, csum]);
    insCard.run([id, id, deckIds.get(n.deck)!, now, i + 1]);
  }
  insNote.free();
  insCard.free();

  const collection = db.export();
  db.close();
  return zipSync({ "collection.anki2": collection, media: enc.encode(JSON.stringify(media)), ...files }, { level: 0 });
}

/** Read the cards (text only) out of any .apkg / .colpkg. */
export function readApkg(SQL: SqlJsStatic, bytes: Uint8Array): { name: string; cards: Card[] }[] {
  const z = unzipSync(bytes, { filter: (f) => f.name.startsWith("collection.") });
  const raw = z["collection.anki21b"] ? zstd(z["collection.anki21b"]) : z["collection.anki21"] ?? z["collection.anki2"];
  if (!raw) throw new Error("That file doesn't contain an Anki collection");
  const db = new SQL.Database(raw);
  try {
    const deckName = new Map<number, string>();
    const hasDeckTable = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='decks'").length > 0;
    if (hasDeckTable) {
      for (const [id, name] of db.exec("SELECT id, name FROM decks")[0]?.values ?? []) deckName.set(Number(id), String(name).replace(/\u001f/g, "::"));
    } else {
      const decks = JSON.parse(String(db.exec("SELECT decks FROM col")[0].values[0][0])) as Record<string, { name: string }>;
      for (const [id, d] of Object.entries(decks)) deckName.set(Number(id), d.name);
    }
    const rows = db.exec("SELECT n.id, n.flds, n.tags, MIN(c.did) FROM notes n JOIN cards c ON c.nid = n.id GROUP BY n.id ORDER BY n.id")[0]?.values ?? [];
    const out = new Map<string, Card[]>();
    for (const [id, flds, tags, did] of rows) {
      const [frontRaw = "", backRaw = ""] = String(flds).split("\u001f");
      const front = cleanField(frontRaw);
      if (!front) continue;
      const note = /<span style="color:#666[^"]*">([\s\S]*?)<\/span>/.exec(backRaw)?.[1];
      const example = /<span style="color:#888">([\s\S]*?)<\/span>/.exec(backRaw)?.[1];
      const gloss = cleanField(backRaw.split(/<br\s*\/?>/i)[0] || backRaw).slice(0, 220);
      const name = deckName.get(Number(did)) ?? "Imported";
      const list = out.get(name) ?? [];
      list.push({
        id: String(id), front, gloss: gloss || cleanField(backRaw).slice(0, 220),
        note: note ? cleanField(note) : undefined, example: example ? cleanField(example) : undefined,
        tags: String(tags).trim().split(/\s+/).filter(Boolean),
      });
      out.set(name, list);
    }
    return [...out.entries()].map(([name, cards]) => ({ name, cards }));
  } finally {
    db.close();
  }
}
