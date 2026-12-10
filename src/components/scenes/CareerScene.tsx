"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { typeInto } from "@/lib/type";
import SceneFrame, { type SceneProps } from "./SceneFrame";

type Node = { id: string; x: number; y: number; w: number; h: number; label: string; sub: string; hub?: boolean };
type Layout = { key: string; w: number; h: number; nodes: Node[]; edges: { id: string; d: string }[] };

// Placeholder system: edit labels freely (they're shared by both layouts).
const LABELS = {
  edu: ["queens_u", "Computer Science"],
  hub: ["solutions_architect", "problems → systems"],
  cloud: ["cloud", "infrastructure"],
  data: ["data", "pipelines"],
  ai: ["ai", "applied"],
  people: ["people", "the actual point"],
} as const;
const OUT_IDS = ["cloud", "data", "ai", "people"] as const;
const node = (id: keyof typeof LABELS, x: number, y: number, w: number, h: number, hub = false): Node => ({
  id, x, y, w, h, label: LABELS[id][0], sub: LABELS[id][1], hub,
});

/** Desktop: left to right, the role fanning out to four outputs. */
const WIDE: Layout = (() => {
  const edu = node("edu", 40, 274, 260, 92);
  const hub = node("hub", 450, 258, 300, 124, true);
  const outs = OUT_IDS.map((id, i) => node(id, 910, 64 + i * 146, 250, 76));
  return {
    key: "wide", w: 1200, h: 640,
    nodes: [edu, hub, ...outs],
    edges: [
      { id: "w-edu", d: `M${edu.x + edu.w} 320 H${hub.x}` },
      ...outs.map((o) => {
        const y = o.y + o.h / 2;
        return { id: `w-${o.id}`, d: `M${hub.x + hub.w} 320 C ${hub.x + hub.w + 90} 320, ${o.x - 90} ${y}, ${o.x} ${y}` };
      }),
    ],
  };
})();

/** Phone: top to bottom, outputs in a 2×2 grid fed by a central trunk. */
const TALL: Layout = (() => {
  const edu = node("edu", 160, 20, 280, 96);
  const hub = node("hub", 110, 240, 380, 124, true);
  const outs = OUT_IDS.map((id, i) => node(id, i % 2 ? 330 : 10, 520 + Math.floor(i / 2) * 190, 260, 96));
  return {
    key: "tall", w: 600, h: 820,
    nodes: [edu, hub, ...outs],
    edges: [
      { id: "t-edu", d: `M300 ${edu.y + edu.h} V${hub.y}` },
      ...outs.map((o, i) => {
        const y = o.y + o.h / 2;
        return { id: `t-${o.id}`, d: `M300 ${hub.y + hub.h} V${y} H${i % 2 ? o.x : o.x + o.w}` };
      }),
    ],
  };
})();

const TERMINAL = [
  "~ $ deploy --target=life",
  "  ✓ compiled curiosity",
  "  ✓ linked people + systems",
  "  ● status: building",
];

/** Career: a living architecture diagram. Data pulses from school, through the role, out to everything it touches. */
export default function CareerScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const el = ref.current!;
      const tl = gsap.timeline({ delay: 0.15 });

      tl.from(".career__grid", { opacity: 0, duration: 1.2 }, 0)
        .from(".career__title .ch-line", { yPercent: 105, duration: 1, ease: "expo.out" }, 0.1);

      el.querySelectorAll<SVGRectElement>(".node__box").forEach((r, i) => {
        const len = 2 * (r.width.baseVal.value + r.height.baseVal.value);
        tl.fromTo(r, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.3 + i * 0.12);
      });
      tl.from(".node__fill", { opacity: 0, duration: 0.6, stagger: 0.12 }, 0.6)
        .from(".node__text", { opacity: 0, x: -8, duration: 0.5, stagger: 0.12 }, 0.7)
        .fromTo(".edge", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.1 }, 0.9)
        .from(".pulse", { opacity: 0, duration: 0.4, stagger: 0.1 }, 1.8);

      const restore = typeInto(tl, el, ".term__line", { cps: 42, gap: 0.18, at: 0.6 });
      return restore;
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="career" standalone={standalone}>
      <div className="career__grid" aria-hidden />

      <pre className="career__term" aria-label="Terminal">
        {TERMINAL.map((t, i) => (
          <span key={i} className="term__line" data-text={t}>
            {t}
          </span>
        ))}
      </pre>

      {[WIDE, TALL].map((L) => (
        <svg
          key={L.key}
          className={`career__diagram career__diagram--${L.key}`}
          viewBox={`0 0 ${L.w} ${L.h}`}
          role="img"
          aria-label="Queen's Computer Science, into Solutions Architect, out to cloud, data, AI and people"
        >
          <defs>
            <filter id={`career-glow-${L.key}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {L.edges.map((e) => (
            <path key={e.id} id={e.id} className="edge" d={e.d} pathLength={1} />
          ))}

          {L.nodes.map((n) => (
            <g key={n.id} className={`node ${n.hub ? "node--hub" : ""}`}>
              <rect className="node__fill" x={n.x} y={n.y} width={n.w} height={n.h} rx={10} />
              <rect className="node__box" x={n.x} y={n.y} width={n.w} height={n.h} rx={10} />
              <g className="node__text">
                <circle cx={n.x + 22} cy={n.y + n.h / 2 - 12} r={4} className="node__led" />
                <text x={n.x + 36} y={n.y + n.h / 2 - 6} className="node__label">
                  {n.label}
                </text>
                <text x={n.x + 36} y={n.y + n.h / 2 + 20} className="node__sub">
                  {n.sub}
                </text>
              </g>
            </g>
          ))}

          {active &&
            L.edges.map((e, i) => (
              <circle key={e.id} r={4.5} className="pulse" filter={`url(#career-glow-${L.key})`}>
                <animateMotion dur={`${2 + (i % 3) * 0.35}s`} begin={`${i * 0.4}s`} repeatCount="indefinite" rotate="auto">
                  <mpath href={`#${e.id}`} />
                </animateMotion>
              </circle>
            ))}
        </svg>
      ))}

      <h2 className="career__title">
        <span className="ch-mask">
          <span className="ch-line">
            career<span className="caret">_</span>
          </span>
        </span>
      </h2>
      <p className="career__status">
        <i aria-hidden /> v2026.12 · all systems nominal
      </p>
    </SceneFrame>
  );
}
