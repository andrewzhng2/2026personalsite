/** A pointer sample: position in px, time in ms. */
export interface PointerSample {
  x: number;
  y: number;
  t: number;
}

const MAX_MOVE = 10;
const MAX_MS = 500;

/** True when a press and release are close enough in space and time to be a tap, not a swipe. */
export function isTap(down: PointerSample, up: PointerSample): boolean {
  return Math.hypot(up.x - down.x, up.y - down.y) <= MAX_MOVE && up.t - down.t <= MAX_MS;
}
