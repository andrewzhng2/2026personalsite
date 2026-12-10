"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { createPool } from "@/components/friends/particles";
import { HORSE_BOX, HORSE_FILL, HORSE_LEGS, LEG_WIDTH } from "./horse";

const COLORS = ["#FFD166", "#E8323C", "#FF8A3D", "#FFF4E0", "#D9A441", "#FF5A4E"];
const GRAVITY = 150;
const CAP = 1500;

export interface SkyHandle {
  /** A firework from the bottom of the screen, bursting at (x, y) in viewport px. */
  launch: (x: number, y: number) => void;
  /** Bursts that settle into a galloping horse filling `box` (viewport px). Resolves when it lets go. */
  horse: (box: { left: number; top: number; width: number; height: number }) => Promise<void>;
}

interface Shell {
  x: number;
  y: number;
  ty: number;
  vy: number;
  color: string;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Points along the outline of the horse, drawn into a box of w × h px. */
function horsePoints(w: number, h: number): [number, number][] {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.canvas.width = Math.ceil(w);
  ctx.canvas.height = Math.ceil(h);
  const k = Math.min(w / HORSE_BOX.w, h / HORSE_BOX.h);
  ctx.translate((w - HORSE_BOX.w * k) / 2, (h - HORSE_BOX.h * k) / 2);
  ctx.scale(k, k);
  for (const d of HORSE_FILL) ctx.fill(new Path2D(d));
  ctx.lineWidth = LEG_WIDTH;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const d of HORSE_LEGS) ctx.stroke(new Path2D(d));
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const ink = (x: number, y: number) => x >= 0 && y >= 0 && x < cw && y < ch && data[(y * cw + x) * 4 + 3] > 128;
  const pts: [number, number][] = [];
  const step = Math.max(2, Math.round(Math.min(cw, ch) / 90));
  for (let y = 0; y < ch; y += step)
    for (let x = 0; x < cw; x += step) if (ink(x, y) && !(ink(x - step, y) && ink(x + step, y) && ink(x, y - step) && ink(x, y + step))) pts.push([x, y]);
  return pts;
}

/**
 * New Year fireworks over Markham: one fixed canvas over the page. Tap the
 * sky to launch one; the finale draws a horse. Nothing with reduced motion.
 */
export default function Sky({ ref }: { ref?: Ref<SkyHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const impl = useRef<SkyHandle | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      launch: (x, y) => impl.current?.launch(x, y),
      horse: (box) => impl.current?.horse(box) ?? Promise.resolve(),
    }),
    [],
  );

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || still) return;

    const pool = createPool(CAP);
    const shells: Shell[] = [];
    const timers: number[] = [];
    let raf = 0;
    let last = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
    };
    resize();
    addEventListener("resize", resize);

    const burst = (x: number, y: number, color: string) => {
      const n = Math.round(rand(70, 110));
      const second = Math.random() < 0.4 ? pick(COLORS) : color;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
        const v = rand(150, 320);
        pool.spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, maxLife: rand(1.1, 1.9), color: i % 3 ? color : second });
      }
    };

    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000 || 0.016, 0.05);
      last = t;
      pool.step(dt, GRAVITY);
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.y += s.vy * dt;
        if (s.y <= s.ty) {
          burst(s.x, s.ty, s.color);
          shells.splice(i, 1);
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "lighter";
      pool.each((p) => {
        const fade = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.4));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.tx !== undefined ? 2.6 : 2.4;
        ctx.beginPath();
        ctx.moveTo(p.px ?? p.x, p.py ?? p.y);
        ctx.lineTo(p.x + 0.01, p.y);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      for (const s of shells) {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (pool.alive() || shells.length) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
      }
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const launch = (x: number, y: number) => {
      const from = innerHeight + 10;
      shells.push({ x: x + rand(-6, 6), y: from, ty: y, vy: -Math.max(700, (from - y) * 1.4), color: pick(COLORS) });
      wake();
    };

    const horse = (box: { left: number; top: number; width: number; height: number }) =>
      new Promise<void>((resolve) => {
        let targets = horsePoints(box.width, box.height).map(([x, y]) => [box.left + x, box.top + y] as [number, number]);
        const room = CAP - 400;
        if (targets.length > room) {
          const k = targets.length / room;
          targets = Array.from({ length: room }, (_, i) => targets[Math.floor(i * k)]);
        }
        const cy = box.top + box.height / 2;
        const centres = [0.25, 0.5, 0.75].map((f) => box.left + box.width * f);
        centres.forEach((cx, i) => shells.push({ x: cx, y: innerHeight + 10 + i * 110, ty: cy, vy: -1300, color: COLORS[i] }));
        wake();
        timers.push(
          window.setTimeout(() => {
            targets.forEach(([tx, ty], i) => {
              const cx = centres[Math.min(2, Math.floor(((tx - box.left) / box.width) * 3))];
              const a = Math.random() * Math.PI * 2;
              pool.spawn({ x: cx, y: cy, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, life: 0, maxLife: 3.6, color: i % 4 ? "#FFD166" : "#FF5A4E", tx, ty });
            });
            wake();
          }, 650),
          window.setTimeout(() => {
            pool.release();
            resolve();
          }, 2500),
        );
      });

    impl.current = { launch, horse };
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      removeEventListener("resize", resize);
      impl.current = null;
    };
  }, [still]);

  return <canvas ref={canvas} className="fm-fireworks" aria-hidden hidden={still} />;
}
