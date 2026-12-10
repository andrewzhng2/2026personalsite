"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { gsap } from "@/lib/gsap";
import { useNarrow, useReducedMotion } from "@/lib/hooks";
import { ENTRANCE_S, KOI_FLEE_RADIUS, RIPPLE_MS, flee, ripple, type Pt } from "./garden";
import Temple from "./Temple";

/** Rings: small under a moving pointer, large for a click or a landing petal. */
const SMALL_R = 28;
const BIG_R = 70;
const MOVE_EVERY_MS = 120;
/** The reflection's ripple distortion: at rest, and at its height while rings spread. */
const CALM = 4;
const STIRRED = 14;
/** How far a startled koi darts, in px, and how long it takes. */
const DART = 120;
const DART_S = 0.6;

export interface PoolHandle {
  /** A ring at a point in client coordinates. */
  drop(x: number, y: number, big?: boolean): void;
}

type Ring = { x: number; y: number; t0: number; maxR: number };

declare global {
  interface Window {
    /** Dev only: frames the ripple loop has drawn, so a check can see it stop. */
    __hpRippleFrames?: number;
  }
}

/** A koi seen from above, head to the right. Paper-cut: white, orange patches. */
function Koi() {
  return (
    <svg viewBox="0 0 100 40" aria-hidden>
      <g className="hp__koi-tail">
        <path className="hp__koi-fin" d="M25 20 C17 14 9 5 2 5 C6 13 6 27 2 35 C9 35 17 26 25 20 Z" />
      </g>
      <path className="hp__koi-fin" d="M64 13 C60 5 51 2 46 4 C49 9 54 13 59 15 Z" />
      <path className="hp__koi-fin" d="M64 27 C60 35 51 38 46 36 C49 31 54 27 59 25 Z" />
      <path className="hp__koi-body" d="M22 20 C30 11 50 9 70 10 C86 11 97 15 98 20 C97 25 86 29 70 30 C50 31 30 29 22 20 Z" />
      <path className="hp__koi-patch" d="M60 11 C68 10 80 12 89 15 C83 19 71 18 64 17 C59 16 57 13 60 11 Z" />
      <path className="hp__koi-patch" d="M35 16 C41 12 50 13 53 19 C51 25 42 26 37 22 C34 20 34 18 35 16 Z" />
      <path className="hp__koi-patch" d="M72 24 C77 22 83 23 85 25 C81 27 76 28 72 27 Z" />
    </svg>
  );
}

/** Stones along the pool's lip, as one paper-cut strip. */
const RIM = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let d = "M0 16 V8";
  let x = 0;
  while (x < 1200) {
    const w = 34 + rnd() * 40;
    const top = 2 + rnd() * 4;
    d += ` C${(x + w * 0.1).toFixed(1)} ${top.toFixed(1)} ${(x + w * 0.9).toFixed(1)} ${top.toFixed(1)} ${(x + w).toFixed(1)} 8`;
    x += w;
  }
  return d + " V16 Z";
})();

/**
 * The reflection pool across the bottom of the garden: the temple upside
 * down and rippling, rings under the pointer, and koi that swim off when
 * you come near.
 */
