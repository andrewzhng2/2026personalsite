"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { gsap } from "@/lib/gsap";
import Lantern from "./Lantern";

/** A small seeded random, so the blossom is the same on the server and in the browser. */
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** Blossom clouds on the cherry: [cx, cy, spread, count] in the tree's 600 × 420 drawing. */
const CLUSTERS: [number, number, number, number][] = [
  [120, 250, 46, 9],
  [205, 185, 52, 11],
  [300, 140, 54, 12],
  [395, 105, 50, 11],
  [480, 92, 44, 9],
  [555, 98, 34, 7],
  [250, 230, 40, 8],
  [350, 190, 38, 7],
  [60, 300, 40, 7],
];
const PINKS = ["hp__bloom--deep", "hp__bloom--mid", "hp__bloom--pale"] as const;

const BLOSSOM = (() => {
  const r = seeded(7);
  const out: { cx: number; cy: number; r: number; tone: (typeof PINKS)[number] }[] = [];
  // Back to front: deep tones low and large, pale ones small and on top.
  PINKS.forEach((tone, layer) => {
    for (const [cx, cy, spread, n] of CLUSTERS) {
      for (let i = 0; i < n - layer * 2; i++) {
        const a = r() * Math.PI * 2;
        const d = r() * spread;
        out.push({
          cx: +(cx + Math.cos(a) * d).toFixed(1),
          cy: +(cy + Math.sin(a) * d * 0.7 - layer * 6).toFixed(1),
          r: +((22 - layer * 6) * (0.6 + r() * 0.6)).toFixed(1),
          tone,
        });
      }
    }
  });
  return out;
})();

/** How fast a sweep across the tree has to be to shake it, in px per ms. */
const SHAKE_SPEED = 1.2;

const depth = (d: number) => ({ "--depth": d }) as CSSProperties;

/**
 * The zen garden behind the temple, as layers of cut paper: sky, misty
 * hills, a far pagoda, a cherry tree arching in from the corner, a bonsai on
 * its rock and two stone lanterns. Layers drift a little with the pointer.
 */
