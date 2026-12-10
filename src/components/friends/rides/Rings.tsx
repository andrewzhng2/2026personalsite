"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useLoop } from "../useLoop";
import { Booth } from "./Booth";
import { VB, type RideProps } from "./types";

/** Bottle necks: [x, y of the neck top]. Three shelves. */
export const BOTTLES: [number, number][] = [
  [100, 134], [150, 134], [200, 134], [250, 134], [300, 134],
  [125, 172], [175, 172], [225, 172], [275, 172],
  [100, 210], [150, 210], [200, 210], [250, 210], [300, 210],
];

export function Bottle({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 3} y={y} width="6" height="10" className="fr-art__teal" />
      <path d={`M ${x - 3} ${y + 10} Q ${x - 9} ${y + 12} ${x - 9} ${y + 20} L ${x - 9} ${y + 30} L ${x + 9} ${y + 30} L ${x + 9} ${y + 20} Q ${x + 9} ${y + 12} ${x + 3} ${y + 10} Z`} className="fr-art__teal" />
      <rect x={x - 9} y={y + 18} width="18" height="5" className="fr-art__cream" opacity="0.6" />
    </g>
  );
}

export function RingsStage() {
  return (
    <>
      {[168, 206, 244].map((y) => (
        <rect key={y} x="70" y={y - 4} width="260" height="6" className="fr-art__plum" />
      ))}
      {BOTTLES.map(([x, y], i) => (
        <Bottle key={i} x={x} y={y} />
      ))}
    </>
  );
}

/** Ring toss: rows of bottles, a ring arcing in every so often. */
export default function Rings({ mode, still = false }: RideProps) {
  const ref = useRef<SVGSVGElement>(null);

  useLoop(
    ref,
    () => {
      const ring = ref.current!.querySelector(".fr-rings__ring")!;
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
      // Lands on the middle bottle, then a toss that bounces off.
      const [tx, ty] = BOTTLES[7];
      tl.set(ring, { x: 200, y: 330, opacity: 1, scale: 1.4, transformOrigin: "50% 50%" })
        .to(ring, { x: tx, duration: 0.8, ease: "none" })
        .to(ring, { y: ty - 60, duration: 0.4, ease: "power2.out" }, "<")
        .to(ring, { y: ty + 4, duration: 0.4, ease: "power2.in" }, ">")
        .to(ring, { scale: 1, duration: 0.8 }, "<-0.4")
        .to(ring, { y: ty + 8, duration: 0.12, yoyo: true, repeat: 1 })
        .to(ring, { opacity: 0, duration: 0.3 }, "+=1")
        .set(ring, { x: 200, y: 330, opacity: 1, scale: 1.4 })
        .to(ring, { x: 160, duration: 0.8, ease: "none" })
        .to(ring, { y: 120, duration: 0.4, ease: "power2.out" }, "<")
        .to(ring, { y: 170, duration: 0.4, ease: "power2.in" }, ">")
        .to(ring, { x: 120, y: 300, rotation: -200, duration: 0.6, ease: "power1.in" })
        .set(ring, { opacity: 0 });
      return tl;
    },
    still || mode === "world",
  );

  return (
    <svg ref={ref} className="fr-art fr-rings" viewBox={VB} aria-hidden>
      <Booth label="RING TOSS">
        <RingsStage />
      </Booth>
      {mode === "map" && <ellipse className="fr-rings__ring" cx="0" cy="0" rx="13" ry="5" fill="none" stroke="var(--bulb)" strokeWidth="4" transform={still ? `translate(${BOTTLES[7][0]} ${BOTTLES[7][1] + 4})` : "translate(200 330)"} opacity={still ? 1 : 0} />}
    </svg>
  );
}
