"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

/** The target's centre and radius, shared with the playable game. */
export const TARGET = { x: 320, y: 150, r: 26 };
export const PLANK_Y = 150;

/** Tank, water, plank arm and target: everything but the person. */
export function DunkStage() {
  return (
    <>
      <rect x="70" y="160" width="170" height="130" rx="6" className="fr-dunk__glass" />
      <rect x="74" y="200" width="162" height="86" rx="4" className="fr-dunk__water" />
      <path d="M 74 206 Q 100 198 126 206 T 178 206 T 236 206" fill="none" stroke="rgba(255,244,224,0.6)" strokeWidth="2" />
      <rect x="70" y="80" width="10" height="210" className="fr-art__cream" />
      <rect x="80" y={PLANK_Y} width="90" height="8" rx="3" className="fr-dunk__plank" />
      {/* Arm out to the target */}
      <rect x="240" y={TARGET.y - 4} width={TARGET.x - 240} height="8" className="fr-art__cream" />
      <rect x={TARGET.x - 4} y={TARGET.y} width="8" height={290 - TARGET.y} className="fr-art__cream" />
      <circle cx={TARGET.x} cy={TARGET.y} r={TARGET.r} className="fr-art__red" />
      <circle cx={TARGET.x} cy={TARGET.y} r={TARGET.r * 0.66} className="fr-art__cream" />
      <circle cx={TARGET.x} cy={TARGET.y} r={TARGET.r * 0.33} className="fr-art__red" />
      <rect x="60" y="290" width="280" height="10" className="fr-art__plum" />
      <text x="155" y="70" textAnchor="middle" className="fr-booth__label">
        DUNK TANK
      </text>
    </>
  );
}

/** Dunk tank: someone on the plank, wobbling, waiting for a good throw. */
export default function Dunk({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () =>
      gsap
        .timeline()
        .fromTo(".fr-dunk__sitter", { rotation: -4 }, { rotation: 4, svgOrigin: `130 ${PLANK_Y}`, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 }),
    still || mode === "world",
  );

  return (
    <svg ref={ref} className="fr-art fr-dunk" viewBox={VB} aria-hidden>
      <DunkStage />
      {mode === "map" && (
        <g className="fr-dunk__sitter">
          <Fig pose="plank" x={130} y={PLANK_Y} s={0.72} color={colorOf(7)} />
        </g>
      )}
    </svg>
  );
}
