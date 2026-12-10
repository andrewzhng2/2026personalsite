"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { useLoop } from "../useLoop";
import { Rider } from "./Rider";
import { VB, type RideProps } from "./types";

const TOP = 70;
const BOTTOM = 250;

/** The drop tower: a slow climb, a held breath, then straight down. */
export default function Drop({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const car = ref.current!.querySelector(".fr-drop__car")!;
      const cheer = (on: boolean) => () => car.classList.toggle("is-cheer", on);
      return gsap
        .timeline({ repeat: -1, repeatDelay: 0.8 })
        .set(car, { y: 0 })
        .to(car, { y: TOP - BOTTOM, duration: 3, ease: "power1.inOut" })
        .to(car, { y: TOP - BOTTOM + 3, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" })
        .call(cheer(true))
        .to(car, { y: 0, duration: 0.42, ease: "expo.in" })
        .to(car, { y: -16, duration: 0.22, ease: "power2.out" })
        .to(car, { y: 0, duration: 0.3, ease: "bounce.out" })
        .call(cheer(false), [], "+=0.4");
    },
    still,
    mode === "map",
  );

  return (
    <svg ref={ref} className="fr-art fr-drop" viewBox={VB} aria-hidden>
      <g className="fr-art__steel fr-art__thin">
        <line x1="150" y1="300" x2="190" y2="200" />
        <line x1="250" y1="300" x2="210" y2="200" />
      </g>
      <rect x="188" y="30" width="24" height="270" className="fr-art__plum" />
      <rect x="194" y="30" width="12" height="270" className="fr-art__red" />
      <rect x="176" y="18" width="48" height="16" rx="3" className="fr-art__cream" />
      <text x="200" y="14" textAnchor="middle" className="fr-art__label">
        DROP
      </text>
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} className="fr-art__bulb fr-drop__bulb" cx="200" cy={46 + i * 24} r="3" style={{ animationDelay: `${i * 0.1}s` }} />
      ))}
      <g className={`fr-drop__car${still ? " is-cheer" : ""}`} transform={still ? `translate(0 ${TOP - BOTTOM})` : undefined}>
        <g transform={`translate(0 ${BOTTOM})`}>
          <Rider x={150} y={0} s={0.3} color={colorOf(0)} flip />
          <Rider x={250} y={0} s={0.3} color={colorOf(3)} />
          <Rider x={124} y={0} s={0.3} color={colorOf(5)} flip />
          <Rider x={276} y={0} s={0.3} color={colorOf(1)} />
          <rect x="108" y="0" width="184" height="12" rx="6" className="fr-art__teal" />
          <rect x="180" y="-10" width="40" height="30" rx="5" className="fr-art__cream" />
        </g>
      </g>
    </svg>
  );
}
