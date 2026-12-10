import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BREATH, PRACTICES, TEMPLE, practicePhoto } from "../../src/data/health.ts";

test("PRACTICES ids are in rest → move → play order", () => {
  assert.deepEqual(
    PRACTICES.map((p) => p.id),
    ["sleep", "diet", "sauna", "yoga", "cardio", "sports"],
  );
  assert.deepEqual(
    PRACTICES.map((p) => p.tier),
    ["Rest", "Rest", "Rest", "Move", "Move", "Play"],
  );
});

test("TEMPLE keeps the v1 stack", () => {
  assert.deepEqual(TEMPLE, [["sports"], ["yoga", "cardio"], ["sleep", "diet", "sauna"]]);
  assert.deepEqual(new Set(TEMPLE.flat()), new Set(PRACTICES.map((p) => p.id)));
});

test("every practice has content to show", () => {
  for (const p of PRACTICES) {
    for (const field of [p.name, p.routine, p.stat.value, p.stat.label, p.practice]) {
      assert.ok(field.trim().length > 0, `${p.id}: empty field`);
    }
    assert.ok(p.worked.length >= 1 && p.worked.length <= 6, `${p.id}: worked`);
    assert.ok(p.didnt.length >= 1 && p.didnt.length <= 6, `${p.id}: didnt`);
  }
});

test("BREATH is 4", () => {
  assert.equal(BREATH, 4);
});

test("every practice photo exists", () => {
  for (const p of PRACTICES) {
    const path = `public/media/health/${practicePhoto(p.id)}`;
    assert.ok(existsSync(path), `missing ${path}`);
  }
});
