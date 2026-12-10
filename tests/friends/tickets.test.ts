import { test } from "node:test";
import assert from "node:assert/strict";
import { createTickets } from "../../src/components/friends/tickets.ts";

test("starts at 0 of total", () => {
  const t = createTickets(12);
  assert.equal(t.count(), 0);
  assert.equal(t.total, 12);
});

test("punching counts unique ids once", () => {
  const t = createTickets(12);
  t.punch("a");
  t.punch("a");
  t.punch("b");
  assert.equal(t.count(), 2);
  assert.ok(t.has("a"));
  assert.ok(!t.has("c"));
});

test("subscribers hear each new punch only", () => {
  const t = createTickets(12);
  let calls = 0;
  const off = t.subscribe(() => calls++);
  t.punch("a");
  t.punch("a");
  t.punch("b");
  assert.equal(calls, 2);
  off();
  t.punch("c");
  assert.equal(calls, 2);
});
