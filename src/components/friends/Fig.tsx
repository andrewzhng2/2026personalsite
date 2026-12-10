import type { ReactNode } from "react";

/**
 * Pictogram people, in the style of the athletics page: one polyline per limb,
 * round caps, a round head. Facing right.
 *
 * Standing poses have their feet at the origin. Seated poses (`sit`,
 * `sitCheer`, `ride`, `plank`, `fall`) have the seat at the origin, so they
 * drop straight into a car or gondola.
 */
export const POSES = {
  stand: { head: [0, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 6,-36 10,0", "0,-72 0,-118", "0,-114 -14,-92 -18,-70", "0,-114 14,-92 18,-70"] },
  walk1: { head: [4, -136], limbs: ["0,-72 -14,-36 -22,0", "0,-72 12,-38 20,-4", "0,-72 2,-118", "2,-114 -14,-94 -18,-74", "2,-114 16,-94 24,-78"] },
  walk2: { head: [4, -136], limbs: ["0,-72 4,-36 2,0", "0,-72 -6,-40 -12,-12", "0,-72 2,-118", "2,-114 -4,-92 -6,-70", "2,-114 6,-92 8,-70"] },
  cheer: { head: [0, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 6,-36 10,0", "0,-72 0,-118", "0,-114 -18,-136 -26,-160", "0,-114 18,-136 26,-160"] },
  /** One hand up holding a string: draw the balloon as a child. */
  balloon: { head: [4, -136], limbs: ["0,-72 -14,-36 -22,0", "0,-72 12,-38 20,-4", "0,-72 2,-118", "2,-114 -14,-94 -18,-74", "2,-114 16,-130 22,-150"] },
  sit: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 14,-26 24,-22"] },
  sitCheer: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 -12,-66 -16,-88", "0,-42 12,-66 16,-88"] },
  ride: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 14,-26 24,-22", "0,-42 10,-68 14,-90"] },
  /** Hammer up over the head: draw the hammer as a child. */
  swing: { head: [0, -136], limbs: ["-16,0 -8,-36 0,-72", "0,-72 10,-36 18,0", "0,-72 0,-118", "0,-114 -6,-140 -4,-162", "0,-114 6,-140 -4,-162"] },
  throw: { head: [4, -136], limbs: ["-16,0 -8,-36 0,-72", "0,-72 14,-38 22,0", "0,-72 4,-118", "4,-114 -16,-124 -34,-140", "4,-114 24,-108 40,-112"] },
  /** Sitting on the dunk-tank plank, legs dangling. */
  plank: { head: [-2, -64], limbs: ["0,0 16,4 18,30", "0,0 12,6 10,32", "0,0 -2,-46", "-2,-42 -16,-24 -18,-4", "-2,-42 12,-24 16,-6"] },
  fall: { head: [0, -64], limbs: ["0,0 -14,18 -6,40", "0,0 16,14 26,32", "0,0 0,-46", "0,-42 -22,-56 -34,-74", "0,-42 22,-58 32,-76"] },
  /** Seated, a book held up in both hands: draw the book as a child. */
  read: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 14,-30 24,-40", "0,-40 10,-26 22,-34"] },
  /** Seated, a controller held low in both hands. */
  game: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 20,4 18,28", "0,0 0,-46", "0,-42 12,-26 24,-26", "0,-40 8,-24 22,-22"] },
  /** Seated, chin on one hand. */
  think: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 16,-34 10,-54", "0,-42 14,-26 26,-24"] },
  /** Seated at a table, both forearms on it. */
  eat: { head: [0, -64], limbs: ["0,0 22,0 24,26", "0,0 0,-46", "0,-42 16,-30 30,-32", "0,-40 14,-28 28,-27"] },
  dance: { head: [-4, -136], limbs: ["-14,0 -8,-36 0,-72", "0,-72 18,-50 12,-22", "0,-72 -2,-118", "-2,-114 -22,-128 -36,-150", "-2,-114 18,-108 40,-114"] },
  /** One hand up at the mouth (a mic), the other out. */
  sing: { head: [0, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 6,-36 10,0", "0,-72 0,-118", "0,-114 14,-104 12,-128", "0,-114 -16,-98 -28,-86"] },
  /** One arm reaching forward and up (a brush), the other low. */
  paint: { head: [0, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 6,-36 10,0", "0,-72 0,-118", "0,-114 -12,-94 -16,-74", "0,-114 20,-112 40,-124"] },
  /** Both arms forward at the stove. */
  stir: { head: [2, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 6,-36 10,0", "0,-72 2,-118", "2,-114 18,-98 34,-96", "2,-114 14,-104 30,-108"] },
} satisfies Record<string, { head: number[]; limbs: string[] }>;

export type Pose = keyof typeof POSES;

export function Fig({
  pose,
  x,
  y = 0,
  s = 1,
  flip = false,
  color,
  className = "",
  children,
}: {
  pose: Pose;
  x: number;
  y?: number;
  s?: number;
  flip?: boolean;
  color?: string;
  className?: string;
  children?: ReactNode;
}) {
  const p = POSES[pose];
  return (
    <g className={`fr-fig ${className}`} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} style={color ? { color } : undefined}>
      {p.limbs.map((pts, i) => (
        <polyline key={i} points={pts} />
      ))}
      <circle cx={p.head[0]} cy={p.head[1]} r={11} />
      {children}
    </g>
  );
}
