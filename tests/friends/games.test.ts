import { test } from "node:test";
import assert from "node:assert/strict";
import { dunkHit, meterAt, shuffleDucks, strongmanHeight, throwAim, tossRing } from "../../src/components/friends/games/logic.ts";

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test("meter sweeps 0→1→0 over 1.2s", () => {
  assert.ok(close(meterAt(0), 0));
  assert.ok(close(meterAt(0.6), 1));
  assert.ok(close(meterAt(1.2), 0));
});

test("bell dings at 0.9 and above only", () => {
  assert.equal(strongmanHeight(0.89).ding, false);
  assert.equal(strongmanHeight(0.9).ding, true);
  assert.equal(strongmanHeight(0.5).height, 0.5);
});

test("ring toss lands on rng below a third", () => {
  assert.equal(tossRing(() => 0.2), true);
  assert.equal(tossRing(() => 0.5), false);
});

test("dunk hit is inside the circle", () => {
  assert.equal(dunkHit(0.5, 0.5, 1), true);
  assert.equal(dunkHit(0.8, 0.8, 1), false);
});

test("throw scatter stays within 0.9 radius per axis", () => {
  for (const r of [0, 0.25, 0.5, 0.999]) {
    const { dx, dy } = throwAim(() => r);
    assert.ok(Math.abs(dx) <= 0.9 && Math.abs(dy) <= 0.9, `${dx},${dy}`);
  }
});

test("shuffle keeps every fact and leaves the input alone", () => {
  const facts = ["a", "b", "c", "d", "e", "f"];
  const copy = [...facts];
  let n = 0;
  const out = shuffleDucks(facts, () => ((n = (n * 7 + 3) % 10) / 10));
  assert.deepEqual([...out].sort(), copy);
  assert.deepEqual(facts, copy);
});
