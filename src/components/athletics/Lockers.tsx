"use client";

import { useState, type CSSProperties } from "react";
import { HOOPS, favPhoto, type Favourite } from "@/data/athletics";
import { Still } from "@/components/ui/Media";

/** Four lockers, one favourite behind each door. One opens at a time. */
export default function Lockers() {
  const [open, setOpen] = useState<Favourite["id"] | null>(null);

  return (
    <div className="ax-lockers">
      <h3 className="ax-sub">The locker room</h3>
      <ul className="ax-lockers__row">
        {HOOPS.favourites.map((f, i) => {
          const isOpen = open === f.id;
          return (
            <li
              key={f.id}
              className="ax-locker"
              data-open={isOpen ? "" : undefined}
              style={{ "--lc": f.color, "--li": f.ink } as CSSProperties}
            >
              <div className="ax-locker__inside" id={`locker-${f.id}`} onClick={() => setOpen(null)}>
                <span className="ax-locker__photo">
                  <Still slug="athletics" file={favPhoto(f.id)} alt={f.value} sizes="(max-width: 760px) 44vw, 22vw" />
                </span>
                <span className="ax-locker__label">Favourite {f.label}</span>
                <span className="ax-locker__value">{f.value}</span>
                <span className="ax-locker__why">{f.why}</span>
              </div>
              <button
                type="button"
                className="ax-locker__door"
                aria-expanded={isOpen}
                aria-controls={`locker-${f.id}`}
                aria-label={`Favourite ${f.label}${isOpen ? `: ${f.value}. Close the locker` : ". Open the locker"}`}
                onClick={() => setOpen(isOpen ? null : f.id)}
                data-cursor={isOpen ? "Close" : "Open"}
                data-cursor-color="#FFD21F"
                data-cursor-ink="#141100"
              >
                <span className="ax-locker__vents" aria-hidden />
                <span className="ax-locker__plate" aria-hidden>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  {f.label}
                </span>
                <span className="ax-locker__handle" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
