import { Fig } from "../Fig";

/**
 * A seated rider drawn twice, arms down and arms up. Toggle `is-cheer` on
 * the group (or any ancestor with `.fr-cheer`) to throw their hands up.
 */
export function Rider({ x, y, s = 0.3, color, flip }: { x: number; y: number; s?: number; color: string; flip?: boolean }) {
  return (
    <g className="fr-rider">
      <Fig pose="sit" x={x} y={y} s={s} color={color} flip={flip} className="fr-rider__down" />
      <Fig pose="sitCheer" x={x} y={y} s={s} color={color} flip={flip} className="fr-rider__up" />
    </g>
  );
}
