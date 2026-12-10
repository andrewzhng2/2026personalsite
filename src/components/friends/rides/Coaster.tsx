"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

/** Runs well past both edges so cars enter and leave off screen. */
const TRACK = "M -160 250 L 20 250 L 110 70 Q 130 40 150 90 L 190 250 L 250 250 A 60 60 0 0 0 250 130 A 60 60 0 0 0 250 250 L 560 250";
/** Supports: [x on the track, y]. */
const STRUTS: [number, number][] = [
  [40, 210], [60, 170], [80, 130], [100, 90], [130, 52], [160, 130], [175, 190], [250, 250], [205, 160], [295, 160],
];
const CARS = 3;

/** The roller coaster: one lift hill, a drop, a loop, and hands up the whole way. */
export default function Coaster({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);
  const track = useRef<SVGPathElement>(null);

  useLoop(
    ref,
    () => {
      const tl = gsap.timeline();
      gsap.utils.toArray<SVGGElement>(".fr-coaster__car", ref.current).forEach((car, i) => {
        const lag = i * 0.035;
        tl.to(
          car,
          {
            motionPath: { path: track.current!, align: track.current!, alignOrigin: [0.5, 1], autoRotate: true, start: 0.18 - lag, end: 1 - lag },
            duration: 5.2,
            ease: "none",
            repeat: -1,
          },
          0,
        );
      });
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-coaster" viewBox={VB} aria-hidden>
      <g className="fr-art__steel">
        {STRUTS.map(([x, y], i) => (
          <line key={i} x1={x} y1={y} x2={x} y2={300} />
        ))}
        <line x1="190" y1="300" x2="250" y2="250" />
        <line x1="310" y1="300" x2="250" y2="250" />
      </g>
      <path ref={track} className="fr-coaster__track" d={TRACK} />
      <path className="fr-coaster__ties" d={TRACK} />
      {Array.from({ length: CARS }, (_, i) => (
        // Still: parked partway up the lift hill.
        <g key={i} className="fr-coaster__car" transform={still ? `translate(${78 - i * 22} ${136 + i * 44}) rotate(-63)` : "translate(-200 0)"}>
          <Fig pose="sitCheer" x={0} y={-12} s={0.3} color={colorOf(i * 3)} />
          <rect x="-15" y="-14" width="30" height="14" rx="4" className="fr-art__red" />
        </g>
      ))}
    </svg>
  );
}
