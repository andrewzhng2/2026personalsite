"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { useNarrow } from "@/lib/hooks";
import { Fig, type Pose } from "./Fig";

const W = 1600;
/** [start x, speed px/s (negative walks left), what they carry]. */
const WALKERS: [number, number, "balloon" | "candy" | null][] = [
  [60, 46, null],
  [220, -38, "balloon"],
  [380, 52, null],
  [560, -44, "candy"],
  [700, 40, null],
  [860, -50, null],
  [1020, 36, "balloon"],
  [1180, -42, null],
  [1340, 48, null],
  [1500, -36, null],
];

function Walker({ x, flip, carry, color, step }: { x: number; flip: boolean; carry: "balloon" | "candy" | null; color: string; step: 0 | 1 }) {
  const pose: Pose = carry === "balloon" ? "balloon" : step ? "walk2" : "walk1";
  const other: Pose = carry === "balloon" ? "balloon" : step ? "walk1" : "walk2";
  return (
    <g className="fr-crowd__walker" transform={`translate(${x} 150)`}>
      <g transform={`scale(${flip ? -0.8 : 0.8} 0.8)`}>
        <Fig pose={pose} x={0} y={0} color={color} className="fr-crowd__a" />
        <Fig pose={other} x={0} y={0} color={color} className="fr-crowd__b" />
        {carry === "balloon" && (
          <g>
            <line x1="18" y1="-120" x2="22" y2="-176" stroke="var(--cream)" strokeWidth="1.5" />
            <ellipse cx="22" cy="-192" rx="14" ry="17" className="fr-art__red" />
          </g>
        )}
        {carry === "candy" && (
          <g>
            <line x1="19" y1="-62" x2="26" y2="-92" stroke="var(--cream)" strokeWidth="2" />
            <circle cx="28" cy="-102" r="14" fill="#FF8FB1" />
          </g>
        )}
      </g>
    </g>
  );
}

/** People strolling the midway in both directions, all night. */
export default function Crowd({ still }: { still: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const narrow = useNarrow();
  const walkers = narrow ? WALKERS.filter((_, i) => i % 2 === 0) : WALKERS;

  useGSAP(
    () => {
      if (still) return;
      const els = gsap.utils.toArray<SVGGElement>(".fr-crowd__walker", ref.current);
      const wrap = gsap.utils.wrap(-60, W + 60);
      els.forEach((el, i) => {
        const [x, speed] = walkers[i];
        const dist = W + 120;
        gsap.fromTo(
          el,
          { x },
          { x: x + Math.sign(speed) * dist, duration: dist / Math.abs(speed), ease: "none", repeat: -1, modifiers: { x: (v: string) => `${wrap(parseFloat(v))}` } },
        );
      });
      // Legs: swap stride every quarter second.
      gsap.to(ref.current, { duration: 0.25, repeat: -1, onRepeat: () => ref.current?.classList.toggle("is-step") });
    },
    { scope: ref, dependencies: [still, narrow], revertOnUpdate: true },
  );

  return (
    <svg ref={ref} className="fr-crowd" viewBox={`0 0 ${W} 160`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      {walkers.map(([x, speed, carry], i) => (
        <Walker key={i} x={x} flip={speed < 0} carry={carry} color={colorOf(i)} step={(i % 2) as 0 | 1} />
      ))}
    </svg>
  );
}
