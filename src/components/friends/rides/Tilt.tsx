"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

const CX = 200;
const CY = 226;
/** Half-axes of the cups' track on the platform. */
const AX = 118;
const AY = 26;
const CUPS = 3;
const CUP_CLASS = ["fr-art__red", "fr-art__teal", "fr-art__bulbfill"];

/** Place each cup on the oval, nearer ones bigger and in front. */
function place(cups: SVGGElement[], t: number, spins: number[]) {
  cups.forEach((cup, i) => {
    const a = (t + i / CUPS) * Math.PI * 2;
    const depth = (Math.sin(a) + 1) / 2;
    const s = 0.78 + depth * 0.3;
    gsap.set(cup, { x: CX + Math.cos(a) * AX, y: CY + Math.sin(a) * AY, scale: s });
    const c = Math.cos(spins[i] * Math.PI * 2);
    // A spin seen side-on: never thinner than a third, so the cup stays a cup.
    gsap.set(cup.firstElementChild, { scaleX: Math.sign(c || 1) * Math.max(0.35, Math.abs(c)), transformOrigin: "50% 50%" });
    cup.style.zIndex = String(Math.round(depth * 10));
  });
  // SVG has no z-index: re-append back to front.
  const parent = cups[0]?.parentNode;
  if (parent) [...cups].sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex)).forEach((c) => parent.appendChild(c));
}

/** The tilt-a-whirl: three cups circling a tilting platform, each spinning its own way. */
export default function Tilt({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const cups = gsap.utils.toArray<SVGGElement>(".fr-tilt__cup", ref.current);
      const p = { t: 0, s0: 0, s1: 0, s2: 0 };
      const draw = () => place(cups, p.t, [p.s0, p.s1, p.s2]);
      draw();
      const tl = gsap.timeline();
      tl.to(p, { t: 1, duration: 7, ease: "none", repeat: -1, onUpdate: draw }, 0)
        .to(p, { s0: 3, duration: 5, ease: "none", repeat: -1 }, 0)
        .to(p, { s1: -4, duration: 6, ease: "none", repeat: -1 }, 0)
        .to(p, { s2: 2, duration: 4.4, ease: "sine.inOut", repeat: -1 }, 0)
        .fromTo(".fr-tilt__deck", { rotation: -6 }, { rotation: 6, svgOrigin: `${CX} ${CY}`, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-tilt" viewBox={VB} aria-hidden>
      <path d="M 150 300 L 170 250 L 230 250 L 250 300 Z" className="fr-art__plum" />
      <g className="fr-tilt__deck">
        <ellipse cx={CX} cy={CY + 14} rx={AX + 44} ry={AY + 22} className="fr-art__plum" />
        <ellipse cx={CX} cy={CY + 6} rx={AX + 44} ry={AY + 22} className="fr-art__floor" />
        <ellipse cx={CX} cy={CY + 6} rx={AX + 30} ry={AY + 14} fill="none" stroke="var(--bulb)" strokeWidth="2" strokeDasharray="2 8" />
        <g>
          {Array.from({ length: CUPS }, (_, i) => {
            const a = (i / CUPS) * Math.PI * 2;
            return (
              <g key={i} className="fr-tilt__cup" transform={`translate(${Math.round(CX + Math.cos(a) * AX)} ${Math.round(CY + Math.sin(a) * AY)})`}>
                <g>
                  <Fig pose="sitCheer" x={-10} y={-24} s={0.24} color={colorOf(i * 2)} />
                  <Fig pose="sitCheer" x={10} y={-24} s={0.24} color={colorOf(i * 2 + 1)} flip />
                  <path d="M -30 -30 L 30 -30 Q 32 0 0 4 Q -32 0 -30 -30 Z" className={CUP_CLASS[i]} />
                  <path d="M -30 -30 L 30 -30" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="0" cy="-12" r="5" className="fr-art__cream" />
                </g>
              </g>
            );
          })}
        </g>
      </g>
      <text x={CX} y="120" textAnchor="middle" className="fr-art__label fr-tilt__sign">
        TILT-A-WHIRL
      </text>
    </svg>
  );
}
