"use client";

import { useRef, useState, type MouseEvent } from "react";
import { HOOPS, MAKE_CHANCE, QUARTERS } from "@/data/athletics";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useNarrow, useReducedMotion } from "@/lib/hooks";
import { useGame } from "./game";
import QHead from "./QHead";
import Lockers from "./Lockers";
import Reel from "./Reel";

const SVG_NS = "http://www.w3.org/2000/svg";

type Pt = { x: number; y: number };
type Line = [number, number, number, number];

/** A pictogram shooter facing right, feet at the origin. Two poses: set (ball at the chest) and release (in the air). */
const POSE = {
  set: {
    head: { x: 6, y: -148 },
    lines: [
      [0, -128, -4, -72],
      [-4, -72, 12, -40],
      [12, -40, 2, 0],
      [-4, -72, -16, -38],
      [-16, -38, -12, 0],
      [0, -122, 18, -108],
      [18, -108, 24, -136],
      [0, -122, 10, -100],
      [10, -100, 20, -132],
    ] as Line[],
    ball: { x: 26, y: -150 },
  },
  release: {
    head: { x: 8, y: -156 },
    lines: [
      [2, -136, -2, -76],
      [-2, -76, 4, -38],
      [4, -38, 0, -2],
      [-2, -76, -8, -38],
      [-8, -38, -10, -4],
      [2, -130, 16, -156],
      [16, -156, 24, -184],
      [2, -130, 12, -152],
      [12, -152, 18, -180],
      [24, -184, 32, -178],
    ] as Line[],
  },
  /** Where the ball leaves the hand, at the top of the jump. */
  hand: { x: 28, y: -196 },
  jump: 34,
};

interface Layout {
  w: number;
  h: number;
  /** Sky cropped off the top of the view. */
  vy: number;
  /** Far edge of the floor. */
  baseline: number;
  rim: Pt & { r: number };
  board: { x: number; y: number; w: number; h: number };
  arc: { cx: number; cy: number; rx: number; ry: number };
  /** Shooter angles round the arc, in degrees (180 = far left, 0 = far right). */
  angles: number[];
  scale: number;
  ball: number;
}

const WIDE: Layout = {
  w: 1600,
  h: 900,
  vy: 0,
  baseline: 600,
  rim: { x: 800, y: 330, r: 46 },
  board: { x: 700, y: 190, w: 200, h: 130 },
  arc: { cx: 800, cy: 640, rx: 620, ry: 160 },
  angles: [180, 150, 118, 0, 30, 62],
  scale: 1.35,
  ball: 15,
};

const NARROW: Layout = {
  w: 800,
  h: 1000,
  vy: 130,
  baseline: 620,
  rim: { x: 400, y: 380, r: 40 },
  board: { x: 310, y: 250, w: 180, h: 120 },
  arc: { cx: 400, cy: 700, rx: 330, ry: 130 },
  angles: [180, 132, 0, 48],
  scale: 1.1,
  ball: 13,
};

interface Shooter {
  x: number;
  y: number;
  s: number;
  dir: 1 | -1;
}

function shootersFor(L: Layout): Shooter[] {
  return L.angles.map((deg) => {
    const a = (deg * Math.PI) / 180;
    const x = L.arc.cx + L.arc.rx * Math.cos(a);
    const y = L.arc.cy + L.arc.ry * Math.sin(a);
    const depth = (y - L.arc.cy) / L.arc.ry;
    return { x, y, s: L.scale * (0.8 + depth * 0.35), dir: x < L.arc.cx ? 1 : -1 };
  });
}

/** Quadratic arc from a to b whose highest point is at `apex`. */
function arcPath(a: Pt, b: Pt, apex: number) {
  const c = { x: (a.x + b.x) / 2, y: 2 * apex - (a.y + b.y) / 2 };
  return (t: number): Pt => {
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  };
}

