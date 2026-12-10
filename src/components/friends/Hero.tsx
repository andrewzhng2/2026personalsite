"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { useFireworks } from "./Fireworks";
import { r2 } from "./rides/types";

const WORD = "FRIENDS";

/** Bulbs along the distant skyline: [x, y] in the 1600 × 240 viewBox. */
const BULBS: [number, number][] = [
  [262, 92], [300, 60], [338, 92], [300, 124], [273, 70], [327, 70], [273, 114], [327, 114],
  [610, 150], [650, 112], [700, 96], [750, 112], [790, 150],
  [1048, 60], [1048, 100], [1048, 140], [1360, 150], [1400, 132], [1440, 150],
];

/** The opening: fireworks burst over a sunset and their sparks settle into FRIENDS. */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const fireworks = useFireworks();

  useGSAP(
    () => {
      if (still) return;
      const title = ref.current?.querySelector<HTMLElement>(".fr-hero__title");
      const chars = gsap.utils.toArray<HTMLElement>(".fr-hero__word .ch", ref.current);
      if (!title) return;
      gsap.set([title, ".fr-hero__kicker", ".fr-hero__smoke"], { opacity: 0 });

      const reveal = (quick: boolean) =>
        gsap
          .timeline()
          .to(title, { opacity: 1, duration: quick ? 0.4 : 0.9, ease: "power2.out" })
          .from(title, { scale: 0.96, duration: 1.2, ease: "expo.out" }, 0)
          .to(".fr-hero__kicker", { opacity: 1, duration: 0.8, ease: "power2.out" }, 0.3)
          .to(".fr-hero__smoke", { opacity: 1, duration: 2.4, ease: "power1.out" }, 0);

      // Wait for the colour wipe to lift and for Bowlby to load, then light the fuse.
      let cancelled = false;
      const start = gsap.delayedCall(1.2, () => {
        document.fonts.ready.then(() => {
          if (cancelled) return;
          const onScreen = (ref.current?.getBoundingClientRect().bottom ?? 0) > innerHeight * 0.4;
          if (!onScreen) return void reveal(true);
          fireworks.spell(chars).then(() => {
            if (!cancelled) reveal(false);
          });
        });
      });
      return () => {
        cancelled = true;
        start.kill();
      };
    },
    { scope: ref, dependencies: [still], revertOnUpdate: true },
  );

  return (
    <section ref={ref} id="fr-hero" className="fr-hero" aria-labelledby="fr-hero-h">
      {still && (
        <svg className="fr-hero__burst" viewBox="-100 -100 200 200" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <line key={i} x1={r2(Math.cos(a) * 18)} y1={r2(Math.sin(a) * 18)} x2={r2(Math.cos(a) * (i % 2 ? 70 : 92))} y2={r2(Math.sin(a) * (i % 2 ? 70 : 92))} />;
          })}
        </svg>
      )}

      <h2 id="fr-hero-h" className="fr-hero__title" aria-label="Friends">
        <span className="fr-hero__shadow" aria-hidden>
          {WORD}
        </span>
        <span className="fr-hero__word" aria-hidden>
          {Array.from(WORD).map((c, i) => (
            <span key={i} className="ch">
              {c}
            </span>
          ))}
        </span>
      </h2>
      <p className="fr-hero__kicker">
        <span>AZ&rsquo;s Funland</span>
        <span aria-hidden>★</span>
        <span>Community is Key</span>
      </p>

      <svg className="fr-hero__skyline" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <g className="fr-hero__far">
          {/* Ferris wheel */}
          <circle cx="300" cy="92" r="64" fill="none" strokeWidth="6" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1="300" y1="92" x2={r2(300 + Math.cos(a) * 64)} y2={r2(92 + Math.sin(a) * 64)} strokeWidth="3" />;
          })}
          <path d="M300 92 L250 240 M300 92 L350 240" strokeWidth="8" fill="none" />
          {/* Coaster */}
          <path d="M440 240 L440 190 Q520 60 600 150 Q650 210 700 96 Q750 10 800 150 Q830 220 900 200 L900 240 Z" />
          {/* Tents */}
          <path d="M940 240 L1000 168 L1060 240 Z M1000 168 L1000 150" />
          <path d="M1180 240 L1230 180 L1280 240 Z" />
          {/* Drop tower */}
          <rect x="1040" y="40" width="16" height="200" />
          <rect x="1030" y="30" width="36" height="14" />
          {/* Carousel */}
          <path d="M1330 240 L1330 160 L1400 122 L1470 160 L1470 240 Z" />
          <rect x="0" y="226" width="1600" height="14" />
        </g>
        <g className="fr-hero__bulbs">
          {BULBS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.2" style={{ animationDelay: `${(i % 6) * 0.35}s` }} />
          ))}
        </g>
      </svg>
      <div className="fr-hero__smoke" aria-hidden>
        <i />
        <i />
        <i />
      </div>
    </section>
  );
}
