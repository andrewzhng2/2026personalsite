/**
 * The zen garden's rules, kept free of imports so they can be tested on
 * their own: when it is dusk, how rake marks and ripples fade, which way a
 * koi swims from your hand, and how many petals may fall at once.
 */

export type TimeOfDay = "day" | "dusk";
export type Pt = { x: number; y: number };

export const DAY_START_H = 6;
export const DUSK_START_H = 18;

/** Daylight from 06:00 until 18:00 on the visitor's clock; `?time=day|dusk` overrides. */
export function timeOfDay(now: Date, override?: string | null): TimeOfDay {
  if (override === "day" || override === "dusk") return override;
  const h = now.getHours();
  return h >= DAY_START_H && h < DUSK_START_H ? "day" : "dusk";
}

/** Index i stepped around a ring of n. */
export function wrap(i: number, n: number): number {
  return ((i % n) + n) % n;
}

/** How long the page takes to build itself; the koi and falling petals wait for it. */
export const ENTRANCE_S = 3.2;

export const PETAL_CAP = 60;

/** list + add, keeping only the newest `cap`. Neither input is changed. */
export function capped<T>(list: T[], add: T[], cap: number = PETAL_CAP): T[] {
  const all = [...list, ...add];
  return all.length > cap ? all.slice(all.length - cap) : all;
}

/** list + as much of add as fits under `cap`: nothing already there is dropped. Neither input is changed. */
export function admit<T>(list: T[], add: T[], cap: number = PETAL_CAP): T[] {
  return [...list, ...add.slice(0, Math.max(0, cap - list.length))];
}

export const RAKE_FADE_MS = 10000;
export const RAKE_TINES = 5;

/** How strongly a rake groove shows at a given age: 1 when fresh, smoothing to 0. */
export function grooveAlpha(ageMs: number): number {
  if (ageMs >= RAKE_FADE_MS) return 0;
  const t = Math.max(0, ageMs) / RAKE_FADE_MS;
  return (1 - t) ** 2;
}

export const RIPPLE_MS = 2000;

/** A ripple ring at a given age: radius eases out to maxR while it fades. Null once gone. */
export function ripple(ageMs: number, maxR: number): { r: number; alpha: number } | null {
  if (ageMs >= RIPPLE_MS) return null;
  const t = Math.max(0, ageMs) / RIPPLE_MS;
  return { r: maxR * (1 - (1 - t) ** 3), alpha: 0.6 * (1 - t) };
}

export const KOI_FLEE_RADIUS = 90;

/** Unit vector pointing a koi away from the pointer, or null if the pointer is far enough. */
export function flee(koi: Pt, pointer: Pt, radius: number = KOI_FLEE_RADIUS): Pt | null {
  const dx = koi.x - pointer.x;
  const dy = koi.y - pointer.y;
  const d = Math.hypot(dx, dy);
  if (d > radius) return null;
  if (d === 0) return { x: 1, y: 0 };
  return { x: dx / d, y: dy / d };
}

/**
 * Rocks in the gravel, as fractions of the gravel band: x, y is the centre,
 * rx, ry the radii as a fraction of the band's height.
 */
export const ROCKS: { x: number; y: number; rx: number; ry: number }[] = [
  { x: 0.2, y: 0.55, rx: 0.42, ry: 0.26 },
  { x: 0.66, y: 0.45, rx: 0.3, ry: 0.19 },
  { x: 0.88, y: 0.6, rx: 0.36, ry: 0.22 },
];