const Pool = forwardRef<PoolHandle>(function Pool(_props, ref) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);
  const narrow = useNarrow();
  const reducedMotion = useReducedMotion();
  const state = useRef({ rings: [] as Ring[], frame: 0, running: false, w: 0, lastMove: 0, reduced: false, run: () => {} });
  useEffect(() => {
    state.current.reduced = reducedMotion;
  }, [reducedMotion]);

  const add = (x: number, y: number, big: boolean) => {
    const s = state.current;
    s.rings.push({ x, y, t0: performance.now(), maxR: big && !s.reduced ? BIG_R : SMALL_R });
    s.run();
  };

  useImperativeHandle(ref, () => ({
    drop(x, y, big = false) {
      const c = canvas.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      add(x - r.left, y - r.top, big);
    },
  }));

  // The ripple canvas: kept at its box × dpr; its loop runs only while a ring is alive.
  useEffect(() => {
    const c = canvas.current!;
    const s = state.current;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      s.w = width;
    });
    ro.observe(c);

    const draw = () => {
      const ctx = c.getContext("2d")!;
      const dpr = c.width / Math.max(1, s.w);
      const now = performance.now();
      s.rings = s.rings.filter((r) => now - r.t0 < RIPPLE_MS);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let stir = 0;
      for (const r of s.rings) {
        const at = ripple(now - r.t0, r.maxR);
        if (!at) continue;
        const a = s.reduced ? at.alpha * 0.5 : at.alpha;
        stir = Math.max(stir, a / 0.6);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, at.r, at.r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.45})`;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, at.r * 0.62, at.r * 0.62 * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // The reflection wobbles harder while rings spread.
      disp.current?.setAttribute("scale", String(s.reduced ? CALM : CALM + (STIRRED - CALM) * stir));
      if (process.env.NODE_ENV !== "production") window.__hpRippleFrames = (window.__hpRippleFrames ?? 0) + 1;
      if (s.rings.length && !document.hidden) {
        s.frame = requestAnimationFrame(draw);
      } else {
        s.running = false;
        if (!s.rings.length) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, c.width, c.height);
          disp.current?.setAttribute("scale", String(CALM));
        }
      }
    };
    s.run = () => {
      if (s.running || document.hidden) return;
      s.running = true;
      s.frame = requestAnimationFrame(draw);
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(s.frame);
        s.running = false;
      } else if (s.rings.length) {
        s.run();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(s.frame);
      s.running = false;
      s.rings = [];
      s.run = () => {};
    };
  }, []);

  // The water's own slow drift.
  useEffect(() => {
    if (reducedMotion || !turb.current) return;
    const t = gsap.to(turb.current, {
      attr: { baseFrequency: "0.016 0.075" },
      duration: 7,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
    return () => void t.kill();
  }, [reducedMotion]);

  // Koi: wander, and dart off when the pointer comes near.
  useEffect(() => {
    const el = root.current!;
    const fish = gsap.utils.toArray<HTMLElement>(".hp__koi", el);
    const bounds = () => {
      const r = el.getBoundingClientRect();
      const m = Math.min(36, r.height * 0.3);
      return { x0: m, x1: Math.max(m, r.width - m), y0: m * 0.8, y1: Math.max(m * 0.8, r.height - m * 0.8) };
    };
    const clamp = (p: Pt) => {
      const b = bounds();
      return { x: gsap.utils.clamp(b.x0, b.x1, p.x), y: gsap.utils.clamp(b.y0, b.y1, p.y) };
    };
    const at = (k: HTMLElement): Pt => ({ x: Number(gsap.getProperty(k, "x")), y: Number(gsap.getProperty(k, "y")) });
    const facing = (from: Pt, to: Pt) => `${(Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI}_short`;

    const b = bounds();
    fish.forEach((k, i) => {
      gsap.set(k, {
        xPercent: -50,
        yPercent: -50,
        x: b.x0 + (b.x1 - b.x0) * (i ? 0.72 : 0.22),
        y: b.y0 + (b.y1 - b.y0) * (i ? 0.35 : 0.65),
        rotation: i ? 160 : 10,
      });
    });
    if (reducedMotion) return () => void gsap.killTweensOf(fish);

    const moves = new Map<HTMLElement, gsap.core.Timeline | null>();
    const darting = new Set<HTMLElement>();

    const wander = (k: HTMLElement) => {
      const bb = bounds();
      const from = at(k);
      const to = { x: gsap.utils.random(bb.x0, bb.x1), y: gsap.utils.random(bb.y0, bb.y1) };
      moves.set(
        k,
        gsap
          .timeline({ onComplete: () => wander(k) })
          .to(k, { rotation: facing(from, to), duration: 1.4, ease: "sine.inOut" })
          .to(k, { x: to.x, y: to.y, duration: gsap.utils.random(6, 10), ease: "sine.inOut" }, 0.3),
      );
    };
    const starts = fish.map((k, i) => gsap.delayedCall(ENTRANCE_S + i * 1.3, () => wander(k)));

    const tails = fish.map((k) =>
      gsap.to(k.querySelector(".hp__koi-tail"), {
        rotation: 16,
        svgOrigin: "25 20",
        duration: 0.55,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        startAt: { rotation: -16 },
      }),
    );

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const p = { x: e.clientX - r.left, y: e.clientY - r.top };
      for (const k of fish) {
        if (darting.has(k)) continue;
        const from = at(k);
        const v = flee(from, p, KOI_FLEE_RADIUS);
        if (!v) continue;
        darting.add(k);
        moves.get(k)?.kill();
        const to = clamp({ x: from.x + v.x * DART, y: from.y + v.y * DART });
        moves.set(
          k,
          gsap
            .timeline({
              onComplete: () => {
                darting.delete(k);
                wander(k);
              },
            })
            .to(k, { rotation: facing(from, to), duration: 0.2, ease: "power2.out" })
            .to(k, { x: to.x, y: to.y, duration: DART_S, ease: "power3.out" }, 0)
            .to({}, { duration: 0.8 }),
        );
      }
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      moves.forEach((t) => t?.kill());
      tails.forEach((t) => t.kill());
      gsap.killTweensOf(fish);
      starts.forEach((t) => t.kill());
      fish.forEach((k) => gsap.killTweensOf(k));
    };
  }, [narrow, reducedMotion]);

  const local = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div ref={root} className="hp__pool">
      <svg className="hp__pool-defs" width="0" height="0" aria-hidden>
        <filter id="hp-ripple" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.012 0.06" numOctaves={2} seed={3} result="noise" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale={CALM} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="hp__water" aria-hidden />
      <div className="hp__koi-school" aria-hidden>
        {Array.from({ length: narrow ? 1 : 2 }, (_, i) => (
          <div key={i} className="hp__koi">
            <Koi />
          </div>
        ))}
      </div>
      <div className="hp__reflection" aria-hidden>
        <div className="hp__reflection-temple">
          <Temple mode="reflection" />
        </div>
      </div>
      <div className="hp__lantern-light" aria-hidden />
      <canvas
        ref={canvas}
        className="hp__ripples"
        data-cursor="Touch"
        aria-hidden
        onPointerMove={(e) => {
          const s = state.current;
          const now = performance.now();
          if (now - s.lastMove < MOVE_EVERY_MS) return;
          s.lastMove = now;
          const p = local(e);
          add(p.x, p.y, false);
        }}
        onPointerDown={(e) => {
          const p = local(e);
          add(p.x, p.y, true);
        }}
      />
      <svg className="hp__pool-rim" viewBox="0 0 1200 16" preserveAspectRatio="none" aria-hidden>
        <path className="hp__stone" d={RIM} />
        <path className="hp__stone-dark" d="M0 13 H1200 V16 H0 Z" />
      </svg>
    </div>
  );
});

export default Pool;
