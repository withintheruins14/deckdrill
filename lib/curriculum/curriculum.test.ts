// Checks every language roadmap: unique ids, known prerequisites, no cycles, prerequisites never
// above the concept's level, and a usable spread across A1–C1.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LEVELS, ROADMAP_LOADERS, lineage, roadmapKey } from "./index";

for (const [key, load] of Object.entries(ROADMAP_LOADERS)) {
  test(`roadmap ${key}`, async () => {
    const r = await load();
    assert.equal(r.lang, key, "lang matches its key");
    assert.ok(r.name && r.travel.length > 20, "has a name and a travel topic");
    const shared = r.concepts.filter((c) => !c.only);
    assert.ok(shared.length >= 28 && r.concepts.length <= 48, `28–48 concepts (has ${shared.length} shared, ${r.concepts.length} total)`);

    const byId = new Map(r.concepts.map((c) => [c.id, c]));
    assert.equal(byId.size, r.concepts.length, "ids are unique");
    for (const c of r.concepts) {
      assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `id ${c.id}`);
      assert.ok(LEVELS.includes(c.level), `${c.id} level`);
      assert.ok(c.name.length >= 2 && c.name.length <= 34, `${c.id} name length (${c.name.length})`);
      assert.ok(c.focus.length >= 30 && c.focus.length <= 400, `${c.id} focus length (${c.focus.length})`);
      for (const a of c.after) {
        const pre = byId.get(a);
        assert.ok(pre, `${c.id} builds on unknown ${a}`);
        assert.ok(LEVELS.indexOf(pre.level) <= LEVELS.indexOf(c.level), `${c.id} (${c.level}) builds on higher-level ${a} (${pre.level})`);
        assert.ok(!pre.only || (c.only && c.only.every((t) => pre.only!.includes(t))), `${c.id} builds on regional ${a}`);
      }
      assert.ok(!lineage(r, c.id).some((x) => x.id === c.id), `${c.id} is in a cycle`);
    }
    for (const lv of LEVELS) assert.ok(shared.filter((c) => c.level === lv).length >= 4, `at least 4 shared concepts at ${lv}`);
    assert.ok(shared.filter((c) => c.level !== "A1").every((c) => c.after.length > 0), "only A1 concepts may start a line");
  });
}

test("language tags find their roadmap", () => {
  assert.equal(roadmapKey("es-MX"), "es");
  assert.equal(roadmapKey("xx-YY"), null);
});
