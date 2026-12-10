"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { BREATH, PRACTICES, TEMPLE, type PracticeId } from "@/data/health";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCanHover, useReducedMotion } from "@/lib/hooks";
import BrickPage from "./BrickPage";
import Gravel from "./Gravel";
import Petals, { type PetalsHandle } from "./Petals";
import Pool, { type PoolHandle } from "./Pool";
import Scenery, { Plinth } from "./Scenery";
import Temple, { TAIL } from "./Temple";
import { useTimeOfDay } from "./useTimeOfDay";

/** Leaves drifting about the page: [left %, top %, size px, rotate°, opacity, in front of the glass]. */
const LEAVES: [number, number, number, number, number, boolean?][] = [
  [9, 22, 30, 20, 1],
  [82, 16, 22, -30, 0.7],
  [14, 74, 40, 60, 0.6],
  [88, 66, 26, -10, 1],
  [4, 48, 24, 110, 0.75],
  [93, 38, 32, -70, 0.8],
  [60, 6, 26, 80, 0.65],
  [30, 40, 18, 45, 0.45, true],
];

/** Where on the box the dot is, for a progress of 0–100 around it. */
function pointAt(p: number) {
  const side = Math.min(3, Math.floor(p / 25));
  const t = (p - side * 25) / 25;
  if (side === 0) return { x: 0, y: 100 - 100 * t };
  if (side === 1) return { x: 100 * t, y: 0 };
  if (side === 2) return { x: 100, y: 100 * t };
  return { x: 100 - 100 * t, y: 100 };
}

/**
 * Health: the body is a temple, standing in a zen garden. Six frosted-glass
 * bricks inside a wooden window that a single light travels round at the
 * pace of box breathing. A glow behind the temple rises on the in-breath and
 * falls on the out-breath.
 */
