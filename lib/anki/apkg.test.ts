import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import initSqlJs from "sql.js";
import demo from "../demo/farm.json" with { type: "json" };
import { buildApkg, readApkg } from "./apkg";

const OUT = process.env.APKG_OUT ?? "/tmp/deckdrill-test.apkg";

test("reads a real Anki export", { skip: !process.env.REAL_APKG && "set REAL_APKG=path/to/deck.apkg" }, async () => {
  const SQL = await initSqlJs();
  const decks = readApkg(SQL, readFileSync(process.env.REAL_APKG!));
  assert.ok(decks.length > 0, "no decks found");
  for (const d of decks) {
    assert.ok(d.cards.length > 0, `${d.name} has no cards`);
    for (const c of d.cards) assert.ok(c.front && !/\[sound:|<[a-z]/i.test(c.front), `${d.name}: markup left in "${c.front}"`);
  }
});

test("writes an apkg that round-trips", async () => {
  const SQL = await initSqlJs();
  const fakeMp3 = new Uint8Array([0xff, 0xfb, 0x90, 0x00]);
  const notes = demo.subdecks.slice(1).flatMap((s) => (s.cards as any[]).slice(0, 5).map((c, i) => ({
    deck: `deckdrill demo::${s.name}`, front: c.front, gloss: c.gloss, note: c.note, example: c.example, tags: c.tags,
    audio: i % 2 ? undefined : { name: `dd_${c.id}.mp3`, bytes: fakeMp3 },
  })));
  const bytes = await buildApkg(SQL, notes);
  writeFileSync(OUT, bytes);
  const back = readApkg(SQL, bytes);
  assert.equal(back.reduce((n, d) => n + d.cards.length, 0), 15);
  assert.equal(back.find((d) => d.name === "deckdrill demo::Quedar")!.cards[1].gloss, "there are three turnips left");
  const sys = await buildApkg(SQL, notes.map((n) => ({ ...n, audio: undefined })), { systemTtsLang: "es-MX" });
  writeFileSync(OUT.replace(".apkg", "-tts.apkg"), sys);
});
