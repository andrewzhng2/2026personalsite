"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { Booth } from "./Booth";
import { VB, type RideProps } from "./types";

/** The tower's track, top (bell) to bottom (pad). */
export const TOWER = { x: 268, top: 146, bottom: 232 };

/** The strongman tower without the swinger: shared with the playable game. */
export function StrongmanStage({ puckY = TOWER.bottom }: { puckY?: number }) {
  return (
    <>
      <rect x={TOWER.x - 14} y={TOWER.top} width="28" height={TOWER.bottom - TOWER.top + 12} rx="4" className="fr-art__cream" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={TOWER.x - 10} y={TOWER.bottom - 6 - i * 17} width="20" height="13" className={i > 3 ? "fr-art__red" : i > 1 ? "fr-art__bulbfill" : "fr-art__teal"} opacity="0.85" />
      ))}
      <circle cx={TOWER.x} cy={TOWER.top - 12} r="16" className="fr-strong__bell" />
      <rect className="fr-strong__puck" x={TOWER.x - 12} y={puckY - 6} width="24" height="10" rx="3" />
      <rect x={TOWER.x - 26} y={TOWER.bottom + 10} width="52" height="10" rx="3" className="fr-art__red" />
    </>
  );
}

/** Hammer, drawn in the hands of the `swing` pose. */
export function Hammer() {
  return (
    <g>
      <line x1="-4" y1="-162" x2="-4" y2="-222" stroke="#c98a4a" strokeWidth="8" strokeLinecap="round" />
      <rect x="-26" y="-246" width="44" height="26" rx="5" className="fr-art__red" />
    </g>
  );
}

/** Strongman bell: someone swings, the puck flies. */
export default function Strongman({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const swinger = ref.current!.querySelector(".fr-strong__swinger")!;
      const puck = ref.current!.querySelector(".fr-strong__puck")!;
      const bell = ref.current!.querySelector(".fr-strong__bell")!;
      return gsap
        .timeline({ repeat: -1, repeatDelay: 1.2 })
        .to(swinger, { rotation: -16, svgOrigin: "186 300", duration: 0.5, ease: "power2.out" })
        .to(swinger, { rotation: 24, duration: 0.18, ease: "power3.in" })
        .to(puck, { y: -(TOWER.bottom - TOWER.top) * 0.98, duration: 0.55, ease: "power2.out" }, ">")
        .to(bell, { rotation: 18, svgOrigin: `${TOWER.x} ${TOWER.top - 28}`, duration: 0.08, yoyo: true, repeat: 5 }, ">-0.05")
        .to(swinger, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, "<")
        .to(puck, { y: 0, duration: 0.7, ease: "bounce.out" }, "+=0.2");
    },
    still || mode === "world",
  );

  return (
    <svg ref={ref} className="fr-art fr-strong" viewBox={VB} aria-hidden>
      <Booth label="STRONGMAN">{mode === "map" && <StrongmanStage />}</Booth>
      {mode === "map" && (
        <g className="fr-strong__swinger">
          <Fig pose="swing" x={186} y={300} s={0.6} color={colorOf(3)}>
            <Hammer />
          </Fig>
        </g>
      )}
    </svg>
  );
}
