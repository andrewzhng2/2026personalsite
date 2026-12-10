"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { Hammer, StrongmanStage, TOWER } from "../rides/Strongman";
import { VB } from "../rides/types";
import { meterAt, strongmanHeight } from "./logic";

const TRAVEL = TOWER.bottom - TOWER.top;

/** Swing the hammer: stop the needle as high as you can, ring the bell. */
export default function StrongmanGame({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const needle = useRef<HTMLSpanElement>(null);
  const t0 = useRef(0);
  const power = useRef(0);
  const [swinging, setSwinging] = useState(false);
  const [tally, setTally] = useState({ swings: 0, dings: 0 });
  const [last, setLast] = useState<string>("");
  // Tweens started by clicks die with the game.
  useGSAP(() => () => void gsap.killTweensOf(ref.current?.querySelectorAll("*") ?? []), { scope: ref });

  // The needle sweeps up and down until you swing.
  useEffect(() => {
    if (swinging) return;
    let raf = 0;
    t0.current = performance.now();
    const tick = (now: number) => {
      power.current = meterAt((now - t0.current) / 1000);
      if (needle.current) needle.current.style.bottom = `${power.current * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [swinging]);

  const swing = () => {
    if (swinging) return;
    setSwinging(true);
    const { height, ding } = strongmanHeight(power.current);
    const done = () => {
      setTally((t) => ({ swings: t.swings + 1, dings: t.dings + (ding ? 1 : 0) }));
      setLast(ding ? "DING!" : height > 0.6 ? "So close!" : "Swing harder!");
      gsap.delayedCall(still ? 0.6 : 1.2, () => setSwinging(false));
    };
    const puck = ref.current!.querySelector(".fr-strong__puck")!;
    const bell = ref.current!.querySelector(".fr-strong__bell")!;
    const body = ref.current!.querySelector(".fr-sg__swinger")!;
    if (still) {
      gsap.set(puck, { y: -TRAVEL * height });
      done();
      gsap.delayedCall(1.2, () => gsap.set(puck, { y: 0 }));
      return;
    }
    const tl = gsap.timeline({ onComplete: () => void gsap.to(puck, { y: 0, duration: 0.7, ease: "bounce.out" }) });
    tl.to(body, { rotation: -18, svgOrigin: "170 300", duration: 0.32, ease: "power2.out" })
      .to(body, { rotation: 26, duration: 0.16, ease: "power3.in" })
      .to(puck, { y: -TRAVEL * height, duration: 0.3 + height * 0.35, ease: "power2.out" })
      .add(() => done(), "<0.2")
      .to(body, { rotation: 0, duration: 0.5, ease: "power2.inOut" }, "<");
    if (ding) {
      tl.to(bell, { rotation: 20, svgOrigin: `${TOWER.x} ${TOWER.top - 28}`, duration: 0.07, yoyo: true, repeat: 7 }, ">-0.5").fromTo(
        ".fr-sg__pop",
        { scale: 0.3, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(3)" },
        "<",
      );
    }
    tl.to({}, { duration: 0.4 });
  };

  return (
    <div ref={ref} className="fr-game fr-sg">
      <svg className="fr-game__svg" viewBox={VB} aria-hidden>
        <StrongmanStage />
        <g className="fr-sg__swinger">
          <Fig pose="swing" x={170} y={300} s={0.62} color={colorOf(3)}>
            <Hammer />
          </Fig>
        </g>
      </svg>
      <div className="fr-sg__meter" aria-hidden>
        <span className="fr-sg__zone" />
        <span ref={needle} className="fr-sg__needle" />
      </div>
      <button type="button" className="fr-game__btn fr-sg__go" onClick={swing} aria-disabled={swinging}>
        Swing!
      </button>
      <p className="fr-game__tally" aria-live="polite">
        <span className="fr-sg__pop" data-show={last === "DING!" || undefined}>
          {last}
        </span>
        Bells: {tally.dings}/{tally.swings}
      </p>
    </div>
  );
}