function Figure({ pose, className }: { pose: { head: Pt; lines: Line[] }; className: string }) {
  return (
    <g className={className}>
      <circle cx={pose.head.x} cy={pose.head.y} r={14} />
      {pose.lines.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
    </g>
  );
}

/**
 * Q1: flat poster shooters on both sides of a centre hoop. An opening
 * barrage, then a shot every few seconds while the court is on screen.
 * Click the court to take your own three.
 */
export default function Court() {
  const ref = useRef<HTMLElement>(null);
  const game = useGame();
  const narrow = useNarrow();
  const reduced = useReducedMotion();
  const L = narrow ? NARROW : WIDE;
  const shooters = shootersFor(L);

  const [fg, setFg] = useState({ made: 0, att: 0 });
  const [last, setLast] = useState<"" | "make" | "miss">("");
  const [said, setSaid] = useState("");
  const userShot = useRef<(side: 1 | -1 | 0, at?: Pt) => void>(() => {});

  const resolveUser = (made: boolean) => {
    setFg((f) => ({ made: f.made + (made ? 1 : 0), att: f.att + 1 }));
    setLast(made ? "make" : "miss");
    setSaid(made ? `Splash. Three points, score ${game.getScore()}.` : "Rimmed out.");
  };

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current!;
      const svg = root.querySelector<SVGSVGElement>(".ax-court__svg")!;
      const ballLayer = svg.querySelector<SVGGElement>(".ax-court__balls")!;
      const popLayer = svg.querySelector<SVGGElement>(".ax-court__pops")!;
      const busy = shooters.map(() => false);
      const net = svg.querySelector<SVGGElement>(".ax-court__net")!;
      const rims = svg.querySelectorAll<SVGGElement>(".ax-court__rim");
      let inFlight = 0;
      let active = true;
      let stopped = false;
      let timer: gsap.core.Tween | null = null;

      const bodies = gsap.utils.toArray<SVGGElement>(".ax-shooter__body", svg);
      const sets = gsap.utils.toArray<SVGGElement>(".ax-shooter__set", svg);
      const rels = gsap.utils.toArray<SVGGElement>(".ax-shooter__rel", svg);

      const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) => {
        const n = document.createElementNS(SVG_NS, tag);
        for (const k in attrs) n.setAttribute(k, String(attrs[k]));
        parent.appendChild(n);
        return n;
      };

      const swish = () =>
        gsap.fromTo(net, { scaleY: 1 }, { scaleY: 1.28, svgOrigin: `${L.rim.x} ${L.rim.y}`, duration: 0.12, yoyo: true, repeat: 1 });

      const pop = () => {
        const t = el("text", { x: L.rim.x + gsap.utils.random(-70, 70), y: L.board.y - 24, class: "ax-court__pop" }, popLayer);
        t.textContent = "+3";
        gsap
          .timeline({ onComplete: () => t.remove() })
          .fromTo(t, { scale: 0.3, opacity: 0, svgOrigin: `${L.rim.x} ${L.board.y - 60}` }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.4)" })
          .to(t, { y: -60, opacity: 0, duration: 0.7, ease: "power1.in" }, 0.45);
      };

      /** Fly a ball along one or more arcs; returns when it lands or drops. */
      const fly = (from: Pt, made: boolean, dir: 1 | -1, done: () => void) => {
        inFlight++;
        const g = el("g", { class: "ax-ball" }, ballLayer);
        const trail = el("path", { class: "ax-ball__trail" }, g);
        el("circle", { r: L.ball, cx: 0, cy: 0, class: "ax-ball__body" }, g);
        const seams = el("path", { d: `M${-L.ball} 0H${L.ball}M0 ${-L.ball}V${L.ball}`, class: "ax-ball__seams" }, g);
        const body = [g.querySelector("circle")!, seams];
        const hist: Pt[] = [];
        let spin = 0;
        const draw = (p: Pt) => {
          spin += 9 * dir;
          body.forEach((n) => n.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${spin})`));
          hist.push(p);
          if (hist.length > 9) hist.shift();
          trail.setAttribute("d", hist.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(""));
        };

        const rimTop = { x: L.rim.x, y: L.rim.y - 4 };
        const edge = { x: L.rim.x - dir * L.rim.r, y: L.rim.y - 6 };
        const target = made ? rimTop : edge;
        const apex = Math.min(from.y, L.rim.y) - L.h * 0.24;
        const path = arcPath(from, target, apex);
        draw(from);
        const dist = Math.abs(target.x - from.x) / L.w;
        const s = { t: 0 };
        const tl = gsap.timeline({
          onComplete: () => {
            g.remove();
            inFlight--;
            done();
          },
        });
        tl.to(s, { t: 1, duration: 0.85 + dist * 0.6, ease: "none", onUpdate: () => draw(path(s.t)) });
        if (made) {
          const drop = { y: rimTop.y };
          tl.to(drop, {
            y: L.rim.y + 70,
            duration: 0.28,
            ease: "power1.in",
            onStart: () => {
              swish();
              pop();
              game.addScore(3);
            },
            onUpdate: () => draw({ x: L.rim.x, y: drop.y }),
          }).to(g, { opacity: 0, duration: 0.15 }, "-=0.1");
        } else {
          const out = arcPath(edge, { x: edge.x - dir * gsap.utils.random(120, 220), y: L.rim.y + 260 }, edge.y - 70);
          const b = { t: 0 };
          tl.add(() => void gsap.fromTo(rims, { y: 0 }, { y: 4, duration: 0.06, yoyo: true, repeat: 3 }))
            .to(b, { t: 1, duration: 0.7, ease: "none", onUpdate: () => draw(out(b.t)) })
            .to(g, { opacity: 0, duration: 0.2 }, "-=0.2");
        }
      };

      /** One shooter's jump shot. */
      const shoot = (i: number, made: boolean, done: (made: boolean) => void = () => {}) => {
        if (stopped || busy[i] || inFlight >= 8) return false;
        busy[i] = true;
        const sh = shooters[i];
        const release = { x: sh.x + sh.dir * sh.s * POSE.hand.x, y: sh.y + sh.s * (POSE.hand.y - POSE.jump) };
        gsap
          .timeline({ onComplete: () => void (busy[i] = false) })
          .to(bodies[i], { y: 8, duration: 0.16, ease: "power2.out" })
          .set(sets[i], { opacity: 0 })
          .set(rels[i], { opacity: 1 })
          .to(bodies[i], { y: -POSE.jump, duration: 0.26, ease: "power2.out" })
          .add(() => fly(release, made, sh.dir, () => done(made)))
          .to(bodies[i], { y: 0, duration: 0.34, ease: "power2.in" }, "+=0.06")
          .set(rels[i], { opacity: 0 })
          .set(sets[i], { opacity: 1 });
        return true;
      };

      const nearest = (side: 1 | -1 | 0, at?: Pt) => {
        const pool = shooters.map((s, i) => ({ s, i })).filter(({ s, i }) => !busy[i] && (side === 0 || s.dir === side));
        if (!pool.length) return -1;
        if (!at) return pool[Math.floor(Math.random() * pool.length)].i;
        return pool.sort((a, b) => Math.hypot(a.s.x - at.x, a.s.y - at.y) - Math.hypot(b.s.x - at.x, b.s.y - at.y))[0].i;
      };

      userShot.current = contextSafe!((side: 1 | -1 | 0, at?: Pt) => {
        const made = Math.random() < MAKE_CHANCE;
        if (reduced) {
          if (made) game.addScore(3);
          resolveUser(made);
          return;
        }
        // Your side's shooters may all be mid-shot: then anyone free takes it.
        let i = nearest(side, at);
        if (i < 0) i = nearest(0, at);
        if (i < 0) return;
        shoot(i, made, resolveUser);
      });

      if (reduced) return;

      // Pause the ambient loop while the court is off screen.
      ScrollTrigger.create({ trigger: svg, start: "top bottom", end: "bottom top", onToggle: (self) => (active = self.isActive) });

      const left = shooters.map((s, i) => (s.dir === 1 ? i : -1)).filter((i) => i >= 0);
      const right = shooters.map((s, i) => (s.dir === -1 ? i : -1)).filter((i) => i >= 0);
      const order: number[] = [];
      for (let k = 0; k < 10; k++) order.push((k % 2 ? right : left)[Math.floor(k / 2) % left.length]);

      const intro = gsap.timeline({ delay: 0.7 });
      intro
        .from(".ax-q1 .ax-qhead .ch", { yPercent: 110, duration: 0.8, ease: "expo.out", stagger: 0.04 }, 0)
        .from(".ax-q1 .ax-qhead__kicker, .ax-court__hud, .ax-court__hint", { opacity: 0, y: 10, duration: 0.6, stagger: 0.1 }, 0.4);
      order.forEach((i, k) => intro.add(() => void shoot(i, true), 0.1 + k * 0.3));

      const loop = () => {
        if (active && !document.hidden) {
          const i = nearest(Math.random() < 0.5 ? 1 : -1);
          if (i >= 0) shoot(i, true);
        }
        if (!stopped) timer = gsap.delayedCall(gsap.utils.random(2.1, 2.9), loop);
      };
      intro.add(() => void (timer = gsap.delayedCall(2.4, loop)));

      return () => {
        stopped = true;
        timer?.kill();
        ballLayer.replaceChildren();
        popLayer.replaceChildren();
      };
    },
    { scope: ref, dependencies: [narrow, reduced], revertOnUpdate: true },
  );

  const onCourt = (e: MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const m = svg.getScreenCTM();
    if (!m) return userShot.current(0);
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    userShot.current(p.x < L.rim.x ? 1 : -1, { x: p.x, y: p.y });
  };

  const { rim, board, arc, baseline } = L;
  const pct = fg.att ? Math.round((100 * fg.made) / fg.att) : null;

  return (
    <section ref={ref} id="q1" className="ax-q ax-q1" aria-labelledby="q1-title">
      <div className="ax-court">
        <QHead id="q1-title" n={1} title="Basketball" kicker={`${HOOPS.years} years on the court`} />

        <svg
          className="ax-court__svg"
          viewBox={`0 ${L.vy} ${L.w} ${L.h - L.vy}`}
          preserveAspectRatio="xMidYMax meet"
          onClick={onCourt}
          data-cursor="Shoot"
          data-cursor-color="#141100"
          data-cursor-ink="#FFD21F"
          aria-hidden
        >
          {/* Floor */}
          <rect className="ax-court__floor" x={-L.w} y={baseline} width={L.w * 3} height={L.h - baseline + 400} />
          <g className="ax-court__lines">
            <line x1={-L.w} y1={baseline} x2={L.w * 2} y2={baseline} />
            <path d={`M${rim.x - rim.r * 2.2} ${baseline} L${rim.x - rim.r * 3.2} ${arc.cy + arc.ry * 0.55} H${rim.x + rim.r * 3.2} L${rim.x + rim.r * 2.2} ${baseline}`} />
            <path d={`M${rim.x - rim.r * 3.2} ${arc.cy + arc.ry * 0.55} A${rim.r * 3.2} ${rim.r * 1.1} 0 0 0 ${rim.x + rim.r * 3.2} ${arc.cy + arc.ry * 0.55}`} />
            <path d={`M${arc.cx - arc.rx} ${baseline} V${arc.cy} A${arc.rx} ${arc.ry} 0 0 0 ${arc.cx + arc.rx} ${arc.cy} V${baseline}`} />
          </g>

          {/* Hoop: pole, board, back of the rim */}
          <rect className="ax-court__pole" x={rim.x - 9} y={board.y + board.h} width={18} height={baseline - board.y - board.h + 8} />
          <rect className="ax-court__board" x={board.x} y={board.y} width={board.w} height={board.h} rx={4} />
          <rect className="ax-court__square" x={rim.x - board.w * 0.18} y={board.y + board.h * 0.42} width={board.w * 0.36} height={board.h * 0.42} />
          <g className="ax-court__rim">
            <path className="ax-court__rim-back" d={`M${rim.x - rim.r} ${rim.y} A${rim.r} ${rim.r * 0.2} 0 0 1 ${rim.x + rim.r} ${rim.y}`} />
          </g>

          {/* Shooters */}
          {shooters.map((s, i) => (
            <g key={i} className="ax-shooter" transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${(s.dir * s.s).toFixed(3)} ${s.s.toFixed(3)})`}>
              <ellipse className="ax-shooter__shadow" cx={0} cy={2} rx={26} ry={5} />
              <g className="ax-shooter__body">
                <g className="ax-shooter__set">
                  <Figure pose={POSE.set} className="ax-shooter__fig" />
                  <circle className="ax-shooter__ball" cx={POSE.set.ball.x} cy={POSE.set.ball.y} r={L.ball / s.s} />
                </g>
                <g className="ax-shooter__rel" opacity={0}>
                  <Figure pose={POSE.release} className="ax-shooter__fig" />
                </g>
              </g>
            </g>
          ))}

          <g className="ax-court__balls" />

          {/* Net and the front of the rim, in front of the ball */}
          <g className="ax-court__net">
            {[-1, -0.5, 0, 0.5, 1].map((k) => (
              <line key={k} x1={rim.x + k * rim.r} y1={rim.y} x2={rim.x + k * rim.r * 0.6} y2={rim.y + rim.r * 1.5} />
            ))}
            {[0.5, 1].map((k) => (
              <line key={k} x1={rim.x - rim.r * (1 - 0.4 * k * 0.75)} y1={rim.y + rim.r * 0.75 * k} x2={rim.x + rim.r * (1 - 0.4 * k * 0.75)} y2={rim.y + rim.r * 0.75 * k} />
            ))}
          </g>
          <g className="ax-court__rim">
            <path className="ax-court__rim-front" d={`M${rim.x - rim.r} ${rim.y} A${rim.r} ${rim.r * 0.2} 0 0 0 ${rim.x + rim.r} ${rim.y}`} />
          </g>
          <g className="ax-court__pops" />
        </svg>

        <div className="ax-court__hud">
          <span className="ax-court__fg">
            You {fg.made}/{fg.att}
            <b>{pct == null ? "—" : `${pct}%`}</b>
          </span>
          {last && (
            <span key={fg.att} className="ax-court__last" data-kind={last}>
              {last === "make" ? "Splash!" : "Rimmed out"}
            </span>
          )}
          <button type="button" className="ax-court__btn" onClick={() => userShot.current(0)}>
            Shoot a three
          </button>
        </div>
        <p className="ax-court__hint" aria-hidden>
          Click the court to shoot
        </p>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>

      <div className="ax-q1__more">
        <Lockers />
        <Reel quarter={QUARTERS[0]} n={1} />
      </div>
    </section>
  );
}
