"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Still } from "@/components/ui/Media";
import SceneFrame, { type SceneProps } from "./SceneFrame";

// Placeholder numbers: swap for real ones.
const ARCHES = [
  { file: "01.jpg", k: "Sleep", v: "8h", note: "no more, no less, but a requirement" },
  { file: "02.jpg", k: "Mind", v: "15 min", note: "reflect or think nothing" },
  { file: "03.jpg", k: "Diet", v: "Whole Foods", note: "food is fuel, garbage in = garbage out" },
];

/** Health: slow and organic. Everything moves at the pace of a breath. */
export default function HealthScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const words = gsap.utils.toArray<HTMLElement>(".health__breath span");

      gsap
        .timeline({ delay: 0.15 })
        .from(".health__title .ch-line", { yPercent: 105, duration: 1.8, ease: "expo.out", stagger: 0.12 })
        .from(".health__line", { opacity: 0, y: 20, duration: 1.4, ease: "power2.out" }, "<0.5")
        .from(".arch", { yPercent: 40, opacity: 0, duration: 1.8, ease: "power3.out", stagger: 0.18 }, 0.1)
        .from(".arch__img", { scale: 1.25, duration: 2.6, ease: "power2.out", stagger: 0.18 }, 0.1)
        .from(".health__orb", { scale: 0.5, opacity: 0, duration: 2.4, ease: "power2.out" }, 0);

      // Four seconds in, four seconds out.
      gsap
        .timeline({ repeat: -1, delay: 0.4 })
        .set(words[0], { opacity: 1 })
        .set(words[1], { opacity: 0 })
        .to(".health__orb", { scale: 1.12, duration: 4, ease: "sine.inOut" })
        .to(words[0], { opacity: 0, duration: 0.6 }, "-=0.6")
        .to(words[1], { opacity: 1, duration: 0.6 })
        .to(".health__orb", { scale: 0.86, duration: 4, ease: "sine.inOut" }, "<")
        .to(words[1], { opacity: 0, duration: 0.6 }, "-=0.6")
        .to(words[0], { opacity: 1, duration: 0.6 });

      gsap.to(".health__leaf", {
        y: "random(-30, 30)",
        x: "random(-20, 20)",
        rotation: "random(-25, 25)",
        duration: "random(5, 8)",
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        repeatRefresh: true,
      });
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="health" standalone={standalone}>
      <div className="health__bg" aria-hidden />
      <div className="health__orb" aria-hidden>
        <span className="health__breath">
          <span>breathe in</span>
          <span>breathe out</span>
        </span>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`health__leaf health__leaf--${i}`} aria-hidden />
      ))}

      <div className="health__copy">
        <h2 className="health__title">
          <span className="ch-mask">
            <span className="ch-line">Health</span>
          </span>
        </h2>
        <p className="health__line">is my Wealth.</p>
      </div>

      <div className="health__arches">
        {ARCHES.map((a) => (
          <figure key={a.k} className="arch">
            <div className="arch__frame">
              <div className="arch__img">
                <Still slug="health" file={a.file} sizes="(max-width: 700px) 30vw, 16vw" />
              </div>
            </div>
            <figcaption>
              <span className="arch__k">{a.k}</span>
              <span className="arch__v">{a.v}</span>
              <span className="arch__note">{a.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </SceneFrame>
  );
}
