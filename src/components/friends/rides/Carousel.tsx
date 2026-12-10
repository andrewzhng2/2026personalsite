"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

const POLES = [92, 160, 240, 308];
const STRIPES = 10;
/** A carousel horse, facing right, saddle at the origin. */
const HORSE =
  "M -24 -2 Q -28 -16 -10 -16 L 14 -16 Q 20 -30 30 -32 Q 38 -30 38 -24 L 32 -20 Q 26 -18 24 -12 L 22 0 Q 20 6 12 6 L -16 6 Q -26 6 -24 -2 Z";

/** The carousel: striped canopy, horses bobbing on their poles. */
export default function Carousel({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const tl = gsap.timeline();
      gsap.utils.toArray<SVGGElement>(".fr-carousel__horse", ref.current).forEach((h, i) => {
        tl.fromTo(h, { y: 8 }, { y: -10, duration: 0.95, ease: "sine.inOut", yoyo: true, repeat: -1 }, i * 0.47);
      });
      tl.fromTo(".fr-carousel__canopy-bulbs circle", { opacity: 0.3 }, { opacity: 1, duration: 0.4, stagger: { each: 0.08, repeat: -1, yoyo: true } }, 0);
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-carousel" viewBox={VB} aria-hidden>
      {/* Canopy */}
      {Array.from({ length: STRIPES }, (_, i) => {
        const x0 = 50 + (300 / STRIPES) * i;
        const x1 = x0 + 300 / STRIPES;
        return <path key={i} d={`M 200 34 L ${x0} 108 L ${x1} 108 Z`} className={i % 2 ? "fr-art__cream" : "fr-art__red"} />;
      })}
      <path d="M 44 108 L 356 108 L 356 120 Q 340 132 324 120 Q 308 132 292 120 Q 276 132 260 120 Q 244 132 228 120 Q 212 132 196 120 Q 180 132 164 120 Q 148 132 132 120 Q 116 132 100 120 Q 84 132 68 120 Q 56 130 44 120 Z" className="fr-art__teal" />
      <circle cx="200" cy="30" r="7" className="fr-art__bulbfill" />
      <g className="fr-carousel__canopy-bulbs">
        {Array.from({ length: 13 }, (_, i) => (
          <circle key={i} className="fr-art__bulb" cx={56 + i * 24} cy={112} r={3.4} />
        ))}
      </g>
      {/* Centre column, platform */}
      <rect x="186" y="120" width="28" height="160" className="fr-art__plum" />
      <rect x="36" y="276" width="328" height="14" rx="4" className="fr-art__cream" />
      <rect x="44" y="290" width="312" height="10" className="fr-art__red" />
      {POLES.map((x, i) => (
        <g key={x}>
          <line className="fr-art__pole" x1={x} y1={120} x2={x} y2={276} />
          <g className="fr-carousel__horse" transform={still ? `translate(0 ${i % 2 ? -8 : 6})` : undefined}>
            <g transform={`translate(${x} 216)`}>
              <path d={HORSE} className="fr-art__cream" />
              <path d="M -6 -16 L 8 -16 L 6 -8 L -4 -8 Z" className={i % 2 ? "fr-art__teal" : "fr-art__red"} />
              <g className="fr-art__steel fr-art__thin">
                <line x1="-14" y1="6" x2="-20" y2="26" />
                <line x1="-6" y1="6" x2="-2" y2="24" />
                <line x1="10" y1="6" x2="16" y2="24" />
                <line x1="16" y1="4" x2="26" y2="20" />
              </g>
              <Fig pose="sit" x={-2} y={-16} s={0.3} color={colorOf(i * 2 + 1)} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
