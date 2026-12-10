import { test } from "node:test";
import assert from "node:assert/strict";
import { isTap } from "../../src/components/friends/tap.ts";

test("a still press-and-release is a tap", () => {
  assert.equal(isTap({ x: 100, y: 100, t: 0 }, { x: 103, y: 98, t: 180 }), true);
});

test("a swipe (scroll gesture) is not a tap", () => {
  assert.equal(isTap({ x: 100, y: 400, t: 0 }, { x: 102, y: 300, t: 150 }), false);
});

test("a long hold is not a tap", () => {
  assert.equal(isTap({ x: 100, y: 100, t: 0 }, { x: 100, y: 100, t: 900 }), false);
});
