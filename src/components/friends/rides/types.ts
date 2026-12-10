/** `map`: small, in its zone. `world`: huge, behind the takeover card. */
export type RideMode = "map" | "world";

export interface RideProps {
  mode: RideMode;
  /** Reduced motion: drawn mid-motion, no loop. */
  still?: boolean;
}

/** Every ride draws into this box, standing on the ground line. */
export const VB = "0 0 400 320";
export const GROUND = 300;

/** Round trig output so server and client render identical attributes. */
export const r2 = (n: number) => Math.round(n * 100) / 100;
