"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { ENTRANCE_S, PETAL_CAP, admit } from "./garden";

const TONES = ["#F6C9D4", "#EFA9BC", "#E58AA4"];
/** Blossom clouds in the cherry's 600 × 420 drawing, where loose petals start. */
const CANOPY: [number, number, number][] = [
  [120, 250, 46],
  [205, 185, 52],
  [300, 140, 54],
  [395, 105, 50],
  [480, 92, 44],
  [250, 230, 40],
  [350, 190, 38],
];
const EVERY_MS = 1500;
const BURST = 25;
/** A landed petal rests this long, then fades over FADE_S. */
const REST_S = 8;
const FADE_S = 1;

type Petal = {
  id: number;
  x0: number;
  y0: number;
  /** Where it comes to rest; x is x0 + dx. */
  dx: number;
  landY: number;
  inPool: boolean;
  tone: number;
  size: number;
  delay: number;
  /** Placed at rest from the start: never falls, never fades (reduced motion). */
  still?: boolean;
};

export interface PetalsHandle {
  /** Shake ~25 petals loose around a point in client coordinates. */
  burst(x: number, y: number): void;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** One petal: falls with a sideways sway and a few turns, lands, rests, fades. */
function PetalEl({
  p,
  reduced,
  onLand,
  onDone,
}: {
  p: Petal;
  reduced: boolean;
  onLand: (p: Petal) => void;
  onDone: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef({ onLand, onDone });
  useEffect(() => {
    cb.current = { onLand, onDone };
  });

  useEffect(() => {
    const el = ref.current!;
    const x1 = p.x0 + p.dx;
    if (p.still) {
      gsap.set(el, { x: x1, y: p.landY, rotation: p.id * 47, scaleY: 0.6 });
      return;
    }
    const tl = gsap.timeline({ delay: p.delay, onComplete: () => cb.current.onDone(p.id) });
    if (reduced) {
      // No fall: it appears where it would have landed.
      gsap.set(el, { x: x1, y: p.landY, rotation: p.id * 47, scaleY: 0.6, opacity: 0 });
      tl.to(el, { opacity: 1, duration: 0.6 });
    } else {
      const fall = rand(5, 8);
      // A whole number of sways, so it comes to rest exactly at x1.
      const sways = Math.round(rand(2, 4));
      const amp = rand(18, 30) * (Math.random() < 0.5 ? -1 : 1);
      const turns = rand(2, 3) * 360 * (Math.random() < 0.5 ? -1 : 1);
      const f = { t: 0 };
      gsap.set(el, { x: p.x0, y: p.y0, rotation: 0, opacity: 0 });
      tl.to(el, { opacity: 1, duration: 0.4 }, 0)
        .to(
          f,
          {
            t: 1,
            duration: fall,
            ease: "none",
            onUpdate: () => {
              const t = f.t;
              gsap.set(el, {
                x: p.x0 + p.dx * t + amp * Math.sin(t * sways * Math.PI * 2),
                // Eases in like a drop, eases out to settle.
                y: p.y0 + (p.landY - p.y0) * gsap.parseEase("sine.inOut")(t),
                rotation: turns * t,
              });
            },
          },
          0,
        )
        .to(el, { scaleY: 0.6, duration: 0.4, ease: "power2.out" }, fall)
        .call(() => cb.current.onLand(p), [], fall);
      if (p.inPool) tl.to(el, { x: `+=${rand(20, 40) * (Math.random() < 0.5 ? -1 : 1)}`, duration: REST_S, ease: "sine.out" }, fall);
    }
    tl.to(el, { opacity: 0, duration: FADE_S, ease: "power1.in" }, `>${p.inPool && !reduced ? -FADE_S : REST_S}`);
    return () => void tl.kill();
  }, [p, reduced]);

  return (
    <div ref={ref} className="hp__petal" style={{ width: p.size }}>
      <svg viewBox="0 0 20 20">
        <path fill={TONES[p.tone]} d="M10 19 C3 14 1 7 4 2 C6 4 8 5 10 7 C12 5 14 4 16 2 C19 7 17 14 10 19 Z" />
      </svg>
    </div>
  );
}

/**
 * Cherry petals: one drifts down from the tree every second and a half, a
 * shake brings down a flurry, and each settles on the gravel or floats on the
 * pool before it fades. Never more than PETAL_CAP at once.
 */
const Petals = forwardRef<PetalsHandle, { onLandInPool: (x: number, y: number) => void }>(function Petals(
  { onLandInPool },
  ref,
) {
  const layer = useRef<HTMLDivElement>(null);
  const [petals, setPetals] = useState<Petal[]>([]);
  const next = useRef(0);
  const reduced = useReducedMotion();
  const landed = useRef(onLandInPool);
  useEffect(() => {
    landed.current = onLandInPool;
  });

  /** A spot to land on, in the layer's coordinates: the gravel or the pool. */
  const landing = (x: number, preferPool?: boolean) => {
    const root = layer.current!.getBoundingClientRect();
    const g = layer.current!.parentElement!.querySelector(".hp__gravel-slot")!.getBoundingClientRect();
    const pl = layer.current!.parentElement!.querySelector(".hp__pool-slot")!.getBoundingClientRect();
    const inPool = preferPool ?? Math.random() < pl.height / (pl.height + g.height);
    const band = inPool ? { top: pl.top + 16, bottom: pl.bottom - 12 } : { top: g.top + 8, bottom: g.bottom - 6 };
    return {
      inPool,
      landY: rand(band.top, Math.max(band.top, band.bottom)) - root.top,
      dx: gsap.utils.clamp(8 - x, root.width - 8 - x, rand(-80, 120)),
    };
  };

  const make = (x0: number, y0: number, delay = 0): Petal => ({
    id: next.current++,
    x0,
    y0,
    delay,
    tone: Math.floor(Math.random() * TONES.length),
    size: Math.round(rand(8, 14)),
    ...landing(x0),
  });

  // At the cap, new petals wait their turn: ones already falling are never cut short.
  const add = (list: Petal[]) => setPetals((prev) => admit(prev, list, PETAL_CAP));

  useImperativeHandle(ref, () => ({
    burst(x, y) {
      const root = layer.current!.getBoundingClientRect();
      const out: Petal[] = [];
      for (let i = 0; i < BURST; i++) {
        out.push(make(x - root.left + rand(-70, 70), y - root.top + rand(-50, 30), (i / BURST) * 0.4));
      }
      add(out);
    },
  }));

  // A petal now and then, from somewhere in the blossom. Never while hidden or with reduced motion.
  useEffect(() => {
    if (reduced) {
      // A few at rest on the gravel instead.
      const rest = Array.from({ length: 6 }, (_, i) => {
        const root = layer.current!.getBoundingClientRect();
        const x0 = root.width * (0.12 + i * 0.15);
        return { ...make(x0, 0), dx: 0, ...{ landY: landing(x0, false).landY, inPool: false }, still: true };
      });
      setPetals(rest);
      return () => setPetals([]);
    }
    let timer = 0;
    const tick = () => {
      timer = window.setTimeout(tick, EVERY_MS + rand(-400, 400));
      if (document.hidden) return;
      const tree = document.querySelector(".hp__tree")?.getBoundingClientRect();
      if (!tree?.width) return;
      const root = layer.current!.getBoundingClientRect();
      const [cx, cy, spread] = CANOPY[Math.floor(Math.random() * CANOPY.length)];
      const a = Math.random() * Math.PI * 2;
      const x = tree.left + ((cx + Math.cos(a) * spread) / 600) * tree.width - root.left;
      const y = tree.top + ((cy + Math.sin(a) * spread * 0.7) / 420) * tree.height - root.top;
      add([make(x, y)]);
    };
    timer = window.setTimeout(tick, ENTRANCE_S * 1000);
    return () => window.clearTimeout(timer);
    // make/add/landing only read refs and the DOM; the spawner restarts with reduced motion.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const onLand = (p: Petal) => {
    if (!p.inPool) return;
    const root = layer.current?.getBoundingClientRect();
    if (root) landed.current(root.left + p.x0 + p.dx, root.top + p.landY);
  };
  const onDone = (id: number) => setPetals((prev) => prev.filter((p) => p.id !== id));

  return (
    <div ref={layer} className="hp__petals" data-count={petals.length} aria-hidden>
      {petals.map((p) => (
        <PetalEl key={p.id} p={p} reduced={reduced} onLand={onLand} onDone={onDone} />
      ))}
    </div>
  );
});

export default Petals;
