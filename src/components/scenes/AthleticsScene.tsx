"use client";

import { useRef, useState, type PointerEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Still } from "@/components/ui/Media";
import SceneFrame, { type SceneProps } from "./SceneFrame";
import { CLIMB, HOOPS, LIFT } from "@/data/athletics";

// Stats come from the athletics page's data, so the two never disagree.
const CARDS = [
  {
    file: "01.jpg",
    sport: "Basketball",
    tag: `${HOOPS.years} yrs`,
    role: "BALLLINNNNN",
    stats: [
      ["Years", String(HOOPS.years)],
      ["Team", HOOPS.favourites[0].value],
      ["Player", HOOPS.favourites[1].value],
      ["Shot", "Turnaround fade"],
    ],
  },
  {
    file: "02.jpg",
    sport: "Climbing",
    tag: CLIMB.boulder.max,
    role: "Boulder / Sport",
    stats: [
      ["Years", String(CLIMB.years)],
      ["Boulder", CLIMB.boulder.max],
      ["Sport", CLIMB.sport.max],
      ["Fav hold", "Pinch"],
    ],
  },
  {
    file: "03.jpg",
    sport: "Lifting",
    tag: "PR",
    role: "Bodybuilding",
    stats: LIFT.prs.slice(0, 3).map((p) => [p.lift, String(p.lb)]).concat([["Years", String(LIFT.years)]]),
  },
];

const CHALK = ["5×5", "V7 ✓", "+3", "rest 90s", "|||| ||", "405!"];

/** Athletics: trading cards dealt onto a gym chalkboard. Hover to tilt, click to flip. */
export default function AthleticsScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState<number | null>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.1 })
        .from(".ath__title .ch", { yPercent: 110, duration: 0.7, ease: "expo.out", stagger: 0.035 }, 0)
        .from(".ath__chalk", { opacity: 0, scale: 0.9, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.4)
        .from(
          ".tcard",
          { y: "60vh", rotation: (i: number) => [-28, 6, 24][i], duration: 1.1, ease: "back.out(1.1)", stagger: 0.12 },
          0.15,
        )
        .from(".ath__sub", { opacity: 0, duration: 0.8 }, 0.9);
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  // 3D tilt following the pointer.
  const tilt = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el.querySelector(".tcard__tilt"), {
      rotationY: px * 22,
      rotationX: -py * 22,
      duration: 0.5,
      ease: "power3.out",
      overwrite: "auto",
    });
    el.style.setProperty("--sx", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--sy", `${(py + 0.5) * 100}%`);
  };
  const untilt = (e: PointerEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget.querySelector(".tcard__tilt"), {
      rotationY: 0,
      rotationX: 0,
      duration: 0.9,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
    });
  };

  return (
    <SceneFrame ref={ref} slug="athletics" standalone={standalone}>
      <svg className="ath__filters" aria-hidden width="0" height="0">
        <filter id="chalk-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
        </filter>
      </svg>
      <div className="ath__board" aria-hidden />
      {CHALK.map((c, i) => (
        <span key={c} className={`ath__chalk ath__chalk--${i}`} aria-hidden>
          {c}
        </span>
      ))}

      <h2 className="ath__title" aria-label="Athletics">
        {Array.from("ATHLETICS").map((c, i) => (
          <span key={i} className="ch-mask">
            <span className="ch" aria-hidden>
              {c}
            </span>
          </span>
        ))}
      </h2>
      <p className="ath__sub">Hoops · Walls · Iron — click a card</p>

      <div className="ath__deck">
        {CARDS.map((c, i) => (
          <button
            key={c.sport}
            type="button"
            className={`tcard ${flipped === i ? "is-flipped" : ""}`}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            onClick={() => setFlipped(flipped === i ? null : i)}
            aria-pressed={flipped === i}
            aria-label={`${c.sport} card, ${flipped === i ? "showing stats" : "show stats"}`}
            data-cursor={flipped === i ? "Back" : "Flip"}
            data-cursor-color="#FFD21F"
            data-cursor-ink="#141100"
          >
            <span className="tcard__tilt">
              <span className="tcard__flip">
                <span className="tcard__face tcard__front">
                  <span className="tcard__photo">
                    <Still slug="athletics" file={c.file} sizes="(max-width: 700px) 40vw, 20vw" />
                  </span>
                  <span className="tcard__tag">{c.tag}</span>
                  <span className="tcard__name">{c.sport}</span>
                  <span className="tcard__role">{c.role}</span>
                  <span className="tcard__shine" aria-hidden />
                </span>
                <span className="tcard__face tcard__back">
                  <span className="tcard__back-title">{c.sport}</span>
                  <span className="tcard__stats">
                    {c.stats.map(([k, v]) => (
                      <span key={k} className="tcard__stat">
                        <span>{k}</span>
                        <b>{v}</b>
                      </span>
                    ))}
                  </span>
                  <span className="tcard__back-foot">AZ · Series 2026</span>
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </SceneFrame>
  );
}
