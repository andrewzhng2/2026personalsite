import { test } from "node:test";
import assert from "node:assert/strict";
import {
  KOI_FLEE_RADIUS,
  PETAL_CAP,
  RAKE_FADE_MS,
  RIPPLE_MS,
  ROCKS,
  admit,
  capped,
  flee,
  grooveAlpha,
  ripple,
  timeOfDay,
  wrap,
} from "../../src/components/health/garden.ts";

const at = (h: number, m = 0) => new Date(2026, 11, 8, h, m);

test("timeOfDay: day from 06:00 until 18:00, dusk otherwise", () => {
  assert.equal(timeOfDay(at(5, 59)), "dusk");
  assert.equal(timeOfDay(at(6, 0)), "day");
  assert.equal(timeOfDay(at(17, 59)), "day");
  assert.equal(timeOfDay(at(18, 0)), "dusk");
  assert.equal(timeOfDay(at(23, 30)), "dusk");
});

test("timeOfDay: ?time= override wins, junk is ignored", () => {
  assert.equal(timeOfDay(at(12), "dusk"), "dusk");
  assert.equal(timeOfDay(at(22), "day"), "day");
  assert.equal(timeOfDay(at(12), "noon"), "day");
  assert.equal(timeOfDay(at(12), null), "day");
});

test("wrap steps around both ends", () => {
  assert.equal(wrap(-1, 6), 5);
  assert.equal(wrap(6, 6), 0);
  assert.equal(wrap(2, 6), 2);
});

test("capped keeps the newest items, without mutating", () => {
  const old = Array.from({ length: 58 }, (_, i) => i);
  const add = [100, 101, 102, 103, 104];
  const out = capped(old, add, 60);
  assert.equal(PETAL_CAP, 60);
  assert.equal(out.length, 60);
  assert.equal(out[out.length - 1], 104);
  assert.equal(out[0], 3);
  assert.equal(old.length, 58);
  assert.equal(add.length, 5);
});

test("grooveAlpha fades from 1 to 0 over RAKE_FADE_MS", () => {
  assert.equal(RAKE_FADE_MS, 10000);
  assert.equal(grooveAlpha(0), 1);
  const a = grooveAlpha(2500);
  const b = grooveAlpha(5000);
  const c = grooveAlpha(7500);
  assert.ok(1 > a && a > b && b > c && c > 0);
  assert.equal(grooveAlpha(10000), 0);
  assert.equal(grooveAlpha(15000), 0);
});

test("ripple grows, fades and ends after RIPPLE_MS", () => {
  assert.equal(RIPPLE_MS, 2000);
  const start = ripple(0, 50)!;
  assert.equal(start.r, 0);
  assert.ok(start.alpha > 0);
  const mid = ripple(1000, 50)!;
  assert.ok(mid.r > 0 && mid.r < 50);
  assert.ok(mid.alpha < start.alpha);
  assert.equal(ripple(2000, 50), null);
  assert.equal(ripple(2500, 50), null);
});

test("flee points away from a near pointer, ignores a far one", () => {
  const away = flee({ x: 100, y: 100 }, { x: 50, y: 100 })!;
  assert.ok(Math.abs(away.x - 1) < 1e-9 && Math.abs(away.y) < 1e-9);
  assert.equal(flee({ x: 100, y: 100 }, { x: 300, y: 100 }), null);
  assert.equal(KOI_FLEE_RADIUS, 90);
  const same = flee({ x: 10, y: 10 }, { x: 10, y: 10 })!;
  assert.ok(Number.isFinite(same.x) && Number.isFinite(same.y));
  assert.ok(Math.abs(Math.hypot(same.x, same.y) - 1) < 1e-9);
});

test("ROCKS sit inside the gravel band", () => {
  assert.ok(ROCKS.length >= 2 && ROCKS.length <= 3);
  for (const r of ROCKS) {
    assert.ok(r.x > 0 && r.x < 1 && r.y > 0 && r.y < 1);
  }
});

test("admit adds only what fits under the cap, so nothing already falling is dropped", () => {
  const old = Array.from({ length: 50 }, (_, i) => i);
  const add = Array.from({ length: 25 }, (_, i) => 100 + i);
  const out = admit(old, add, 60);
  assert.equal(out.length, 60);
  assert.deepEqual(out.slice(0, 50), old);
  assert.deepEqual(out.slice(50), add.slice(0, 10));
  assert.equal(old.length, 50);
  assert.equal(add.length, 25);
});

test("admit at the cap adds nothing", () => {
  const full = Array.from({ length: 60 }, (_, i) => i);
  assert.deepEqual(admit(full, [1, 2, 3], 60), full);
});
