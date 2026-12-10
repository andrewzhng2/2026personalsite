"use client";

import { useRef } from "react";
import { CLIMB, QUARTERS } from "@/data/athletics";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNarrow, useReducedMotion } from "@/lib/hooks";
import QHead from "./QHead";
import Moves from "./Moves";
import GradeLadder from "./GradeLadder";
import Reel from "./Reel";

type Line = [number, number, number, number];

/** A climber from behind, harness at the origin. Pose B is pose A mirrored. */
const POSE_A: Line[] = [
  [0, 0, 0, -38],
  [0, -34, -16, -52],
  [-16, -52, -20, -72],
  [0, -34, 16, -30],
  [16, -30, 24, -44],
  [0, 0, -18, 10],
  [-18, 10, -16, 30],
  [0, 0, 10, 18],
  [10, 18, 12, 40],
];
const POSE_B: Line[] = POSE_A.map(([a, b, c, d]) => [-a, b, -c, d]);

/** The wall is 30 m tall: progress 0–1 maps to this. */
const WALL_M = 30;
const START_Y = 900;
const TOP_Y = 118;
const BOLTS_Y = [820, 690, 560, 430, 300, 175];
const WALL = "M120 1000 L150 700 L110 520 L170 330 L150 160 L230 60 L380 30 L520 8 L650 40 L780 18 L860 140 L840 330 L900 520 L860 720 L890 1000Z";

const ROUTES = [
  // The left climber is faster and tops out first.
  { id: "a", x: 430, rope: "#FF5FA8", head: "#E0312B", place: "1st", jitter: [0, 8, -10, 6, -6, 4] },
  { id: "b", x: 670, rope: "#FF8A3D", head: "#FFD21F", place: "2nd", jitter: [4, -8, 6, -4, 10, -2] },
];

const harness = (x: number, p: number) => ({ x: x + Math.sin(p * Math.PI * 6) * 14, y: START_Y + (TOP_Y - START_Y) * p });

function Climber({ x, head, flip = false }: { x: number; head: string; flip?: boolean }) {
  const pose = (lines: Line[], cls: string) => (
    <g className={cls}>
      <circle cx={0} cy={-50} r={9} style={{ fill: head }} />
      {lines.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
    </g>
  );
  const h = harness(x, 0);
  return (
    <g className="ax-climber" transform={`translate(${h.x} ${h.y})`}>
      {pose(flip ? POSE_B : POSE_A, "ax-climber__a")}
      {pose(flip ? POSE_A : POSE_B, "ax-climber__b")}
    </g>
  );
}

/** Sandstone wall, golden hour. Static art behind the routes. */
function Wall() {
  return (
    <>
      <defs>
        <linearGradient id="ax-rock" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#E9A752" />
          <stop offset="0.45" stopColor="#C9773A" />
          <stop offset="1" stopColor="#8E4A2A" />
        </linearGradient>
        <linearGradient id="ax-rock-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#2A1420" stopOpacity="0.45" />
        </linearGradient>
        <filter id="ax-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0.35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <path className="ax-wall__far" d="M-900 700 L-700 560 L-520 640 L-300 520 L-120 600 L90 560 L160 600 L240 700Z M760 700 L860 500 L940 560 L1100 470 L1300 580 L1500 500 L1900 640 L1900 700Z" />
      <path d={WALL} fill="url(#ax-rock)" />
      <path d={WALL} fill="url(#ax-rock-shade)" />
      <path d={WALL} filter="url(#ax-grain)" />
      <g className="ax-wall__strata">
        <path d="M130 820 Q320 790 500 830 T880 800 L880 840 Q700 860 500 868 T130 850Z" />
        <path d="M120 600 Q330 560 520 610 T900 580 L900 610 Q700 640 520 640 T120 625Z" />
        <path d="M160 380 Q360 350 520 390 T850 360 L846 384 Q690 410 520 412 T166 400Z" />
        <path d="M200 170 Q380 140 540 180 T840 160 L850 180 Q680 210 540 206 T200 186Z" />
      </g>
      <g className="ax-wall__granite">
        <path d="M680 420 L760 380 L820 450 L790 560 L700 540Z" />
        <path d="M180 220 L250 190 L300 260 L240 320 L190 290Z" />
      </g>
      <g className="ax-wall__cracks">
        <path d="M500 20 L510 120 L494 220 L512 330 L500 470" />
        <path d="M760 120 L748 220 L770 300" />
        <path d="M250 560 L262 660 L246 760 L258 880" />
        <path d="M820 640 L800 760 L812 900" />
      </g>
      <g className="ax-wall__ledges">
        <path d="M150 700 L240 690" />
        <path d="M110 520 L200 512" />
        <path d="M860 720 L780 712" />
        <path d="M520 8 L600 22" />
      </g>
      <g className="ax-wall__lichen">
        {[
          [210, 450],
          [300, 120],
          [720, 260],
          [820, 820],
          [560, 720],
          [460, 260],
          [170, 900],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={7} cx={0} cy={0} />
            <circle r={5} cx={9} cy={4} />
            <circle r={4} cx={-6} cy={8} />
            <circle r={3} cx={6} cy={-7} />
          </g>
        ))}
      </g>
      <path className="ax-wall__ground" d="M-900 950 Q-400 925 0 960 Q250 930 500 950 T1000 940 Q1400 920 1900 950 V1200 H-900Z" />
      <g className="ax-wall__pines">
        {[
          [-420, 1000, 1.4],
          [-300, 1000, 1.05],
          [-170, 1000, 1.25],
          [-40, 1000, 0.95],
          [30, 1000, 1.2],
          [90, 1000, 0.9],
          [930, 1000, 1.3],
          [870, 1000, 0.85],
          [985, 1000, 1],
          [1090, 1000, 1.15],
          [1220, 1000, 1.35],
          [1340, 1000, 1],
          [1440, 1000, 1.3],
        ].map(([x, y, s], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -230 L26 -170 L14 -170 L40 -110 L22 -110 L50 -40 L6 -40 V0 H-6 V-40 L-50 -40 L-22 -110 L-40 -110 L-14 -170 L-26 -170Z" />
        ))}
      </g>
    </>
  );
}

