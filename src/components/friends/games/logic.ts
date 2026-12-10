/**
 * The rules of the midway games. Plain randomness, no physics engine.
 * `rng` defaults to Math.random so tests can pin outcomes. No imports, so
 * `npm test` loads it directly.
 */
type Rng = () => number;

/** Strongman meter period, in seconds. */
export const METER_PERIOD = 1.2;

/** Power 0–1 from a needle sweeping up and down: 0 at t=0, 1 at half a period. */
export const meterAt = (t: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / METER_PERIOD);

/** How high the puck flies (0–1 of the tower), and whether the bell rings. */
export const strongmanHeight = (power: number) => ({ height: power, ding: power >= 0.9 });

/** About one toss in three lands on a neck. */
export const tossRing = (rng: Rng = Math.random) => rng() < 1 / 3;

/** Does a throw landing (dx, dy) from the target's centre hit it? */
export const dunkHit = (dx: number, dy: number, radius: number) => Math.hypot(dx, dy) <= radius;

/** A throw's scatter around where you aimed, in target radii: within ±0.9 per axis. */
export const throwAim = (rng: Rng = Math.random) => ({ dx: (rng() * 2 - 1) * 0.9, dy: (rng() * 2 - 1) * 0.9 });

/** A shuffled copy (Fisher–Yates). */
export function shuffleDucks<T>(facts: T[], rng: Rng = Math.random): T[] {
  const out = [...facts];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
