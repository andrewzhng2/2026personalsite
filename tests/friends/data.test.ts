import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { DUCK_FACTS, PEOPLE, PEOPLE_BY_ID, RIDES, WALL, ZONES, colorOf } from "../../src/data/friends.ts";

test("12 rides, 4 per zone, unique ids and kinds", () => {
  assert.equal(RIDES.length, 12);
  for (const z of ZONES) assert.equal(RIDES.filter((r) => r.zone === z.id).length, 4, z.id);
  assert.equal(new Set(RIDES.map((r) => r.id)).size, 12);
  assert.equal(new Set(RIDES.map((r) => r.kind)).size, 12);
});

test("ride order follows zones", () => {
  const order = ["thrill", "thrill", "thrill", "thrill", "midway", "midway", "midway", "midway", "big4", "big4", "big4", "big4"];
  assert.deepEqual(
    RIDES.map((r) => r.zone),
    order,
  );
  assert.deepEqual(
    ZONES.map((z) => z.id),
    ["thrill", "midway", "big4"],
  );
});

test("every who[] and duck fact names a known person", () => {
  for (const r of RIDES) for (const id of r.who) assert.ok(PEOPLE_BY_ID[id], `${r.id} → ${id}`);
  for (const d of DUCK_FACTS) assert.ok(PEOPLE_BY_ID[d.person], d.person);
  assert.equal(DUCK_FACTS.length, 6);
});

test("midway rides carry their game, others none", () => {
  for (const r of RIDES) {
    if (r.zone === "midway") assert.equal(r.game, r.kind, r.id);
    else assert.equal(r.game, undefined, r.id);
  }
});

test("every ride has 4 photos and the wall has 18", () => {
  for (const r of RIDES) assert.equal(r.photos.length, 4, r.id);
  assert.equal(WALL.length, 18);
});

test("every photo file exists", () => {
  const files = [...RIDES.flatMap((r) => r.photos), ...WALL.map((w) => w.file)];
  for (const f of files) assert.ok(existsSync(`public/media/friends/${f}`), f);
});

test("names match the spec table", () => {
  assert.equal(RIDES.find((r) => r.kind === "coaster")?.name, "The Dave-a-Coaster");
  assert.equal(RIDES.find((r) => r.kind === "tilt")?.name, "Tilt-A-Whirlando");
});

test("colorOf wraps, so any number of friends can draw the stick figures", () => {
  assert.equal(colorOf(0), PEOPLE[0].color);
  assert.equal(colorOf(PEOPLE.length + 1), PEOPLE[1].color);
  for (let n = 0; n < 40; n++) assert.match(colorOf(n), /^#[0-9a-f]{6}$/i);
});
