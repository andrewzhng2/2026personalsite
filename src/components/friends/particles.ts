/**
 * A capped pool of firework sparks. Free sparks fly, drag and fall; a spark
 * with a target (tx, ty) eases onto it instead, which is how bursts settle
 * into letters. No imports, so `npm test` loads it directly.
 */
export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds lived. */
  life: number;
  /** Seconds until it dies. */
  maxLife: number;
  color: string;
  tx?: number;
  ty?: number;
  /** Trail: where it was last frame. */
  px?: number;
  py?: number;
}

export function createPool(cap: number) {
  const sparks: Spark[] = [];

  return {
    spawn(p: Spark) {
      if (sparks.length >= cap) return false;
      p.px = p.x;
      p.py = p.y;
      sparks.push(p);
      return true;
    },
    step(dt: number, gravity: number) {
      const drag = Math.exp(-1.6 * dt);
      const brake = Math.exp(-8 * dt);
      const pull = 1 - Math.exp(-6 * dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sparks[i] = sparks[sparks.length - 1];
          sparks.pop();
          continue;
        }
        p.px = p.x;
        p.py = p.y;
        if (p.tx !== undefined && p.ty !== undefined) {
          p.vx *= brake;
          p.vy *= brake;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.x += (p.tx - p.x) * pull;
          p.y += (p.ty - p.y) * pull;
        } else {
          p.vx *= drag;
          p.vy = p.vy * drag + gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      }
    },
    alive: () => sparks.length,
    each(fn: (p: Spark) => void) {
      for (const p of sparks) fn(p);
    },
    /** Let every targeted spark go: they fall like the rest. */
    release() {
      for (const p of sparks) {
        p.tx = undefined;
        p.ty = undefined;
      }
    },
  };
}

export type Pool = ReturnType<typeof createPool>;
