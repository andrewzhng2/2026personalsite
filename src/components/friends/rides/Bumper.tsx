"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

const CEILING = 70;
/** Car start x, body class. */
const CARS: [number, string][] = [
  [80, "fr-art__red"],
  [320, "fr-art__teal"],
  [200, "fr-art__bulbfill"],
];

function Car({ x, body, color, flip }: { x: number; body: string; color: string; flip?: boolean }) {
  return (
    <g className="fr-bumper__car" transform={`translate(${x} 262)`}>
      <g transform={flip ? "scale(-1 1)" : undefined}>
        <line className="fr-art__pole" x1="-18" y1="-16" x2="-18" y2={CEILING - 262} />
        <path className="fr-bumper__spark" d={`M -18 ${CEILING - 262} l 6 -10 l -2 9 l 10 -3 l -9 6 l 7 8 l -10 -5 l -2 10 l -2 -10 l -9 5 l 7 -8 l -9 -6 l 10 3 z`} />
        <Fig pose="ride" x={2} y={-12} s={0.34} color={color} />
        <path d="M -30 -14 Q -30 -24 -18 -24 L 20 -24 Q 34 -24 34 -10 L 34 2 Q 34 10 26 10 L -24 10 Q -32 10 -32 2 Z" className={body} />
        <rect x="-36" y="4" width="74" height="9" rx="4" className="fr-art__ink" />
      </g>
    </g>
  );
}

/** Bumper cars: three cars, a ceiling grid, and sparks whenever two meet. */
export default function Bumper({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const [a, b, c] = gsap.utils.toArray<SVGGElement>(".fr-bumper__car", ref.current);
      const sparks = gsap.utils.toArray<SVGPathElement>(".fr-bumper__spark", ref.current);
      const flash = (els: SVGPathElement[]) => gsap.fromTo(els, { opacity: 1, scale: 1.4, transformOrigin: "50% 50%" }, { opacity: 0, scale: 0.6, duration: 0.35 });
      const tl = gsap.timeline({ repeat: -1 });
      // A rams C, then B rams C from the other side.
      tl.to(a, { x: "+=50", duration: 0.8, ease: "power2.in" }, 0)
        .add(() => void flash([sparks[0], sparks[2]]), 0.8)
        .to(a, { x: "-=50", duration: 0.8, ease: "back.out(2)" }, 0.8)
        .to(c, { x: "+=10", duration: 0.5, ease: "back.out(3)" }, 0.8)
        .to(b, { x: "-=40", duration: 0.85, ease: "power2.in" }, 1.4)
        .add(() => void flash([sparks[1], sparks[2]]), 2.25)
        .to(b, { x: "+=40", duration: 0.8, ease: "back.out(2)" }, 2.25)
        .to(c, { x: "-=10", duration: 0.5, ease: "back.out(3)" }, 2.25)
        .to({}, { duration: 0.6 });
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-bumper" viewBox={VB} aria-hidden>
      {/* Ceiling grid */}
      <g className="fr-art__steel fr-art__thin">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={30 + i * 34} y1={CEILING - 14} x2={30 + i * 34} y2={CEILING} />
        ))}
        <line x1="20" y1={CEILING} x2="380" y2={CEILING} />
        <line x1="20" y1={CEILING - 14} x2="380" y2={CEILING - 14} />
        <line x1="24" y1={CEILING} x2="24" y2="290" />
        <line x1="376" y1={CEILING} x2="376" y2="290" />
      </g>
      <path d={`M 14 ${CEILING - 14} L 200 ${CEILING - 40} L 386 ${CEILING - 14} Z`} className="fr-art__plum" />
      <text x="200" y={CEILING - 18} className="fr-art__label" textAnchor="middle">
        BUMP!
      </text>
      {/* Floor */}
      <rect x="20" y="272" width="360" height="22" rx="3" className="fr-art__floor" />
      {CARS.map(([x, body], i) => (
        <Car key={i} x={x} body={body} color={colorOf(i * 3 + 2)} flip={i === 1} />
      ))}
    </svg>
  );
}
