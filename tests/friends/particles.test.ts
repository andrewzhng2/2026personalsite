import { test } from "node:test";
import assert from "node:assert/strict";
import { createPool } from "../../src/components/friends/particles.ts";

const spark = (extra = {}) => ({ x: 0, y: 0, vx: 1, vy: -1, life: 0, maxLife: 1, color: "#fff", ...extra });

test("pool never exceeds cap", () => {
  const pool = createPool(100);
  let refused = 0;
  for (let i = 0; i < 150; i++) if (!pool.spawn(spark())) refused++;
  assert.equal(pool.alive(), 100);
  assert.equal(refused, 50);
});

test("dead sparks free their slots", () => {
  const pool = createPool(10);
  for (let i = 0; i < 10; i++) pool.spawn(spark());
  for (let i = 0; i < 70; i++) pool.step(1 / 60, 0);
  assert.equal(pool.alive(), 0);
  assert.ok(pool.spawn(spark()));
});

test("targeted sparks converge", () => {
  const pool = createPool(1);
  pool.spawn(spark({ x: 0, y: 0, vx: 40, vy: -40, maxLife: 5, tx: 200, ty: 100 }));
  for (let i = 0; i < 120; i++) pool.step(1 / 60, 300);
  let p: { x: number; y: number } | null = null;
  pool.each((s) => (p = s));
  assert.ok(p);
  assert.ok(Math.hypot(p!.x - 200, p!.y - 100) < 2, `at ${p!.x},${p!.y}`);
});
