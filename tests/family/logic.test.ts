import { test } from "node:test";
import assert from "node:assert/strict";
import { fitRect, pad, panBy, panView } from "../../src/components/family/camera.ts";
import { aim, BALL_R, flick, MAX_SPEED, REST, RIM, settled, step } from "../../src/components/family/hoop.ts";
import { nextProblem } from "../../src/components/family/quiz.ts";
import { createVisits, parse } from "../../src/components/family/visits.ts";

const ins = { top: 100, right: 40, bottom: 80, left: 40 };
const room = { x: 400, y: 300, w: 200, h: 100 };

test("fitRect shows the whole rect inside the safe area, at the screen's shape", () => {
  const v = fitRect(room, 1440, 900, ins);
  assert.ok(Math.abs(v.w / v.h - 1440 / 900) < 1e-9);
  const s = 1440 / v.w;
  // The rect's edges land inside the insets.
  assert.ok((room.x - v.x) * s >= ins.left - 1e-6);
  assert.ok((room.x + room.w - v.x) * s <= 1440 - ins.right + 1e-6);
  assert.ok((room.y - v.y) * s >= ins.top - 1e-6);
  assert.ok((room.y + room.h - v.y) * s <= 900 - ins.bottom + 1e-6);
});

test("panView pans from one end of a wide rect to the other", () => {
  const wide = { x: 0, y: 0, w: 1400, h: 1000 };
  const a = panView(wide, 390, 844, ins, 0, 0);
  const b = panView(wide, 390, 844, ins, 0, 1);
  assert.ok(a.span > 0);
  assert.ok(Math.abs(b.view.x - a.view.x - a.span) < 1e-6);
  // Height fills the safe area.
  assert.ok(Math.abs(a.scale - (844 - ins.top - ins.bottom) / 1000) < 1e-9);
  // Dragging right moves the view left.
  assert.ok(panBy(a.span, a.scale, 50) < 0);
});

test("panView centres a rect that fits across", () => {
  const tall = { x: 400, y: 0, w: 100, h: 300 };
  const r = panView(tall, 1440, 900, ins, 0, 0.3);
  assert.equal(r.span, 0);
  const s = 1440 / r.view.w;
  const mid = (tall.x + tall.w / 2 - r.view.x) * s;
  assert.ok(Math.abs(mid - (ins.left + (1440 - ins.left - ins.right) / 2)) < 1e-6);
});

test("pad grows a rect on every side", () => {
  assert.deepEqual(pad({ x: 10, y: 10, w: 100, h: 50 }, 0.1), { x: 0, y: 5, w: 120, h: 60 });
});

test("a lob from the rest spot drops through the rim", () => {
  const b = { x: REST.x, y: REST.y, ...aim(REST.x, REST.y) };
  let scored = false;
  for (let i = 0; i < 400 && !scored; i++) scored = step(b, 1 / 240);
  assert.ok(scored);
});

test("a ball rolled along the floor never scores, and comes to rest", () => {
  const b = { x: REST.x, y: REST.y, vx: -120, vy: 0 };
  let scored = false;
  for (let i = 0; i < 2400; i++) scored ||= step(b, 1 / 240);
  assert.equal(scored, false);
  assert.ok(settled(b));
  assert.ok(b.y + BALL_R <= 872 + 1e-6);
});

test("flicks go the way you drag, and are capped", () => {
  const v = flick(400, -400);
  assert.ok(Math.hypot(v.vx, v.vy) <= MAX_SPEED + 1e-6);
  assert.ok(v.vx > 0 && v.vy < 0, "drag up and right, it flies up and right");
  assert.ok(RIM.x2 > RIM.x1);
});

test("Dad's sums are two-digit, never round tens", () => {
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 500; i++) {
    const p = nextProblem(rand);
    for (const n of [p.a, p.b]) {
      assert.ok(n >= 11 && n <= 99, String(n));
      assert.notEqual(n % 10, 0);
    }
    assert.equal(p.solved, false);
  }
  assert.ok(nextProblem(() => 0.999).a <= 99);
});

test("visits: stored, deduped, finished, reset", () => {
  const mem = new Map<string, string>();
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  const v = createVisits(storage);
  let calls = 0;
  v.subscribe(() => calls++);
  v.visit("dad");
  v.visit("dad");
  v.visit("mom");
  assert.deepEqual(v.get().rooms, ["dad", "mom"]);
  assert.equal(calls, 2);
  v.finish();
  assert.equal(v.get().done, true);
  // A new visitor store reads it back.
  assert.deepEqual(createVisits(storage).get(), { rooms: ["dad", "mom"], done: true });
  v.reset();
  assert.deepEqual(v.get(), { rooms: [], done: false });
});

test("visits: junk in storage is ignored", () => {
  assert.deepEqual(parse("not json"), { rooms: [], done: false });
  assert.deepEqual(parse('{"rooms":["a",1,"a"],"done":"yes"}'), { rooms: ["a"], done: false });
  const broken = { getItem: () => { throw new Error("nope"); }, setItem: () => { throw new Error("full"); } };
  const v = createVisits(broken);
  assert.deepEqual(v.get(), { rooms: [], done: false });
  v.visit("x");
  assert.deepEqual(v.get().rooms, ["x"]);
});
