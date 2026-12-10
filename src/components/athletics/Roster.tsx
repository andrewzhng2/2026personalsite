"use client";

import { useRef, useState, type CSSProperties } from "react";
import { QUARTERS, ROSTER } from "@/data/athletics";
import { gsap, useGSAP } from "@/lib/gsap";
import QHead from "./QHead";
import Reel from "./Reel";
import SportTakeover from "./SportTakeover";

const JERSEY = "M60 0 Q100 30 140 0 L170 10 Q166 62 196 80 L192 240 H8 L4 80 Q34 62 30 10Z";

/** Q4: the bench. Seven jerseys on a rail; each opens into its sport's world. */
export default function Roster() {
  const ref = useRef<HTMLElement>(null);
  const jerseys = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const trig = { trigger: ".ax-rack", start: "top 75%", once: true };
      gsap
        .timeline({ scrollTrigger: trig })
        .from(".ax-q4 .ax-qhead .ch", { yPercent: 110, duration: 0.8, ease: "expo.out", stagger: 0.04 }, 0)
        .from(
          ".ax-jersey",
          { y: -140, opacity: 0, rotation: () => gsap.utils.random(-25, 25), duration: 1.1, ease: "elastic.out(1, 0.45)", stagger: 0.08, clearProps: "transform,opacity" },
          0.1,
        );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="q4" className="ax-q ax-q4" aria-labelledby="q4-title">
      <QHead id="q4-title" n={4} title="The Bench" kicker="Everything else" className="ax-qhead--light" />
      <p className="ax-q4__lede">Seven more sports on the bench. Pick a jersey.</p>

      <div className="ax-rack">
        <span className="ax-rack__rail" aria-hidden />
        <ul className="ax-rack__row">
          {ROSTER.map((s, i) => (
            <li key={s.id} className="ax-rack__slot">
              <span className="ax-rack__hook" aria-hidden />
              <button
                ref={(el) => {
                  jerseys.current[i] = el;
                }}
                type="button"
                className="ax-jersey"
                style={{ "--jc": s.color, "--ji": s.ink } as CSSProperties}
                onClick={() => setOpen(i)}
                aria-label={`${s.name}: open`}
                data-cursor="Open"
                data-cursor-color={s.color}
                data-cursor-ink={s.ink}
              >
                <svg className="ax-jersey__shape" viewBox="0 0 200 240" aria-hidden>
                  <path d={JERSEY} />
                  <path className="ax-jersey__trim" d="M60 0 Q100 30 140 0 M30 10 Q34 62 4 80 M170 10 Q166 62 196 80" />
                </svg>
                <span className="ax-jersey__name" aria-hidden>
                  {s.name}
                </span>
                <span className="ax-jersey__num" aria-hidden>
                  {s.number}
                </span>
              </button>
              <p className="ax-jersey__tag">{s.tagline}</p>
            </li>
          ))}
        </ul>
      </div>

      <Reel quarter={QUARTERS[3]} n={4} />

      {open !== null && <SportTakeover index={open} jersey={(i) => jerseys.current[i]} onNav={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
