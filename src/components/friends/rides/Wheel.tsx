"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { r2, VB, type RideProps } from "./types";

const CX = 200;
const CY = 150;
const R = 110;
const GONDOLAS = 8;
const SPOKES = 16;

/** The ferris wheel: a slow turn, gondolas hanging level and swaying. */
export default function Wheel({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const tl = gsap.timeline();
      tl.to(".fr-wheel__turn", { rotation: 360, svgOrigin: `${CX} ${CY}`, duration: 26, ease: "none", repeat: -1 }, 0);
      tl.to(".fr-wheel__level", { rotation: -360, transformOrigin: "50% 0%", duration: 26, ease: "none", repeat: -1 }, 0);
      gsap.utils.toArray<SVGGElement>(".fr-wheel__sway", ref.current).forEach((g, i) => {
        tl.fromTo(g, { rotation: -5 }, { rotation: 5, transformOrigin: "50% 0%", duration: 1.6 + (i % 3) * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 }, i * 0.2);
      });
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-wheel" viewBox={VB} aria-hidden>
      <g className="fr-art__steel">
        <line x1={CX} y1={CY} x2={CX - 66} y2={300} />
        <line x1={CX} y1={CY} x2={CX + 66} y2={300} />
        <line x1={CX - 40} y1={238} x2={CX + 40} y2={238} />
      </g>
      <g className="fr-wheel__turn">
        <g className="fr-art__steel fr-art__thin">
          {Array.from({ length: SPOKES }, (_, i) => {
            const a = (i / SPOKES) * Math.PI * 2;
            return <line key={i} x1={CX} y1={CY} x2={r2(CX + Math.cos(a) * R)} y2={r2(CY + Math.sin(a) * R)} />;
          })}
        </g>
        <circle className="fr-art__steel" cx={CX} cy={CY} r={R} fill="none" />
        <circle className="fr-art__steel fr-art__thin" cx={CX} cy={CY} r={R - 16} fill="none" />
        {Array.from({ length: SPOKES }, (_, i) => {
          const a = (i / SPOKES) * Math.PI * 2;
          return <circle key={i} className="fr-art__bulb" cx={r2(CX + Math.cos(a) * R)} cy={r2(CY + Math.sin(a) * R)} r={3.2} />;
        })}
        {Array.from({ length: GONDOLAS }, (_, i) => {
          const a = (i / GONDOLAS) * Math.PI * 2;
          const color = colorOf(i);
          return (
            <g key={i} transform={`translate(${r2(CX + Math.cos(a) * R)} ${r2(CY + Math.sin(a) * R)})`}>
              <g className="fr-wheel__level">
                <g className="fr-wheel__sway">
                  <line className="fr-art__steel fr-art__thin" x1="0" y1="0" x2="0" y2="8" />
                  <Fig pose="sit" x={-2} y={22} s={0.22} color={color} />
                  <path d="M -15 10 L 15 10 L 12 28 Q 0 33 -12 28 Z" className={i % 2 ? "fr-art__teal" : "fr-art__red"} />
                </g>
              </g>
            </g>
          );
        })}
        <circle cx={CX} cy={CY} r={9} className="fr-art__bulbfill" />
      </g>
    </svg>
  );
}
