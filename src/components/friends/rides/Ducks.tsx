"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useLoop } from "../useLoop";
import { Booth } from "./Booth";
import { VB, type RideProps } from "./types";

/** A rubber duck facing right, sitting on the waterline at the origin. */
export function Duck({ x = 0, y = 0, color = "#FFE27A" }: { x?: number; y?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -16 -4 Q -18 -18 -4 -16 Q 0 -30 10 -28 Q 20 -26 16 -16 L 24 -14 L 16 -10 Q 20 2 4 2 L -10 2 Q -18 0 -16 -4 Z" fill={color} />
      <circle cx="10" cy="-22" r="2" className="fr-art__ink" />
    </g>
  );
}

export const POND_Y = 214;

export function PondStage() {
  return (
    <>
      <rect x="60" y={POND_Y - 6} width="280" height="40" rx="18" className="fr-ducks__water" />
      <path d={`M 66 ${POND_Y} Q 86 ${POND_Y - 6} 106 ${POND_Y} T 146 ${POND_Y} T 186 ${POND_Y} T 226 ${POND_Y} T 266 ${POND_Y} T 306 ${POND_Y} T 334 ${POND_Y}`} fill="none" stroke="rgba(255,244,224,0.5)" strokeWidth="2" />
      {/* Prizes on the back wall */}
      {[90, 150, 250, 310].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="140" r="16" className={i % 2 ? "fr-art__teal" : "fr-art__red"} />
          <circle cx={x - 11} cy="126" r="7" className={i % 2 ? "fr-art__teal" : "fr-art__red"} />
          <circle cx={x + 11} cy="126" r="7" className={i % 2 ? "fr-art__teal" : "fr-art__red"} />
        </g>
      ))}
      <path d="M 186 168 L 200 132 L 214 168 Z" className="fr-art__bulbfill" />
    </>
  );
}

/** Duck pond: six ducks bobbing along the channel. */
export default function Ducks({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const ducks = gsap.utils.toArray<SVGGElement>(".fr-ducks__duck", ref.current);
      const tl = gsap.timeline();
      const wrap = gsap.utils.wrap(-30, 270);
      tl.to(ducks, { x: "+=300", duration: 12, ease: "none", repeat: -1, modifiers: { x: (x: string) => `${wrap(parseFloat(x))}` } }, 0);
      ducks.forEach((d, i) => tl.fromTo(d.firstElementChild, { y: -2 }, { y: 2, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 }, i * 0.15));
      return tl;
    },
    still || mode === "world",
  );

  return (
    <svg ref={ref} className="fr-art fr-ducks" viewBox={VB} aria-hidden>
      <defs>
        <clipPath id={`fr-pond-${mode}`}>
          <rect x="60" y="150" width="280" height="80" />
        </clipPath>
      </defs>
      <Booth label="DUCK POND">
        <PondStage />
        {mode === "map" && (
          <g clipPath={`url(#fr-pond-${mode})`}>
            <g transform={`translate(70 ${POND_Y + 6})`}>
              {Array.from({ length: 6 }, (_, i) => (
                <g key={i} className="fr-ducks__duck" transform={`translate(${i * 50} 0)`}>
                  <Duck />
                </g>
              ))}
            </g>
          </g>
        )}
      </Booth>
    </svg>
  );
}