/**
 * Q2: a golden-hour crag. Scroll down and the climbers lead up their
 * routes, clipping each quickdraw as they pass it; scroll up and they lower
 * back down.
 */
export default function Crag() {
  const ref = useRef<HTMLElement>(null);
  const narrow = useNarrow();
  const reduced = useReducedMotion();
  const routes = narrow ? ROUTES.slice(0, 1) : ROUTES;

  useGSAP(
    () => {
      const root = ref.current!;
      const pin = root.querySelector<HTMLElement>(".ax-crag__pin")!;
      const climbers = gsap.utils.toArray<SVGGElement>(".ax-climber", root);
      const ropes = gsap.utils.toArray<SVGPathElement>(".ax-rope", root);
      const draws = routes.map((r) => gsap.utils.toArray<SVGGElement>(`.ax-draw--${r.id}`, root));
      const chains = gsap.utils.toArray<SVGGElement>(".ax-chains", root);
      const places = gsap.utils.toArray<SVGGElement>(".ax-place", root);
      const puffs = root.querySelector<SVGGElement>(".ax-crag__puffs")!;
      const heightEl = root.querySelector<HTMLElement>(".ax-crag__height")!;
      const clipsEl = root.querySelector<HTMLElement>(".ax-crag__clips")!;
      const clipped = routes.map(() => 0);

      const puff = (x: number, y: number) => {
        for (let k = 0; k < 5; k++) {
          const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          c.setAttribute("cx", String(x));
          c.setAttribute("cy", String(y));
          c.setAttribute("r", "4");
          c.setAttribute("class", "ax-crag__puff");
          puffs.appendChild(c);
          gsap.to(c, {
            attr: { cx: x + gsap.utils.random(-28, 28), cy: y + gsap.utils.random(-24, 14), r: gsap.utils.random(8, 14) },
            opacity: 0,
            duration: 0.9,
            ease: "power2.out",
            onComplete: () => c.remove(),
          });
        }
      };

      const render = (progress: number[]) => {
        routes.forEach((r, ri) => {
          const p = progress[ri];
          const h = harness(r.x, p);
          const step = Math.floor(p * 14);
          climbers[ri].setAttribute("transform", `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`);
          climbers[ri].dataset.pose = step % 2 ? "b" : "a";

          const pts = [`M${r.x - 70} 958`];
          let n = 0;
          BOLTS_Y.forEach((by, bi) => {
            const isClipped = h.y < by - 30;
            draws[ri][bi].toggleAttribute("data-clipped", isClipped);
            if (isClipped) {
              pts.push(`L${r.x + r.jitter[bi]} ${by + 24}`);
              n++;
            }
          });
          const atTop = p > 0.985;
          chains[ri].toggleAttribute("data-clipped", atTop);
          places[ri].toggleAttribute("data-on", atTop);
          pts.push(`L${h.x.toFixed(1)} ${h.y.toFixed(1)}`);
          ropes[ri].setAttribute("d", pts.join(""));

          if (!reduced && n > clipped[ri]) puff(r.x + r.jitter[n - 1], BOLTS_Y[n - 1] + 10);
          clipped[ri] = n;
        });
        const lead = progress[0];
        heightEl.textContent = `${Math.round(lead * WALL_M)} m`;
        clipsEl.textContent = lead > 0.985 ? "Chains ✓" : `${clipped[0]} / ${BOLTS_Y.length}`;
      };

      if (reduced) {
        render(routes.map(() => 1));
        return;
      }

      const state = { a: 0, b: 0 };
      render([0, 0]);
      gsap
        .timeline({
          scrollTrigger: { trigger: pin, start: "top top", end: "+=220%", pin: true, scrub: 0.6, anticipatePin: 1 },
          onUpdate: () => render([state.a, state.b]),
        })
        .to(state, { a: 1, duration: 0.72, ease: "none" }, 0)
        .to(state, { b: 1, duration: 0.95, ease: "none" }, 0.05);

      gsap.from(".ax-q2 .ax-qhead .ch", {
        yPercent: 110,
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.04,
        scrollTrigger: { trigger: pin, start: "top 70%", once: true },
      });
    },
    { scope: ref, dependencies: [narrow, reduced], revertOnUpdate: true },
  );

  return (
    <section ref={ref} id="q2" className="ax-q ax-q2" aria-labelledby="q2-title">
      <div className="ax-crag__pin">
        <div className="ax-crag__sky" aria-hidden>
          <span className="ax-crag__sun" />
        </div>
        <svg className="ax-crag__svg" viewBox="0 0 1000 1000" preserveAspectRatio={narrow ? "xMidYMax slice" : "xMidYMax meet"} aria-hidden>
          <Wall />
          {routes.map((r) => (
            <g key={r.id} className="ax-route">
              <g className="ax-chains">
                <circle cx={r.x - 8} cy={TOP_Y - 30} r={5} />
                <circle cx={r.x + 8} cy={TOP_Y - 30} r={5} />
                <path d={`M${r.x - 8} ${TOP_Y - 25} L${r.x} ${TOP_Y - 6} L${r.x + 8} ${TOP_Y - 25}`} />
              </g>
              {BOLTS_Y.map((by, bi) => (
                <g key={bi} className={`ax-draw ax-draw--${r.id}`}>
                  <circle cx={r.x + r.jitter[bi]} cy={by} r={4} />
                  <line x1={r.x + r.jitter[bi]} y1={by + 4} x2={r.x + r.jitter[bi]} y2={by + 18} />
                  <ellipse cx={r.x + r.jitter[bi]} cy={by + 22} rx={4} ry={6} />
                </g>
              ))}
              <path className="ax-rope" d="" style={{ stroke: r.rope }} />
              <Climber x={r.x} head={r.head} flip={r.id === "b"} />
              <g className={`ax-place ax-place--${r.id}`} transform={`translate(${r.x + 34} ${TOP_Y - 44})`}>
                <rect x={0} y={-16} width={46} height={26} rx={3} />
                <text x={23} y={4}>
                  {r.place}
                </text>
              </g>
              <g className="ax-belayer" transform={`translate(${r.x - 70} 1000)`}>
                <circle cx={0} cy={-92} r={9} />
                <line x1={0} y1={-80} x2={0} y2={-42} />
                <line x1={0} y1={-42} x2={-8} y2={0} />
                <line x1={0} y1={-42} x2={8} y2={0} />
                <line x1={0} y1={-72} x2={10} y2={-50} />
                <line x1={0} y1={-72} x2={-6} y2={-96} />
              </g>
            </g>
          ))}
          <g className="ax-crag__puffs" />
        </svg>

        <QHead id="q2-title" n={2} title="Climbing" kicker={`${CLIMB.years} years on the rock`} className="ax-qhead--light" />

        <dl className="ax-crag__hud" aria-hidden>
          <div>
            <dt>Height</dt>
            <dd className="ax-crag__height">0 m</dd>
          </div>
          <div>
            <dt>Draws</dt>
            <dd className="ax-crag__clips">0 / {BOLTS_Y.length}</dd>
          </div>
        </dl>
        <p className="ax-crag__hint" aria-hidden>
          Scroll to climb · scroll up to lower off
        </p>
      </div>

      <div className="ax-crag__more">
        <Moves />
        <GradeLadder />
        <Reel quarter={QUARTERS[1]} n={2} />
      </div>
    </section>
  );
}
