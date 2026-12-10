import { test } from "node:test";
import assert from "node:assert/strict";
import { BOOTH_STEPS, FLASH_GAP_MS, FLASH_MAX_OPACITY, shouldFlash } from "../../src/components/friends/booth.ts";

test("first flash always fires", () => {
  assert.equal(shouldFlash(1000, null), true);
});

test("flashes closer than 400ms are dropped", () => {
  assert.equal(FLASH_GAP_MS, 400);
  assert.equal(shouldFlash(1300, 1000), false);
  assert.equal(shouldFlash(1400, 1000), true);
});

test("thresholds are ordered and flashes sit between countdown and curtain open", () => {
  const { curtainShut, three, two, one, flashes, curtainOpen } = BOOTH_STEPS;
  const seq = [curtainShut, three, two, one, ...flashes, curtainOpen];
  for (let i = 1; i < seq.length; i++) assert.ok(seq[i] > seq[i - 1], `step ${i} not after step ${i - 1}`);
  assert.equal(flashes.length, 4);
  assert.ok(flashes[0] > one && flashes[3] < curtainOpen);
});

test("max opacity is capped", () => {
  assert.ok(FLASH_MAX_OPACITY <= 0.8);
});
