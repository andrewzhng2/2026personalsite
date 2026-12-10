"use client";

import { useState, type CSSProperties } from "react";
import { WALL } from "@/data/friends";
import { useNarrow } from "@/lib/hooks";
import { Still } from "@/components/ui/Media";

/** The string is a quadratic sag: y(t) = END + DIP·t(1−t), in px. */
const END = 4;
const DIP = 112;
const sag = (t: number) => Math.round(END + DIP * t * (1 - t));
const BULBS = 15;

/**
 * Photos pegged to strings of fairy lights: three strings of six, or six
 * of three on a phone. Each photo flips to a note on the back.
 */
export default function PhotoWall() {
  const narrow = useNarrow();
  const perRow = narrow ? 3 : 6;
  const rows = Array.from({ length: WALL.length / perRow }, (_, r) => WALL.slice(r * perRow, (r + 1) * perRow));
  const [flipped, setFlipped] = useState<ReadonlySet<number>>(new Set());
  const flip = (i: number) =>
    setFlipped((s) => {
      const next = new Set(s);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <div className="fr-wall">
      <p className="fr-wall__hint">Tap a photo to read the back.</p>
      {rows.map((row, r) => (
        <div key={r} className="fr-wall__row">
          <svg className="fr-wall__string" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden>
            <path d={`M 0 ${END} Q 50 ${END + DIP / 2} 100 ${END}`} />
          </svg>
          {Array.from({ length: BULBS }, (_, b) => {
            const t = (b + 0.5) / BULBS;
            return <span key={b} className="fr-wall__bulb" style={{ left: `${t * 100}%`, top: sag(t), animationDelay: `${((b * 7 + r * 3) % 11) * 0.31}s` } as CSSProperties} aria-hidden />;
          })}
          <ul className="fr-wall__photos" role="list">
            {row.map((p, c) => {
              const i = r * perRow + c;
              const t = (c + 0.5) / perRow;
              return (
                <li key={p.file} style={{ "--dy": `${sag(t)}px`, "--d": `${((i * 5) % 7) * -0.6}s` } as CSSProperties}>
                  <span className="fr-wall__pin" aria-hidden />
                  <button type="button" className="fr-photo" aria-pressed={flipped.has(i)} onClick={() => flip(i)}>
                    <span className="fr-photo__inner">
                      <span className="fr-photo__face fr-photo__front">
                        <span className="fr-photo__img">
                          <Still slug="friends" file={p.file} alt={`${p.caption} (${p.date})`} sizes={narrow ? "30vw" : "16vw"} />
                        </span>
                      </span>
                      <span className="fr-photo__face fr-photo__back" aria-hidden>
                        <span className="fr-photo__caption">{p.caption}</span>
                        <span className="fr-photo__date">{p.date}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
