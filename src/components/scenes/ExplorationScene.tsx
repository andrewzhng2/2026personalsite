"use client";

import { useEffect, useRef } from "react";
import createGlobe, { type COBEOptions } from "cobe";
import { gsap, useGSAP } from "@/lib/gsap";
import SceneFrame, { type SceneProps } from "./SceneFrame";
import { CITIES, COUNTRY_COUNT, HOME_BASE, fmtLoc as fmt } from "@/data/exploration";

// Every route starts from home; the list and counts are the cities themselves.
const HOME = HOME_BASE.loc;
const PLACES = CITIES.map((c) => ({ name: c.city, loc: c.loc }));

/** Exploration: a night sky, and a slow globe stitched with routes out from home. */
export default function ExplorationScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);
  const globeCanvas = useRef<HTMLCanvasElement>(null);
  const starCanvas = useRef<HTMLCanvasElement>(null);

  // Globe + stars only run while the scene is on screen.
  useEffect(() => {
    if (!active) return;
    const gc = globeCanvas.current;
    const sc = starCanvas.current;
    if (!gc || !sc) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Stars
    const ctx = sc.getContext("2d")!;
    let stars: { x: number; y: number; r: number; p: number; s: number }[] = [];
    const sizeStars = () => {
      sc.width = sc.clientWidth * dpr;
      sc.height = sc.clientHeight * dpr;
      stars = Array.from({ length: Math.round((sc.clientWidth * sc.clientHeight) / 5200) }, () => ({
        x: Math.random() * sc.width,
        y: Math.random() * sc.height,
        r: (Math.random() * 1.1 + 0.3) * dpr,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 1.5 + 0.4,
      }));
    };
    sizeStars();

    // Globe
    const size = () => gc.clientWidth;
    let phi = 3.9;
    let arcProgress = still ? 1 : 0;
    const arcs = () =>
      PLACES.map((p, i) => ({
        from: HOME,
        to: p.loc,
        progress: Math.max(0, Math.min(1, arcProgress * 1.6 - i * 0.08)),
      }));
    const options = (): COBEOptions => ({
      devicePixelRatio: dpr,
      width: size() * dpr,
      height: size() * dpr,
      phi,
      theta: 0.32,
      dark: 1,
      diffuse: 1.4,
      mapSamples: 18000,
      mapBrightness: 5.5,
      baseColor: [0.2, 0.09, 0.42],
      markerColor: [0.86, 0.72, 1],
      glowColor: [0.42, 0.2, 0.95],
      markers: [{ location: HOME, size: 0.05 }, ...PLACES.map((p) => ({ location: p.loc, size: 0.035 }))],
      arcs: arcs(),
      arcColor: [0.8, 0.62, 1],
      arcWidth: 0.6,
      arcHeight: 0.28,
      opacity: 0.95,
    });
    let globe = createGlobe(gc, options());

    const onResize = () => {
      sizeStars();
      globe.destroy();
      globe = createGlobe(gc, options());
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      if (!still) {
        phi += 0.0025;
        arcProgress = Math.min(1, Math.max(0, (t - 1) / 3));
      }
      globe.update({ phi, arcs: arcs() });

      ctx.clearRect(0, 0, sc.width, sc.height);
      for (const s of stars) {
        const a = still ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.s));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#EDE4FF";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      globe.destroy();
    };
  }, [active]);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.15 })
        .from(".explore__globe", { scale: 0.7, opacity: 0, duration: 2.2, ease: "expo.out" }, 0)
        .from(".explore__title .ch", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.03 }, 0.2)
        .from(".explore__place", { opacity: 0, x: -14, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 0.6)
        .from(".explore__count > *", { opacity: 0, y: 12, duration: 0.8, stagger: 0.1 }, 0.8);

      // A highlight walks down the list of places.
      const places = gsap.utils.toArray<HTMLElement>(".explore__place");
      gsap.to(places, {
        keyframes: [{ color: "#C9A8FF", duration: 0.3 }, { color: "rgba(237,228,255,0.45)", duration: 1.2 }],
        stagger: { each: 0.9, repeat: -1, repeatDelay: places.length * 0.9 - 1.5 },
        delay: 2,
      });
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="exploration" standalone={standalone}>
      <div className="explore__sky" aria-hidden />
      <canvas ref={starCanvas} className="explore__stars" aria-hidden />
      <div className="explore__globe" aria-hidden>
        <canvas ref={globeCanvas} />
      </div>

      <ul className="explore__places" aria-label="Places">
        {PLACES.map((p) => (
          <li key={p.name} className="explore__place">
            <span>{fmt(p.loc)}</span>
            <b>{p.name}</b>
          </li>
        ))}
      </ul>

      <div className="explore__count">
        <span>
          <b>{String(PLACES.length).padStart(2, "0")}</b> cities
        </span>
        <span>
          <b>{String(COUNTRY_COUNT).padStart(2, "0")}</b> countries
        </span>
        <span>
          <b>∞</b> to go
        </span>
      </div>

      <h2 className="explore__title" aria-label="Exploration">
        {Array.from("EXPLORATION").map((c, i) => (
          <span key={i} className="ch-mask">
            <span className="ch" aria-hidden>
              {c}
            </span>
          </span>
        ))}
      </h2>
    </SceneFrame>
  );
}
