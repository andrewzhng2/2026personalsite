"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const PLANES = 8;
const TRAINS = 2;

/** Top-down airliner pointing right, centred on 0,0. */
const PLANE =
  "M22 0C22-1.6 20-2.4 17-2.4H-16L-21-7H-23.5L-20-1.6V1.6L-23.5 7H-21L-16 2.4H17C20 2.4 22 1.6 22 0Z" +
  "M5-2.4L-5-19H-9.5L-4-2.4Z M5 2.4L-5 19H-9.5L-4 2.4Z";

const CARS = 4;
const CAR_W = 86;
const TRAIN_W = 74 + CARS * (CAR_W + 4);

function Train() {
  return (
    <svg className="tl__train-svg" viewBox={`0 0 ${TRAIN_W} 34`} width={TRAIN_W} height={34}>
      {Array.from({ length: CARS }, (_, i) => {
        const x = i * (CAR_W + 4);
        return (
          <g key={i} transform={`translate(${x} 4)`}>
            <rect className="tl__car" width={CAR_W} height={22} rx={3} />
            {[10, 28, 46, 64].map((wx) => (
              <rect key={wx} className="tl__window" x={wx} y={5} width={12} height={7} rx={1.5} />
            ))}
            <circle className="tl__wheel" cx={14} cy={25} r={3.4} />
            <circle className="tl__wheel" cx={CAR_W - 14} cy={25} r={3.4} />
          </g>
        );
      })}
      <g transform={`translate(${CARS * (CAR_W + 4)} 4)`}>
        <path className="tl__car tl__engine" d="M0 0H44C60 0 70 10 74 22H0Z" />
        <rect className="tl__window" x={40} y={4} width={14} height={8} rx={2} />
        <circle className="tl__lamp" cx={71} cy={17} r={1.8} />
        <circle className="tl__wheel" cx={14} cy={25} r={3.4} />
        <circle className="tl__wheel" cx={50} cy={25} r={3.4} />
      </g>
    </svg>
  );
}

/**
 * Planes and trains passing behind the page. A busy burst on arrival (and
 * whenever `burst` changes), then the odd one now and then.
 */
export default function TravelLayer({ burst = 0 }: { burst?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const api = useRef<{ fly: () => void; roll: () => void } | null>(null);

  // Set up the pool and the ambient traffic once.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const planes = gsap.utils.toArray<HTMLElement>(".tl__plane");
      const trains = gsap.utils.toArray<HTMLElement>(".tl__train");
      const track = root.current!.querySelector<HTMLElement>(".tl__track")!;
      const busy = new Set<HTMLElement>();
      let rolling = 0;
      const rnd = gsap.utils.random;

      const fly = () => {
        const el = planes.find((p) => !busy.has(p));
        if (!el) return;
        busy.add(el);
        const w = window.innerWidth;
        const h = window.innerHeight;
        const m = 90;
        // In from one side (or the top), out the far side.
        const ltr = Math.random() < 0.5;
        const sx = ltr ? -m : w + m;
        const ex = ltr ? w + m : -m;
        const from = Math.random() < 0.25 ? { x: rnd(w * 0.1, w * 0.9), y: -m } : { x: sx, y: rnd(h * 0.05, h * 0.75) };
        const to = { x: ex, y: rnd(h * 0.05, h * 0.8) };
        const mid = { x: rnd(w * 0.3, w * 0.7), y: rnd(h * 0.1, h * 0.7) };
        const scale = rnd(0.7, 1.35);
        gsap
          .timeline({ onComplete: () => busy.delete(el) })
          .set(el, { x: from.x, y: from.y, scale, opacity: 0 })
          .to(el, { opacity: rnd(0.45, 0.85), duration: 0.4 }, 0)
          .to(el, { motionPath: { path: [from, mid, to], curviness: 1.3, autoRotate: true }, duration: rnd(4.5, 7.5), ease: "none" }, 0);
      };

      const roll = () => {
        const el = trains.find((t) => !busy.has(t));
        if (!el) return;
        busy.add(el);
        const w = window.innerWidth;
        const ltr = Math.random() < 0.5;
        const from = ltr ? -TRAIN_W - 20 : w + 20;
        const to = ltr ? w + 20 : -TRAIN_W - 20;
        // The track shows while any train is on it.
        if (rolling++ === 0) gsap.to(track, { opacity: 1, duration: 0.6, overwrite: true });
        gsap
          .timeline({
            onComplete: () => {
              busy.delete(el);
              if (--rolling === 0) gsap.to(track, { opacity: 0, duration: 0.8, overwrite: true });
            },
          })
          .set(el, { x: from, scaleX: ltr ? 1 : -1, opacity: 1 })
          .to(el, { x: to, duration: rnd(5, 7), ease: "power1.inOut" }, 0.2);
      };
      api.current = { fly, roll };

      // Ambient traffic. The ticker pauses with the tab, so these do too.
      let nextPlane: gsap.core.Tween;
      let nextTrain: gsap.core.Tween;
      const planeLoop = () => {
        fly();
        nextPlane = gsap.delayedCall(rnd(6, 12), planeLoop);
      };
      const trainLoop = () => {
        roll();
        nextTrain = gsap.delayedCall(rnd(18, 30), trainLoop);
      };
      nextPlane = gsap.delayedCall(5, planeLoop);
      nextTrain = gsap.delayedCall(16, trainLoop);

      return () => {
        nextPlane?.kill();
        nextTrain?.kill();
        api.current = null;
      };
    },
    { scope: root },
  );

  // A burst: on arrival, and again whenever `burst` changes.
  useGSAP(
    () => {
      const a = api.current;
      if (!a) return;
      const n = burst ? 7 : 5;
      for (let i = 0; i < n; i++) gsap.delayedCall(i * 0.32 + Math.random() * 0.2, a.fly);
      gsap.delayedCall(0.2, a.roll);
      if (burst) gsap.delayedCall(1.4, a.roll);
    },
    { dependencies: [burst] },
  );

  return (
    <div ref={root} className="tl" aria-hidden>
      {Array.from({ length: PLANES }, (_, i) => (
        <span key={i} className="tl__plane">
          <i className="tl__trail" />
          <svg viewBox="-24 -24 48 48" width={48} height={48}>
            <path d={PLANE} />
          </svg>
        </span>
      ))}
      <div className="tl__track" />
      {Array.from({ length: TRAINS }, (_, i) => (
        <span key={i} className="tl__train">
          <Train />
        </span>
      ))}
    </div>
  );
}
