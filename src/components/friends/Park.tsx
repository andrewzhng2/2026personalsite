"use client";

import { RIDES, ZONES } from "@/data/friends";
import { useReducedMotion } from "@/lib/hooks";
import Zone from "./Zone";
import Crowd from "./Crowd";

/** Thrill Hill rises behind the park. */
function Hill() {
  return (
    <svg className="fr-hill" viewBox="0 0 1600 300" preserveAspectRatio="none">
      <path d="M 0 300 L 0 190 Q 200 120 420 140 Q 640 70 860 110 Q 1100 40 1320 120 Q 1480 150 1600 110 L 1600 300 Z" />
    </svg>
  );
}

/** The ground the Big 4 stand on: a dark lot with a painted path. */
function Lot() {
  return <div className="fr-lot" />;
}

/** String lights along the midway. */
function Lights() {
  return (
    <svg className="fr-lights" viewBox="0 0 1600 120" preserveAspectRatio="none">
      <path d="M 0 20 Q 200 90 400 20 Q 600 90 800 20 Q 1000 90 1200 20 Q 1400 90 1600 20" />
      {Array.from({ length: 32 }, (_, i) => {
        const seg = Math.floor(i / 8);
        const t = (i % 8) / 8 + 1 / 16;
        const x = seg * 400 + t * 400;
        const y = 20 + 4 * 70 * t * (1 - t) * 0.9;
        return <circle key={i} cx={x} cy={y + 6} r={5} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />;
      })}
    </svg>
  );
}

const SCENERY = { thrill: <Hill />, big4: <Lot />, midway: <Lights /> };

/** The park: three zones, four attractions each, in RIDES order. */
export default function Park({ onOpen }: { onOpen: (index: number) => void }) {
  const still = useReducedMotion();
  return (
    <>
      {ZONES.map((zone) => (
        <Zone key={zone.id} zone={zone} rides={RIDES.map((ride, index) => ({ ride, index })).filter((r) => r.ride.zone === zone.id)} onOpen={onOpen} foreground={zone.id === "midway" ? <Crowd still={still} /> : undefined}>
          {SCENERY[zone.id]}
        </Zone>
      ))}
    </>
  );
}
