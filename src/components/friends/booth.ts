/** Scrub progress (0–1 through the pinned booth) at which each beat lands. */
export const BOOTH_STEPS = {
  curtainShut: 0.2,
  three: 0.3,
  two: 0.38,
  one: 0.46,
  flashes: [0.54, 0.6, 0.66, 0.72],
  curtainOpen: 0.85,
} as const;

/** Never flash more often than this, however fast the scroll. */
export const FLASH_GAP_MS = 400;

/** Soft flash: never a full white strobe. */
export const FLASH_MAX_OPACITY = 0.8;

export function shouldFlash(nowMs: number, lastMs: number | null): boolean {
  return lastMs === null || nowMs - lastMs >= FLASH_GAP_MS;
}