export default function HealthPage() {
  const ref = useRef<HTMLElement>(null);
  const time = useTimeOfDay();
  const canHover = useCanHover();
  const reducedMotion = useReducedMotion();
  const pool = useRef<PoolHandle>(null);
  const petals = useRef<PetalsHandle>(null);
  // The open brick page, if any. While one is open (or closing), other bricks don't open.
  const [open, setOpen] = useState<{ index: number } | null>(null);
  const opening = useRef(false);
  const openBrick = (id: PracticeId) => {
    if (opening.current) return;
    opening.current = true;
    setOpen({ index: PRACTICES.findIndex((p) => p.id === id) });
  };

  // The garden's layers drift a little with the pointer (mouse only, never with reduced motion).
  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover || reducedMotion) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
  }, [canHover, reducedMotion]);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // The server render keeps the garden hidden until this timeline takes over (no flash before the entrance).
      ref.current!.dataset.built = "";
      const dot = ref.current!.querySelectorAll<SVGCircleElement>(".hp__dot circle");
      const tails = ref.current!.querySelectorAll<SVGPathElement>(".hp__tail");
      // k: how much of the tail is out. It grows from the dot on the first in-breath.
      const pos = { p: 0, k: 0 };

      const render = () => {
        const p = pos.p % 100;
        const { x, y } = pointAt(p);
        dot.forEach((c) => {
          c.setAttribute("cx", x.toFixed(3));
          c.setAttribute("cy", y.toFixed(3));
        });
        tails.forEach((path, i) => {
          const len = TAIL[i].len * pos.k;
          path.style.strokeDasharray = `${len} ${100 - len}`;
          path.style.strokeDashoffset = String(len - p);
        });
      };
      render();

      // One full box: four sides, one breath phase each.
      const breath = gsap.timeline({
        repeat: -1,
        paused: true,
        onStart: () => void gsap.to(pos, { k: 1, duration: BREATH, ease: "sine.in", onUpdate: render }),
      });
      for (let side = 0; side < 4; side++) {
        breath.to(pos, { p: (side + 1) * 25, duration: BREATH, ease: "sine.inOut", onUpdate: render }, side * BREATH);
      }
      if (!reduced) {
        // Every glow, the live one and its reflection, breathes together.
        gsap.set(".hp__glow", { scale: 0.85, opacity: 0.35 });
        breath
          .to(".hp__glow", { scale: 1.1, opacity: 0.85, duration: BREATH, ease: "sine.inOut" }, 0)
          .to(".hp__glow", { scale: 0.85, opacity: 0.35, duration: BREATH, ease: "sine.inOut" }, BREATH * 2);
      }

      if (reduced) {
        breath.play();
        return;
      }

      // The garden rises in from the back, then the plinth, then the temple from
      // its foundation up (its reflection with it), then the window, then the first breath.
      const build = gsap.timeline({ onComplete: () => void breath.play() });
      const layers = gsap.utils
        .toArray<HTMLElement>(".hp__layer")
        .sort((a, b) => parseFloat(getComputedStyle(a).getPropertyValue("--depth")) - parseFloat(getComputedStyle(b).getPropertyValue("--depth")));
      build
        .from(layers, { opacity: 0, y: 24, duration: 0.9, ease: "power2.out", stagger: 0.04, clearProps: "opacity,transform,translate" }, 0)
        .from([".hp__gravel-slot", ".hp__pool-slot"], { opacity: 0, duration: 0.9, ease: "power1.out", clearProps: "opacity" }, 0.15)
        .from(".hp__plinth-slot", { opacity: 0, y: 10, duration: 0.6, ease: "power2.out", clearProps: "opacity,transform,translate" }, 0.6);
      const temples = gsap.utils.toArray<HTMLElement>(".hp__temple");
      const rowCount = TEMPLE.length;
      for (let i = 0; i < rowCount; i++) {
        for (const t of temples) {
          // Foundation first: rows are listed crown → foundation.
          const row = t.querySelectorAll(".hp__row")[rowCount - 1 - i];
          build.from(
            row.querySelectorAll(".hp__brick"),
            // clearProps: GSAP leaves `translate: none` inline, which would cancel the hover lift.
            { y: -70, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.16, clearProps: "all" },
            0.9 + i * 0.6,
          );
        }
      }
      build
        .from(".hp__glow", { opacity: 0, duration: 2, ease: "power2.out" }, 0.9)
        .from(".hp__frame", { opacity: 0, duration: 1, ease: "power2.out" }, 2.2);

      gsap.to(".hp__leaf", {
        y: "random(-55, 55)",
        x: "random(-45, 45)",
        rotation: "random(-40, 40)",
        duration: "random(3.5, 6)",
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        repeatRefresh: true,
      });
    },
    { scope: ref },
  );

  return (
    <main ref={ref} className="hp" data-time={time} style={pillarVars(PILLAR_BY_SLUG.health) as CSSProperties}>
      <h1 className="sr-only">Health: the body is a temple</h1>

      <div className="hp__scene">
        <Scenery dusk={time === "dusk"} onTreeShake={(x, y) => petals.current?.burst(x, y)} />
        <div className="hp__paper" aria-hidden />
        <div className="hp__mists" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`hp__mist hp__mist--${i}`} />
          ))}
        </div>
      </div>

      {LEAVES.map(([left, top, size, rotate, opacity, front], i) => (
        <span
          key={i}
          className="hp__leaf"
          data-front={front ? "" : undefined}
          style={{ left: `${left}%`, top: `${top}%`, width: size, rotate: `${rotate}deg`, opacity }}
          aria-hidden
        />
      ))}

      <div className="hp__layout">
        <div className="hp__stage">
          <Temple mode="live" onOpen={openBrick} />
        </div>
        <div className="hp__plinth-slot">
          <Plinth />
        </div>
        <div className="hp__gravel-slot">
          <Gravel dusk={time === "dusk"} />
        </div>
        <div className="hp__pool-slot">
          <Pool ref={pool} />
        </div>
      </div>

      <Petals ref={petals} onLandInPool={(x, y) => pool.current?.drop(x, y)} />

      {open && (
        <BrickPage
          index={open.index}
          onMove={(index) => setOpen({ index })}
          onClose={() => {
            opening.current = false;
            setOpen(null);
          }}
        />
      )}
    </main>
  );
}
