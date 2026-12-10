"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { splatPath } from "./shapes";

export interface PaintLayerHandle {
  /** Flick a splat at a point inside the page (px from its top left). */
  splat: (x: number, y: number) => void;
}

interface Splat {
  id: number;
  x: number;
  y: number;
  d: string;
  color: string;
  size: number;
  rot: number;
}

const MAX_SPLATS = 12;

/**
 * The mess. A brush trail that follows the pointer and dries in about a
 * second, and splats that fade over a few. Both use whichever paint is loaded.
 */
export default function PaintLayer({
  color,
  trail,
  ref,
}: {
  color: string | null;
  /** Draw the brush trail (fine pointers, motion allowed). */
  trail: boolean;
  ref?: Ref<PaintLayerHandle>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [splats, setSplats] = useState<Splat[]>([]);
  const nextId = useRef(0);

  useImperativeHandle(
    ref,
    () => ({
      splat: (x, y) => {
        if (!color) return;
        const id = nextId.current++;
        const seed = Math.floor(Math.random() * 1e9);
        setSplats((list) => [
          ...list.slice(-(MAX_SPLATS - 1)),
          { id, x, y, d: splatPath(seed), color, size: 34 + Math.random() * 40, rot: Math.random() * 360 },
        ]);
      },
    }),
    [color],
  );

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !color || !trail) return;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    let last: { x: number; y: number; t: number } | null = null;
    let raf = 0;
    let idle = 0;

    // Each frame takes a little off everything drawn so far; once nothing
    // has been drawn for a while, wipe the canvas clean and stop.
    const dry = () => {
      idle++;
      if (idle > 70) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        raf = 0;
        return;
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.075)";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(dry);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      const dist = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
      // A jump (pointer re-entering, a long pause) lifts the brush instead of drawing a line.
      if (last && dist < 120) {
        const speed = dist / Math.max(1, p.t - last.t);
        // A brush thins out as it speeds up.
        ctx.lineWidth = Math.max(3, Math.min(16, 16 - speed * 5));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      last = p;
      idle = 0;
      if (!raf) raf = requestAnimationFrame(dry);
    };
    const lift = () => (last = null);

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", lift);
    window.addEventListener("resize", size);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", lift);
      window.removeEventListener("resize", size);
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, cv.width, cv.height);
    };
  }, [color, trail]);

  return (
    <>
      <canvas ref={canvas} className="ap__trail" aria-hidden />
      <div className="ap__splats" aria-hidden>
        {splats.map((s) => (
          <svg
            key={s.id}
            className="ap__splat"
            viewBox="-2.5 -2.5 5 5"
            style={{ left: s.x, top: s.y, width: s.size * 2.5, height: s.size * 2.5, color: s.color, rotate: `${s.rot}deg` }}
            onAnimationEnd={() => setSplats((list) => list.filter((t) => t.id !== s.id))}
          >
            <path d={s.d} fill="currentColor" />
          </svg>
        ))}
      </div>
    </>
  );
}
