"use client";

import { useRef, useState, type MouseEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { colorOf } from "@/data/friends";
import { Fig } from "../Fig";
import { PLANK_Y, TARGET } from "../rides/Dunk";
import { VB } from "../rides/types";
import { dunkHit, throwAim } from "./logic";

const FROM = { x: 420, y: 330 };
const COLOR = colorOf(7);

/** Throw at the target. Hit it and down they go. */
export default function DunkTankGame({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [throws, setThrows] = useState(0);
  const [dunks, setDunks] = useState(0);
  const [last, setLast] = useState("");
  useGSAP(
    () => {
      if (!still) gsap.fromTo(".fr-dt__sitter", { rotation: -4 }, { rotation: 4, svgOrigin: `130 ${PLANK_Y}`, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
      return () => void gsap.killTweensOf(ref.current?.querySelectorAll("*") ?? []);
    },
    { scope: ref, dependencies: [still], revertOnUpdate: true },
  );

  const fire = (e: MouseEvent<HTMLButtonElement>) => {
    if (busy.current) return;
    busy.current = true;
    const frame = ref.current!.getBoundingClientRect();
    const keyboard = e.detail === 0;
    const ax = keyboard ? TARGET.x : ((e.clientX - frame.left) / frame.width) * 400;
    const ay = keyboard ? TARGET.y : ((e.clientY - frame.top) / frame.height) * 320;
    const { dx, dy } = throwAim();
    const lx = ax + dx * TARGET.r;
    const ly = ay + dy * TARGET.r;
    const hit = dunkHit((lx - TARGET.x) / TARGET.r, (ly - TARGET.y) / TARGET.r, 1);

    const finish = () => {
      setThrows((n) => n + 1);
      if (hit) setDunks((n) => n + 1);
      setLast(hit ? "SPLASH!" : "Missed!");
    };
    const ball = ref.current!.querySelector(".fr-dt__ball")!;
    const sitter = ref.current!.querySelector(".fr-dt__sitter")!;
    const faller = ref.current!.querySelector(".fr-dt__faller")!;
    const splash = ref.current!.querySelectorAll(".fr-dt__splash circle");
    if (still) {
      finish();
      busy.current = false;
      return;
    }
    const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });
    tl.set(ball, { x: FROM.x, y: FROM.y, opacity: 1 })
      .to(ball, { x: lx, duration: 0.5, ease: "none" })
      .to(ball, { y: Math.min(ly, FROM.y) - 50, duration: 0.25, ease: "power2.out" }, "<")
      .to(ball, { y: ly, duration: 0.25, ease: "power2.in" }, ">")
      .add(finish);
    if (hit) {
      tl.to(".fr-dt__target", { scale: 1.15, svgOrigin: `${TARGET.x} ${TARGET.y}`, duration: 0.1, yoyo: true, repeat: 1 })
        .to(ball, { y: 300, x: lx + 20, duration: 0.4, ease: "power2.in" }, "<")
        .set(sitter, { opacity: 0 }, "<")
        .fromTo(faller, { opacity: 1, y: 0 }, { y: 92, duration: 0.42, ease: "power2.in" }, "<")
        .fromTo(splash, { scale: 0.2, opacity: 1, transformOrigin: "50% 50%" }, { scale: 1.6, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out" })
        .set(ball, { opacity: 0 }, "<")
        .to(faller, { y: 40, duration: 0.5, ease: "sine.inOut" }, "+=0.4")
        .set(faller, { opacity: 0 })
        .set(sitter, { opacity: 1 });
    } else {
      tl.to(ball, { x: lx + 40, y: 300, duration: 0.45, ease: "power1.in" }).set(ball, { opacity: 0 });
    }
  };

  return (
    <div ref={ref} className="fr-game fr-dt">
      <svg className="fr-game__svg" viewBox={VB} aria-hidden>
        <g className="fr-dt__target">
          <circle cx={TARGET.x} cy={TARGET.y} r={TARGET.r} fill="transparent" />
        </g>
        <g className="fr-dt__sitter">
          <Fig pose="plank" x={130} y={PLANK_Y} s={0.72} color={COLOR} />
        </g>
        <g className="fr-dt__faller" opacity="0">
          <Fig pose="fall" x={130} y={PLANK_Y} s={0.72} color={COLOR} />
        </g>
        <g className="fr-dt__splash">
          {[-30, 0, 30].map((dx) => (
            <circle key={dx} cx={130 + dx} cy={206} r={18} fill="none" stroke="var(--cream)" strokeWidth="3" opacity="0" />
          ))}
        </g>
        <circle className="fr-dt__ball" cx="0" cy="0" r="9" fill="var(--cream)" stroke="var(--red)" strokeWidth="2" opacity="0" />
      </svg>
      <button type="button" className="fr-game__hit fr-dt__aim" onClick={fire} aria-label="Throw a ball at the target" />
      <p className="fr-game__tally" aria-live="polite">
        <span className="fr-game__last">{last}</span>
        Dunks: {dunks}/{throws}
      </p>
    </div>
  );
}
