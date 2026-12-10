"use client";

import { useRef } from "react";
import { CLIMB } from "@/data/athletics";
import { gsap, useGSAP } from "@/lib/gsap";

const LADDERS = [CLIMB.boulder, CLIMB.sport];
/** Rungs per ladder column. */
const PER_COLUMN = 10;

const chunk = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

/**
 * Every grade, as ladders of ten rungs. Each ladder reads bottom to top,
 * then carries on in the next column to its right. Rungs up to the max fill
 * in, easiest first, as they scroll in.
 */
export default function GradeLadder() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>(".ax-ladder", ref.current).forEach((ladder) => {
        // Columns list their rungs hardest first, so put them back in grade order.
        const done = gsap.utils
          .toArray<HTMLElement>(".ax-rung[data-done]", ladder)
          .sort((a, b) => Number(a.dataset.i) - Number(b.dataset.i))
          .map((rung) => rung.querySelector(".ax-rung__fill"));
        gsap.from(done, {
          scaleX: 0,
          duration: 0.22,
          stagger: 0.06,
          ease: "power1.out",
          scrollTrigger: { trigger: ladder, start: "top 75%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="ax-ladders">
      <h3 className="ax-sub">The grades</h3>
      <div className="ax-ladders__row">
        {LADDERS.map((l) => {
          const top = l.scale.indexOf(l.max);
          return (
            <div key={l.name} className="ax-ladder" role="group" aria-label={`${l.name} grades, max ${l.max}`}>
              <p className="ax-ladder__name">
                {l.name} <span>{l.sub}</span>
              </p>
              <div className="ax-ladder__cols">
                {chunk(l.scale, PER_COLUMN).map((col, c) => (
                  <ol key={c} className="ax-ladder__rungs" reversed start={c * PER_COLUMN + col.length}>
                    {col
                      .map((g, k) => {
                        const i = c * PER_COLUMN + k;
                        const note = l.notes[g];
                        return (
                          <li key={g} className="ax-rung" data-i={i} data-done={i <= top ? "" : undefined} data-max={i === top ? "" : undefined}>
                            {i <= top && <i className="ax-rung__fill" aria-hidden />}
                            <span>
                              {g}
                              {note && <em> ({note})</em>}
                            </span>
                            {i === top && <b className="ax-rung__tag">Max</b>}
                          </li>
                        );
                      })
                      .reverse()}
                  </ol>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
