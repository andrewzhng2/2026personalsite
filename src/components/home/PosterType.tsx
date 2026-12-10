"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { fitText } from "@/lib/hooks";
import { PILLARS } from "@/data/pillars";
import Chars from "@/components/ui/Chars";

/**
 * The giant type behind the pillars. At rest it is blank;
 * hovering a pillar rolls in that pillar's
 * name in its own typeface and colour.
 */
export default function PosterType({ active }: { active: number | null }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<string>("rest");

  // Fit every line to the screen width, and again whenever fonts or size change.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const refit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => fitText(el));
    };
    fitText(el);
    document.fonts.ready.then(refit);
    document.fonts.addEventListener("loadingdone", refit);
    window.addEventListener("resize", refit);
    return () => {
      cancelAnimationFrame(raf);
      document.fonts.removeEventListener("loadingdone", refit);
      window.removeEventListener("resize", refit);
    };
  }, []);

  // Entrance (first visit per session): the resting lines rise as the
  // prism finishes splitting. Pillar motion itself is pure CSS so it starts
  // on first paint, before any JavaScript.
  useGSAP(
    () => {
      if (document.documentElement.dataset.intro !== "play") return;
      const chars = root.current!.querySelectorAll('[data-layer="rest"] .ch');
      const delay = Math.max(0.05, 0.5 - performance.now() / 1000);
      document.fonts.ready.then(() => {
        if (!root.current) return;
        fitText(root.current);
        gsap.fromTo(
          chars,
          { yPercent: 115 },
          { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.018, delay },
        );
      });
    },
    { scope: root },
  );

  // Swap layers when the hovered pillar changes.
  useGSAP(
    () => {
      const next = active === null ? "rest" : PILLARS[active].slug;
      const prev = shown.current;
      if (next === prev) return;
      shown.current = next;
      const q = (k: string) => root.current!.querySelector<HTMLElement>(`[data-layer="${k}"]`)!;
      const out = q(prev);
      const inn = q(next);
      const outChars = out.querySelectorAll(".ch");
      const inChars = inn.querySelectorAll(".ch");

      gsap.to(outChars, {
        yPercent: -112,
        duration: 0.45,
        ease: "expo.in",
        stagger: { each: 0.012, from: "start" },
        overwrite: true,
        onComplete: () => {
          if (shown.current !== prev) gsap.set(out, { visibility: "hidden" });
        },
      });
      gsap.set(inn, { visibility: "visible" });
      gsap.fromTo(
        inChars,
        { yPercent: 112 },
        { yPercent: 0, duration: 0.75, ease: "expo.out", stagger: 0.022, delay: 0.12, overwrite: true },
      );
    },
    { scope: root, dependencies: [active] },
  );

  return (
    <div ref={root} className="poster" aria-hidden>
      {/* Resting state is intentionally empty: no headline until a pillar is hovered. */}
      <div className="poster__layer poster__layer--rest" data-layer="rest" />
      {PILLARS.map((p) => (
        <div key={p.slug} className="poster__layer" data-layer={p.slug} style={{ color: p.color }}>
          <div className="poster__line">
            <span
              className="poster__text"
              data-fit="0.94"
              data-maxh="0.5"
              style={{ fontFamily: p.font, ...p.posterStyle }}
            >
              <Chars text={p.poster} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
