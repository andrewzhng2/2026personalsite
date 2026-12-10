/**
 * The basement door hoop: a foam ball, flicked. World units, seconds.
 * No imports, so `npm test` loads it directly.
 */

export const ROOM = { left: 436, right: 1164, top: 708, floor: 872 };
export const BALL_R = 5;
export const REST = { x: 1046, y: ROOM.floor - BALL_R };
/** The rim, seen side on: the ball scores falling through it. */
export const RIM = { x1: 1121, x2: 1141, y: 766 };
/** The backboard's face: the ball bounces off it. */
export const BOARD = { x: 1145, top: 740, bottom: 772 };
export const GRAVITY = 700;
export const MAX_SPEED = 680;

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Velocity for a flick: drag the ball the way you want it to go, and let go. */
export function flick(dragX: number, dragY: number, k = 7): { vx: number; vy: number } {
  let vx = dragX * k;
  let vy = dragY * k;
  const sp = Math.hypot(vx, vy);
  if (sp > MAX_SPEED) {
    vx *= MAX_SPEED / sp;
    vy *= MAX_SPEED / sp;
  }
  return { vx, vy };
}

/** The flick that drops the ball through the rim from (x, y) in `t` seconds. */
export function aim(x: number, y: number, t = 0.75): { vx: number; vy: number } {
  const tx = (RIM.x1 + RIM.x2) / 2;
  const ty = RIM.y + 1;
  return { vx: (tx - x) / t, vy: (ty - y - 0.5 * GRAVITY * t * t) / t };
}

/**
 * Move the ball on by dt. Returns true if it fell through the rim this step.
 * It bounces off the walls, the ceiling, the backboard and the floor, and
 * rolls to a stop.
 */
export function step(b: Ball, dt: number): boolean {
  const py = b.y;
  b.vy += GRAVITY * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  const scored = b.vy > 0 && py < RIM.y && b.y >= RIM.y && b.x > RIM.x1 && b.x < RIM.x2;

  if (b.x + BALL_R > BOARD.x && b.x - b.vx * dt + BALL_R <= BOARD.x && b.y > BOARD.top && b.y < BOARD.bottom) {
    b.x = BOARD.x - BALL_R;
    b.vx = -Math.abs(b.vx) * 0.5;
  }
  if (b.x - BALL_R < ROOM.left) {
    b.x = ROOM.left + BALL_R;
    b.vx = Math.abs(b.vx) * 0.55;
  }
  if (b.x + BALL_R > ROOM.right) {
    b.x = ROOM.right - BALL_R;
    b.vx = -Math.abs(b.vx) * 0.55;
  }
  if (b.y - BALL_R < ROOM.top) {
    b.y = ROOM.top + BALL_R;
    b.vy = Math.abs(b.vy) * 0.4;
  }
  if (b.y + BALL_R > ROOM.floor) {
    b.y = ROOM.floor - BALL_R;
    b.vy = Math.abs(b.vy) > 40 ? -Math.abs(b.vy) * 0.5 : 0;
    b.vx *= Math.exp(-3 * dt);
  }
  return scored;
}

/** At rest on the floor. */
export const settled = (b: Ball) => b.y >= ROOM.floor - BALL_R - 0.5 && b.vy === 0 && Math.abs(b.vx) < 6;
