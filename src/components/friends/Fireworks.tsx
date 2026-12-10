"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { createPool } from "./particles";
import { isTap, type PointerSample } from "./tap";

const COLORS = ["#FFE27A", "#E8323C", "#1FB5A8", "#FFF4E0", "#FF7A1A", "#FF8FB1"];
const GRAVITY = 160;
const CAP = 1400;
/** Clicks on these never launch a firework. */
const NOT_SKY = "button, a, input, [role=button], .fr-ride, .fr-crowd, .fr-ticket, .fr-game";

interface FireworksApi {
  /** Launch a shell from the bottom of the screen that bursts at (x, y), in viewport px. */
  launch: (x: number, y: number) => void;
  /** Burst sparks that settle into the shape of each glyph in `chars`. Resolves when they let go. */
  spell: (chars: HTMLElement[]) => Promise<void>;
}

const FireworksContext = createContext<FireworksApi>({ launch: () => {}, spell: async () => {} });
export const useFireworks = () => useContext(FireworksContext);

interface Shell {
  x: number;
  /** Page y (scroll-independent). */
  y: number;
  ty: number;
  vy: number;
  color: string;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/**
 * One fixed canvas over the sky for every firework on the page: the intro
 * that spells FRIENDS, the ambient bursts, and the ones you launch by clicking
 * the sky. Sparks live in page coordinates, so they stay put in the sky as you
 * scroll; nothing is drawn below the top of the photo booth.
 */
export function Fireworks({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  const impl = useRef<FireworksApi | null>(null);
  const [api] = useState<FireworksApi>(() => ({
    launch: (x, y) => impl.current?.launch(x, y),
    spell: (chars) => impl.current?.spell(chars) ?? Promise.resolve(),
  }));

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || still) return;

    const pool = createPool(CAP);
    const shells: Shell[] = [];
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
        const v = rand(160, 340);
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

      const sy = scrollY;
      const booth = document.getElementById("fr-booth");
      const floor = booth ? booth.getBoundingClientRect().top : innerHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, innerWidth, Math.max(0, floor));
      ctx.clip();
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "lighter";
      pool.each((p) => {
        const fade = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.4));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.tx !== undefined ? 3 : 2.6;
        ctx.beginPath();
        ctx.moveTo(p.px ?? p.x, (p.py ?? p.y) - sy);
        ctx.lineTo(p.x + 0.01, p.y - sy);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      for (const s of shells) {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y - sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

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
      const from = scrollY + innerHeight + 10;
      const ty = scrollY + y;
      shells.push({ x: x + rand(-6, 6), y: from, ty, vy: -Math.max(700, (from - ty) * 1.4), color: pick(COLORS) });
      wake();
    };

    const spell = (chars: HTMLElement[]) =>
      new Promise<void>((resolve) => {
        const targets: [number, number][] = [];
        const off = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        for (const el of chars) {
          const r = el.getBoundingClientRect();
          if (!off || !r.width) continue;
          const cs = getComputedStyle(el);
          // Glyphs overflow a tight line box: give them room on every side.
          const pad = Math.ceil(parseFloat(cs.fontSize) * 0.4);
          off.canvas.width = Math.ceil(r.width) + pad * 2;
          off.canvas.height = Math.ceil(r.height) + pad * 2;
          off.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          // CSS centres the font's ascent + descent in the line box; match its baseline.
          const m = off.measureText(el.textContent ?? "");
          off.fillText(el.textContent ?? "", pad, pad + r.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
          const w = off.canvas.width;
          const h = off.canvas.height;
          const data = off.getImageData(0, 0, w, h).data;
          const ink = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 128;
          // Trace the outline of each glyph: it reads as a word with far fewer sparks than a fill.
          const step = 3;
          for (let y = 0; y < h; y += step)
            for (let x = 0; x < w; x += step)
              if (ink(x, y) && !(ink(x - step, y) && ink(x + step, y) && ink(x, y - step) && ink(x, y + step))) targets.push([r.left + x - pad, scrollY + r.top + y - pad]);
        }
        // Keep it inside the pool, leaving room for a few bursts: thin evenly, not at random.
        const room = CAP - 420;
        if (targets.length > room) {
          const k = targets.length / room;
          const kept = Array.from({ length: room }, (_, i) => targets[Math.floor(i * k)]);
          targets.length = 0;
          targets.push(...kept);
        }

        // Three shells burst along the word; each spark flies to a point on a letter.
        const left = Math.min(...targets.map((t) => t[0]));
        const right = Math.max(...targets.map((t) => t[0]));
        const cy = targets.reduce((s, t) => s + t[1], 0) / (targets.length || 1);
        const centres = [0.18, 0.5, 0.82].map((f) => left + (right - left) * f);
        centres.forEach((cx, i) => {
          const from = scrollY + innerHeight + 10;
          shells.push({ x: cx, y: from + i * 120, ty: cy - 40, vy: -1300, color: COLORS[i] });
        });
        wake();
        const settle = window.setTimeout(() => {
          targets.forEach(([tx, ty], i) => {
            const cx = centres[Math.min(2, Math.floor(((tx - left) / (right - left || 1)) * 3))];
            const a = Math.random() * Math.PI * 2;
            pool.spawn({ x: cx, y: cy - 40, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, life: 0, maxLife: 3.4, color: i % 4 ? "#FFE27A" : "#FFF4E0", tx, ty });
          });
          wake();
        }, 700);
        const letGo = window.setTimeout(() => {
          pool.release();
          resolve();
        }, 2300);
        cleanups.push(() => {
          clearTimeout(settle);
          clearTimeout(letGo);
        });
      });

    const cleanups: (() => void)[] = [];

    // Tap the sky, launch a firework. Never from a button, a ride or the booth,
    // and never from a swipe: on touch screens every scroll starts with a press.
    let press: (PointerSample & { id: number }) | null = null;
    const onDown = (e: PointerEvent) => {
      press = null;
      if (!e.isPrimary || e.button !== 0) return;
      const t = e.target as Element | null;
      if (!t?.closest(".fr") || t.closest(NOT_SKY)) return;
      const booth = document.getElementById("fr-booth");
      if (booth && e.clientY >= booth.getBoundingClientRect().top) return;
      press = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    };
    const onUp = (e: PointerEvent) => {
      const p = press;
      press = null;
      if (p && e.pointerId === p.id && isTap(p, { x: e.clientX, y: e.clientY, t: e.timeStamp })) launch(e.clientX, e.clientY);
    };
    const onCancel = () => {
      press = null;
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onCancel);

    // Every few seconds, one goes up on its own while the park is on screen.
    let ambient = 0;
    const park = ScrollTrigger.create({ trigger: "#fr-hero", endTrigger: "#fr-big4", start: "top bottom", end: "bottom top" });
    const tick = () => {
      if (park.isActive && !document.hidden) launch(rand(0.12, 0.88) * innerWidth, rand(0.12, 0.42) * innerHeight);
      ambient = window.setTimeout(tick, rand(4000, 7000));
    };
    ambient = window.setTimeout(tick, 5200);

    impl.current = { launch, spell };

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(ambient);
      cleanups.forEach((fn) => fn());
      park.kill();
      removeEventListener("resize", resize);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      impl.current = null;
    };
  }, [still]);

  return (
    <FireworksContext.Provider value={api}>
      <canvas ref={canvas} className="fr-sky" aria-hidden hidden={still} />
      {children}
    </FireworksContext.Provider>
  );
}
