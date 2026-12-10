"use client";

import { useState } from "react";
import { DUCK_FACTS, PEOPLE_BY_ID } from "@/data/friends";
import { Duck, POND_Y } from "../rides/Ducks";
import { shuffleDucks } from "./logic";

/** Duck x positions across the channel (viewBox units). */
const XS = [96, 138, 180, 222, 264, 306];

/** Pick a duck, flip it over, win a fact about a friend. */
export default function DuckPondGame({ still }: { still: boolean }) {
  const [facts] = useState(() => shuffleDucks(DUCK_FACTS));
  const [picked, setPicked] = useState<number | null>(null);
  const fact = picked === null ? null : facts[picked];
  const person = fact ? PEOPLE_BY_ID[fact.person] : null;

  return (
    <div className="fr-game fr-dp" data-still={still || undefined}>
      <ul className="fr-dp__ducks" role="list">
        {XS.map((x, i) => (
          <li key={i} style={{ left: `${(x / 400) * 100}%`, top: `${((POND_Y - 30) / 320) * 100}%`, animationDelay: `${i * 0.18}s` }}>
            <button type="button" className="fr-dp__duck" aria-pressed={picked === i} aria-label={`Duck ${i + 1}`} onClick={() => setPicked(picked === i ? null : i)}>
              <span className="fr-dp__face fr-dp__front">
                <svg viewBox="-26 -34 52 40" aria-hidden>
                  <Duck />
                </svg>
              </span>
              <span className="fr-dp__face fr-dp__back" aria-hidden>
                {i + 1}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="fr-dp__prize" aria-live="polite">
        {fact && person ? (
          <p key={picked} className="fr-dp__card">
            <b style={{ color: person.color }}>{person.name}</b> {fact.fact}
          </p>
        ) : (
          <p className="fr-dp__hint">Pick a duck. Every duck wins.</p>
        )}
      </div>
    </div>
  );
}
