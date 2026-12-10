"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { CRAFTS, QUOTE, QUOTE_LAST, ARTIST_URL } from "@/data/arts";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCanHover, useReducedMotion } from "@/lib/hooks";
import Palette from "./Palette";
import PaintDetail from "./PaintDetail";
import PaintLayer, { type PaintLayerHandle } from "./PaintLayer";

/**
 * Arts: a painter's palette on a white wall. Each paint is one craft. Dip in
 * to open it, and the brush stays loaded: the cursor, its trail, a flick of
 * paint on the wall and a faint wash over the page all take that colour.
 */
export default function ArtsPage() {
  const ref = useRef<HTMLElement>(null);
  const layer = useRef<PaintLayerHandle>(null);
  const [loaded, setLoaded] = useState<number | null>(null);
  const [open, setOpen] = useState<{ index: number; origin: { x: number; y: number } } | null>(null);
  const reduced = useReducedMotion();
  const canHover = useCanHover();
  const paint = loaded === null ? null : CRAFTS[loaded];

  // The cursor only re-reads its colour on hover; tell it the brush changed.
  useEffect(() => {
    window.dispatchEvent(new Event("cursor:refresh"));
  }, [loaded, open]);

  // Squeezed from tubes: the quote, then the board, then each paint in turn.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.35 })
        .from(".ap__line", { opacity: 0, y: 22, duration: 0.9, stagger: 0.14, ease: "power3.out" }, 0)
        .from(".pal__board", { y: 70, opacity: 0, duration: 1, ease: "expo.out" }, 0.3)
        .from(
          ".pb__paint",
          { scaleX: 0.15, scaleY: 0.3, rotation: -25, opacity: 0, duration: 1, ease: "elastic.out(1, 0.45)", stagger: 0.09 },
          0.6,
        )
        .from(".pb__name", { opacity: 0, y: 8, duration: 0.45, stagger: 0.09, ease: "power2.out" }, 0.8);
    },
    { scope: ref },
  );

  const pick = (index: number, e: MouseEvent<HTMLButtonElement>) => {
    let origin = { x: e.clientX, y: e.clientY };
    // Keyboard "clicks" have no pointer position: flood from the blob itself.
    if (e.detail === 0) {
      const r = e.currentTarget.querySelector(".pb__paint")!.getBoundingClientRect();
      origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    setLoaded(index);
    setOpen({ index, origin });
  };

  const move = (index: number) => {
    setLoaded(index);
    setOpen((o) => (o ? { ...o, index } : o));
  };

  // A click on bare wall flicks paint off the brush.
  const flick = (e: MouseEvent<HTMLElement>) => {
    if (reduced || !paint) return;
    if ((e.target as Element).closest("button, a")) return;
    const r = ref.current!.getBoundingClientRect();
    layer.current?.splat(e.clientX - r.left, e.clientY - r.top);
  };

  return (
    <main
      ref={ref}
      className="ap"
      style={pillarVars(PILLAR_BY_SLUG.arts, { "--wash": paint?.color ?? "#ffffff", "--accent": paint?.color ?? "#1d1712" }) as CSSProperties}
      data-loaded={paint ? "" : undefined}
      data-cursor-color={paint?.color}
      data-cursor-ink={paint?.ink}
      onClick={flick}
    >
      <PaintLayer ref={layer} color={paint?.color ?? null} trail={canHover && !reduced} />

      <h1 className="sr-only">Arts</h1>
      <blockquote className="ap__quote">
        {QUOTE.map((line, i) => (
          <span key={i} className="ap__line">
            {line}
            {i === QUOTE.length - 1 && (
              <>
                {" "}
                <em className="ap__artist">
                  <a
                    href={ARTIST_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ap__artist-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {QUOTE_LAST}
                  </a>
                </em>
              </>
            )}
          </span>
        ))}
      </blockquote>

      <Palette onPick={pick} />

      {open && (
        <PaintDetail index={open.index} origin={open.origin} onMove={move} onClose={() => setOpen(null)} />
      )}
    </main>
  );
}