export default function Scenery({
  dusk,
  onTreeShake,
}: {
  dusk: boolean;
  onTreeShake: (x: number, y: number) => void;
}) {
  const tree = useRef<SVGGElement>(null);
  const last = useRef<{ x: number; y: number; t: number } | null>(null);
  const shaken = useRef(0);

  const shake = (x: number, y: number) => {
    const now = performance.now();
    if (now - shaken.current < 1000) return;
    shaken.current = now;
    onTreeShake(x, y);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(tree.current, { rotation: -1.2 }, { rotation: 0, duration: 1.6, ease: "elastic.out(1.2, 0.25)", svgOrigin: "0 420" });
    }
  };

  const sweep = (e: PointerEvent) => {
    const now = performance.now();
    const prev = last.current;
    last.current = { x: e.clientX, y: e.clientY, t: now };
    if (!prev || now - prev.t > 100) return;
    const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / Math.max(1, now - prev.t);
    if (speed > SHAKE_SPEED) shake(e.clientX, e.clientY);
  };

  return (
    <>
      <div className="hp__sky" />

      <svg className="hp__layer hp__hills hp__hills--far" style={depth(0.1)} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden>
        <path d="M0 120 C120 60 210 70 300 95 C390 120 460 40 560 50 C660 60 720 110 820 90 C900 74 950 60 1000 70 L1000 200 L0 200 Z" />
      </svg>
      <svg className="hp__layer hp__pagoda" style={depth(0.15)} viewBox="0 0 120 200" aria-hidden>
        <path d="M58 0 L62 0 L62 22 L58 22 Z" />
        {[0, 1, 2].map((i) => {
          const y = 22 + i * 50;
          const w = 34 + i * 10;
          return (
            <g key={i}>
              <path d={`M${60 - w - 8} ${y + 22} Q60 ${y + 8} ${60 + w + 8} ${y + 22} L${60 + w} ${y + 14} Q60 ${y + 2} ${60 - w} ${y + 14} Z`} />
              <rect x={60 - w * 0.6} y={y + 20} width={w * 1.2} height={30} />
            </g>
          );
        })}
      </svg>
      <svg className="hp__layer hp__hills hp__hills--mid" style={depth(0.2)} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden>
        <path d="M0 140 C100 110 180 100 260 120 C340 140 400 130 470 120 C560 108 620 140 720 135 C820 130 900 100 1000 110 L1000 200 L0 200 Z" />
      </svg>
      <svg className="hp__layer hp__hills hp__hills--near" style={depth(0.3)} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden>
        <path d="M0 170 C150 150 260 160 380 168 C500 176 560 160 680 158 C800 156 880 168 1000 160 L1000 200 L0 200 Z" />
      </svg>

      <svg className="hp__layer hp__tree" style={depth(0.6)} viewBox="0 0 600 420" aria-hidden>
        <g ref={tree}>
          <g className="hp__bark">
            <path d="M-30 420 C20 360 70 320 130 270 C190 220 250 180 330 140" strokeWidth={30} />
            <path d="M330 140 C400 110 470 95 560 92" strokeWidth={16} />
            <path d="M150 255 C170 220 200 200 240 190" strokeWidth={10} />
            <path d="M260 175 C300 170 330 180 360 190" strokeWidth={8} />
            <path d="M60 330 C70 310 80 300 100 292" strokeWidth={8} />
          </g>
          {BLOSSOM.map((b, i) => (
            <circle key={i} className={b.tone} cx={b.cx} cy={b.cy} r={b.r} />
          ))}
        </g>
        <path
          className="hp__tree-hit"
          d="M0 200 C60 120 200 40 360 40 C460 40 600 40 600 80 L600 150 C500 160 400 200 300 250 C220 290 120 340 40 380 L0 380 Z"
          onPointerDown={(e) => shake(e.clientX, e.clientY)}
          onPointerMove={sweep}
          data-cursor="Shake"
        />
      </svg>

      <div className="hp__layer hp__bonsai" style={depth(0.45)} aria-hidden>
        <Bonsai />
      </div>

      <Lantern size="small" dusk={dusk} className="hp__layer" />
      <Lantern size="large" dusk={dusk} className="hp__layer" />
    </>
  );
}

/** A cloud-pruned bonsai on its flat rock. */
export function Bonsai() {
  return (
    <svg viewBox="0 0 200 150">
      <path className="hp__stone" d="M20 150 C14 128 30 112 58 108 C90 104 130 104 160 112 C184 118 192 134 186 150 Z" />
      <path className="hp__stone-dark" d="M24 150 C40 140 80 136 110 140 C140 144 170 142 186 150 Z" />
      <path className="hp__bark" d="M100 110 C96 92 112 82 104 66 C96 52 80 50 86 34" strokeWidth={9} fill="none" />
      <path className="hp__bark" d="M104 66 C120 60 136 62 146 54" strokeWidth={5} fill="none" />
      <ellipse className="hp__pad hp__pad--dark" cx={84} cy={30} rx={36} ry={14} />
      <ellipse className="hp__pad" cx={80} cy={24} rx={28} ry={10} />
      <ellipse className="hp__pad hp__pad--dark" cx={148} cy={52} rx={30} ry={11} />
      <ellipse className="hp__pad" cx={146} cy={47} rx={22} ry={8} />
      <ellipse className="hp__pad hp__pad--dark" cx={60} cy={72} rx={26} ry={10} />
      <ellipse className="hp__pad" cx={58} cy={68} rx={19} ry={7} />
    </svg>
  );
}

/** The stone steps the window stands on. */
export function Plinth() {
  return (
    <svg className="hp__plinth" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden>
      <rect className="hp__stone" x={14} y={0} width={92} height={10} />
      <rect className="hp__stone" x={7} y={10} width={106} height={10} />
      <rect className="hp__stone" x={0} y={20} width={120} height={10} />
      <rect className="hp__stone-dark" x={14} y={9} width={92} height={1} />
      <rect className="hp__stone-dark" x={7} y={19} width={106} height={1} />
      <rect className="hp__stone-dark" x={0} y={29} width={120} height={1} />
    </svg>
  );
}
