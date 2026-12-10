"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { useLoop } from "../useLoop";
import { VB, type RideProps } from "./types";

/** Hang points under the canopy rim, left to right. Negative = left side. */
const CHAIRS = [-118, -84, -50, 50, 84, 118];
const RIM = 96;
const CHAIN = 92;

/** The swing ride: the top spins up and the chairs fly out. */
export default function Swing({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const chairs = gsap.utils.toArray<SVGGElement>(".fr-swing__chair", ref.current);
      const out = (deg: number) => (i: number) => (CHAIRS[i] < 0 ? deg : -deg) + (Math.abs(CHAIRS[i]) / 118) * (CHAIRS[i] < 0 ? 4 : -4);
      const tl = gsap.timeline({ repeat: -1 });
      tl.to(".fr-swing__stripes", { x: -60, duration: 0.9, ease: "none", repeat: 9 }, 0)
        .to(chairs, { rotation: out(35), transformOrigin: "50% 0%", duration: 2.6, ease: "power2.inOut" }, 0)
        .to(chairs, { rotation: (i: number) => out(35)(i) + (i % 2 ? 4 : -4), duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 5 }, 2.6)
        .to(chairs, { rotation: 0, duration: 2.2, ease: "power2.inOut" }, 6.2)
        .to(".fr-swing__top", { rotation: 4, svgOrigin: "200 70", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 5 }, 0);
      return tl;
    },
    still,
    mode === "map",
  );

  const clip = `fr-swing-clip-${mode}`;
  return (
    <svg ref={ref} className="fr-art fr-swing" viewBox={VB} aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d="M 200 30 L 312 78 L 88 78 Z" />
        </clipPath>
      </defs>
      <g className="fr-art__steel">
        <line x1="200" y1="70" x2="200" y2="300" />
        <line x1="168" y1="300" x2="200" y2="240" />
        <line x1="232" y1="300" x2="200" y2="240" />
      </g>
      <g className="fr-swing__top">
        <g clipPath={`url(#${clip})`}>
          <rect x="80" y="26" width="240" height="56" className="fr-art__cream" />
          <g className="fr-swing__stripes">
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={60 + i * 30} y="26" width="15" height="56" className="fr-art__red" transform="skewX(-20)" />
            ))}
          </g>
        </g>
        <rect x={200 - RIM - 6} y="76" width={RIM * 2 + 12} height="10" rx="5" className="fr-art__teal" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} className="fr-art__bulb" cx={200 - RIM + i * (RIM / 4)} cy="81" r="3" />
        ))}
        {CHAIRS.map((x, i) => (
          <g key={i} className="fr-swing__chair" transform={still ? `rotate(${x < 0 ? 30 : -30} ${200 + x} 86)` : undefined}>
            <line className="fr-art__steel fr-art__thin" x1={200 + x} y1="86" x2={200 + x} y2={86 + CHAIN} />
            <Fig pose="sitCheer" x={200 + x - 4} y={86 + CHAIN} s={0.26} color={colorOf(i + 2)} flip={x < 0} />
            <rect x={200 + x - 12} y={86 + CHAIN} width="24" height="6" rx="3" className="fr-art__bulbfill" />
          </g>
        ))}
      </g>
    </svg>
  );
}
