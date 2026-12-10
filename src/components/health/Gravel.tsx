"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RAKE_FADE_MS, RAKE_TINES, ROCKS, grooveAlpha, type Pt } from "./garden";
import { Bonsai } from "./Scenery";
import Lantern from "./Lantern";

/** Distance between raked lines, and between a rake's tines, in CSS px. */
const LINE_GAP = 7;
const TINE_GAP = 6;
/** Rings raked round each rock: how many, and how far apart (x, y). */
const RINGS = 4;
const RING_DX = 7;
const RING_DY = 4.5;

type Stroke = { pts: Pt[]; end: number | null };

/** The length rocks are sized by: the band's height, but never big for a narrow band. */
const rockUnit = (w: number, h: number) => Math.min(h, w * 0.14);

declare global {
  interface Window {
    /** Dev only: frames the rake loop has drawn, so a check can see it stop. */
    __hpRakeFrames?: number;
  }
}

/** A raked line: a soft shadow in the groove and a lit edge just below it. */
function groove(ctx: CanvasRenderingContext2D, draw: (dy: number) => void, alpha: number, width = 1) {
  ctx.lineWidth = width;
  ctx.strokeStyle = `rgba(30, 59, 42, ${0.1 * alpha})`;
  draw(0);
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * alpha})`;
  draw(1);
}

/** The line `d` px to one side of a polyline. */
function offset(pts: Pt[], d: number): Pt[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: p.x - ((b.y - a.y) / len) * d, y: p.y + ((b.x - a.x) / len) * d };
  });
}

/**
 * The raked gravel between the plinth and the pool. Press and drag to rake
 * it; the grooves smooth back over ten seconds. Rocks sit in rings of their
 * own.
 */
export default function Gravel({ dusk }: { dusk: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const state = useRef({
    base: null as HTMLCanvasElement | null,
    strokes: [] as Stroke[],
    active: null as number | null,
    frame: 0,
    running: false,
    w: 0,
    fill: "#ebe6d8",
    run: () => {},
  });

  // Draw the base pattern whenever the band changes size or the light changes.
  useEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvas.current!;
    const { w, h } = size;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const s = state.current;
    // A resize or a change of light starts the bed afresh, ending any stroke in progress.
    s.strokes = [];
    s.active = null;
    s.w = w;

    const base = document.createElement("canvas");
    base.width = c.width;
    base.height = c.height;
    const b = base.getContext("2d")!;
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fill = getComputedStyle(wrap.current!).getPropertyValue("--gravel").trim() || "#ebe6d8";
    s.fill = fill;
    b.fillStyle = fill;
    b.fillRect(0, 0, w, h);

    for (let y = 4; y < h; y += LINE_GAP) {
      groove(b, (dy) => {
        b.beginPath();
        for (let x = 0; x <= w + 8; x += 8) {
          const yy = y + dy + Math.sin((x + y * 3) / 70) * 1.2;
          if (x === 0) b.moveTo(x, yy);
          else b.lineTo(x, yy);
        }
        b.stroke();
      }, 1);
    }
    for (const r of ROCKS) {
      const cx = r.x * w;
      const cy = r.y * h;
      const rx = r.rx * rockUnit(w, h);
      const ry = r.ry * rockUnit(w, h);
      b.fillStyle = fill;
      b.beginPath();
      b.ellipse(cx, cy, rx + RING_DX * (RINGS + 0.6), ry + RING_DY * (RINGS + 0.6), 0, 0, Math.PI * 2);
      b.fill();
      for (let k = 1; k <= RINGS; k++) {
        groove(b, (dy) => {
          b.beginPath();
          b.ellipse(cx, cy + dy, rx + RING_DX * k, ry + RING_DY * k, 0, 0, Math.PI * 2);
          b.stroke();
        }, 1);
      }
    }
    s.base = base;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(base, 0, 0);
  }, [size, dusk]);

  // The rake loop: runs only while a groove is still visible.
  useEffect(() => {
    const s = state.current;
    const draw = () => {
      const c = canvas.current;
      if (!c || !s.base) {
        s.running = false;
        return;
      }
      const ctx = c.getContext("2d")!;
      const dpr = c.width / Math.max(1, s.w);
      const now = performance.now();
      s.strokes = s.strokes.filter((st) => st.end === null || now - st.end < RAKE_FADE_MS);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(s.base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      for (const st of s.strokes) {
        if (st.pts.length < 2) continue;
        const a = grooveAlpha(st.end === null ? 0 : now - st.end);
        // Smooth the old lines under the rake, then cut the new grooves.
        ctx.globalAlpha = a;
        ctx.strokeStyle = s.fill;
        ctx.lineWidth = TINE_GAP * RAKE_TINES + 4;
        ctx.beginPath();
        st.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        ctx.globalAlpha = 1;
        for (let k = 0; k < RAKE_TINES; k++) {
          const line = offset(st.pts, (k - (RAKE_TINES - 1) / 2) * TINE_GAP);
          groove(ctx, (dy) => {
            ctx.beginPath();
            line.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y + dy) : ctx.moveTo(p.x, p.y + dy)));
            ctx.stroke();
          }, a * 2.2, 1.4);
        }
      }

      if (process.env.NODE_ENV !== "production") window.__hpRakeFrames = (window.__hpRakeFrames ?? 0) + 1;
      if (s.strokes.length && !document.hidden) {
        s.frame = requestAnimationFrame(draw);
      } else {
        s.running = false;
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
      } else if (s.strokes.length) {
        s.run();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(s.frame);
      s.running = false;
      s.run = () => {};
    };
  }, []);

  const local = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const s = state.current;
    if (s.active !== null) return;
    s.active = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.strokes.push({ pts: [local(e)], end: null });
    s.run();
  };
  const move = (e: PointerEvent) => {
    const s = state.current;
    if (e.pointerId !== s.active) return;
    const st = s.strokes[s.strokes.length - 1];
    if (!st) return;
    const p = local(e);
    const last = st.pts[st.pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) >= 3) st.pts.push(p);
  };
  const end = (e: PointerEvent) => {
    const s = state.current;
    if (e.pointerId !== s.active) return;
    s.active = null;
    const st = s.strokes[s.strokes.length - 1];
    if (st) st.end = performance.now();
  };

  return (
    <div ref={wrap} className="hp__gravel">
      <canvas
        ref={canvas}
        className="hp__gravel-canvas"
        data-cursor="Rake"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        aria-hidden
      />
      {size.h > 0 &&
        ROCKS.map((r, i) => (
          <span
            key={i}
            className={`hp__rock hp__rock--${i}`}
            style={{ left: r.x * size.w, top: r.y * size.h, width: r.rx * rockUnit(size.w, size.h) * 2.1 }}
            aria-hidden
          >
            <svg viewBox="0 0 100 60">
              <path className="hp__stone" d="M6 46 C2 30 18 12 40 8 C62 4 88 14 95 32 C99 44 92 54 76 56 L22 56 C12 56 8 52 6 46 Z" />
              <path className="hp__stone-dark" d="M8 46 C24 42 56 44 94 38 C96 48 90 55 76 56 L22 56 C12 56 9 52 8 46 Z" />
              <path className="hp__stone-light" d="M30 14 C44 8 64 9 78 18 C64 16 46 16 30 22 Z" />
            </svg>
          </span>
        ))}
      {/* On a phone there's no room beside the window, so these stand on the gravel. */}
      <div className="hp__gravel-bonsai" aria-hidden>
        <Bonsai />
      </div>
      <Lantern size="large" dusk={dusk} className="hp__gravel-lantern" />
    </div>
  );
}
