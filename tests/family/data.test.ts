import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { BBQ_YEARS, CHESS_TOURNAMENTS, MENUS, NOTES, PAINTINGS, ROOMS, TV_CHANNELS, points } from "../../src/data/family.ts";

test("nine rooms, each with its own id and seal", () => {
  assert.equal(ROOMS.length, 9);
  assert.equal(new Set(ROOMS.map((r) => r.id)).size, 9);
  assert.equal(new Set(ROOMS.map((r) => r.seal)).size, 9);
  for (const r of ROOMS) assert.ok(r.name && r.zh && r.kicker, r.id);
});

test("indoor rooms don't overlap", () => {
  const indoor = ROOMS.filter((r) => r.id !== "yard");
  for (const a of indoor)
    for (const b of indoor) {
      if (a === b) continue;
      const overlap = a.rect.x < b.rect.x + b.rect.w && b.rect.x < a.rect.x + a.rect.w && a.rect.y < b.rect.y + b.rect.h && b.rect.y < a.rect.y + a.rect.h;
      assert.ok(!overlap, `${a.id} overlaps ${b.id}`);
    }
});

test("every note belongs to a room and has a title", () => {
  const ids = new Set(ROOMS.map((r) => r.id));
  for (const [key, n] of Object.entries(NOTES)) {
    assert.ok(ids.has(key.split(".")[0] as never), key);
    assert.ok(n.title.trim(), key);
    assert.ok(n.text.trim() || n.todo, `${key}: no words at all`);
  }
});

test("every room has at least two story dots, and every dot has a note", () => {
  const dir = "src/components/family/rooms";
  const src = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
  const used = [...src.matchAll(/<Spot id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of used) assert.ok(NOTES[id], `Spot ${id} has no note`);
  for (const r of ROOMS) assert.ok(used.filter((id) => id.startsWith(`${r.id}.`)).length >= 2, `${r.id} has fewer than two dots`);
});

test("the toys have something to show", () => {
  assert.ok(TV_CHANNELS.length >= 2);
  assert.ok(MENUS.length >= 1 && MENUS.every((m) => m.courses.length > 0));
  assert.ok(BBQ_YEARS.length >= 1);
  assert.deepEqual(
    PAINTINGS.map((p) => p.id),
    ["mountains", "lotus", "plum"],
  );
  assert.ok(CHESS_TOURNAMENTS.length >= 1);
});

test("chess points: a win is one, a draw a half", () => {
  assert.equal(points({ name: "x", w: 3, l: 1, d: 1 }), 3.5);
});
