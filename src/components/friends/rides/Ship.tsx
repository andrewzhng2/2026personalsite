"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { useLoop } from "../useLoop";
import { Rider } from "./Rider";
import { VB, type RideProps } from "./types";

const PIVOT_X = 200;
const PIVOT_Y = 56;

/** The pirate ship: a long pendulum swing, hands up at the top of every arc. */
export default function Ship({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const boat = ref.current!.querySelector(".fr-ship__boat")!;
      const cheer = (on: boolean) => () => boat.classList.toggle("is-cheer", on);
      const tl = gsap.timeline({ repeat: -1 });
      tl.set(boat, { rotation: -50, svgOrigin: `${PIVOT_X} ${PIVOT_Y}` })
        .call(cheer(true))
        .call(cheer(false), [], 0.6)
        .to(boat, { rotation: 50, duration: 3.2, ease: "sine.inOut" }, 0)
        .call(cheer(true), [], 2.7)
        .call(cheer(false), [], 3.8)
        .to(boat, { rotation: -50, duration: 3.2, ease: "sine.inOut" }, 3.2)
        .call(cheer(true), [], 5.9);
      return tl;
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-ship" viewBox={VB} aria-hidden>
      <g className="fr-art__steel">
        <line x1={PIVOT_X} y1={PIVOT_Y} x2="110" y2="300" />
        <line x1={PIVOT_X} y1={PIVOT_Y} x2="290" y2="300" />
      </g>
      <g className={`fr-ship__boat${still ? " is-cheer" : ""}`} transform={still ? `rotate(38 ${PIVOT_X} ${PIVOT_Y})` : undefined}>
        <g className="fr-art__steel fr-art__thin">
          <line x1={PIVOT_X} y1={PIVOT_Y} x2="150" y2="214" />
          <line x1={PIVOT_X} y1={PIVOT_Y} x2="250" y2="214" />
        </g>
        {[118, 150, 182, 218, 250, 282].map((x, i) => (
          <Rider key={x} x={x} y={214} s={0.26} color={colorOf(i)} flip={x < PIVOT_X} />
        ))}
        <path d="M 80 206 L 320 206 Q 314 254 200 262 Q 86 254 80 206 Z" className="fr-art__red" />
        <path d="M 80 206 L 320 206" stroke="var(--cream)" strokeWidth="6" strokeLinecap="round" />
        <path d="M 96 226 Q 200 240 304 226" fill="none" stroke="var(--bulb)" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
        {/* Bow and stern */}
        <path d="M 80 206 Q 64 186 72 168 Q 84 190 96 206 Z" className="fr-art__teal" />
        <path d="M 320 206 Q 336 186 328 168 Q 316 190 304 206 Z" className="fr-art__teal" />
        <path d="M 200 200 L 200 150 L 236 166 L 200 178" className="fr-art__cream" />
      </g>
      <circle cx={PIVOT_X} cy={PIVOT_Y} r="8" className="fr-art__bulbfill" />
    </svg>
  );
}
