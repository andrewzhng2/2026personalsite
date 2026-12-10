"use client";

import type { Ride, Zone as ZoneData } from "@/data/friends";
import { useReducedMotion } from "@/lib/hooks";
import { RIDE_COMPONENTS } from "./rides";

/** A marquee sign: the pun name in lights, the activity underneath. */
function Sign({ ride }: { ride: Ride }) {
  return (
    <span className="fr-sign">
      <span className="fr-sign__name">{ride.name}</span>
      <span className="fr-sign__activity">{ride.activity}</span>
    </span>
  );
}

/** One zone of the park: its title, then its four attractions in a row. */
export default function Zone({
  zone,
  rides,
  onOpen,
  children,
  foreground,
}: {
  zone: ZoneData;
  rides: { ride: Ride; index: number }[];
  onOpen: (index: number) => void;
  /** Scenery behind the rides (hill, ground, crowd). */
  children?: React.ReactNode;
  /** In front of the rides (the crowd). */
  foreground?: React.ReactNode;
}) {
  const still = useReducedMotion();

  return (
    <section id={`fr-${zone.id}`} className={`fr-zone fr-zone--${zone.id}`} aria-labelledby={`fr-${zone.id}-h`}>
      <h2 id={`fr-${zone.id}-h`} className="fr-zone__title">
        {zone.label}
      </h2>
      <p className="fr-zone__blurb">{zone.blurb}</p>
      <div className="fr-zone__scenery" aria-hidden>
        {children}
      </div>
      <ul className="fr-zone__rides" role="list">
        {rides.map(({ ride, index }) => {
          const Art = RIDE_COMPONENTS[ride.kind];
          return (
            <li key={ride.id}>
              <button type="button" className="fr-ride" data-ride={ride.id} aria-label={`${ride.name}: ${ride.activity}`} onClick={() => onOpen(index)}>
                <span className="fr-ride__art">
                  <Art mode="map" still={still} />
                </span>
                <Sign ride={ride} />
              </button>
            </li>
          );
        })}
      </ul>
      {foreground}
    </section>
  );
}
