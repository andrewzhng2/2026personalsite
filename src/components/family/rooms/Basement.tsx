"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Fig } from "@/components/friends/Fig";
import { NOTES, TV_CHANNELS } from "@/data/family";
import { useReducedMotion } from "@/lib/hooks";
import { Spot, Wall } from "../art";
import { svgButton, toWorld, useFamily } from "../context";
import { aim, BALL_R, flick, REST, RIM, settled, step, type Ball } from "../hoop";
import { Headset } from "../props";

const Controller = () => <rect x={20} y={-30} width={9} height={5} rx={2} fill="#3B3F45" />;

/** The basement: 2K and the Raptors with my brother, and the door hoop. */
export function Basement() {
  const { open, pop } = useFamily();
  const live = open === "basement";
  const [channel, setChannel] = useState(0);
  const flip = () => {
    const next = (channel + 1) % TV_CHANNELS.length;
    setChannel(next);
    const c = TV_CHANNELS[next];
    pop(`basement.tv.${next}`, 928, 776, <TvNote label={c.label} line={c.line} todo={c.todo} />);
  };

  return (
    <g>
      <Wall x={432} y={704} w={736} h={168} fill="#CFC2A6" trim="#8C7A5C" />
      <rect x={432} y={800} width={736} height={66} fill="#B7A687" opacity={0.55} />
      {Array.from({ length: 30 }, (_, i) => (
        <line key={i} x1={556 + i * 20.4} y1={800} x2={556 + i * 20.4} y2={866} stroke="#9C8B6C" strokeWidth={0.8} opacity={0.6} />
      ))}
      <rect x={432} y={866} width={736} height={6} fill="#5D4F49" />
      {/* Bare bulb */}
      <line x1={800} y1={704} x2={800} y2={716} className="fm-cord" />
      <circle cx={800} cy={722} r={22} className="fm-bulb-glow" />
      <circle cx={800} cy={720} r={4} fill="#FFE2A0" />

      {/* Stairs up to the ground floor */}
      <path
        d={`M436 872 ${Array.from({ length: 8 }, (_, i) => `V${872 - (i + 1) * 21} H${436 + (i + 1) * 14}`).join(" ")} L548 704 L548 872 Z`}
        fill="#8C6B45"
      />
      <path d="M436 872 L548 704 L548 872 Z" fill="#6B4A32" opacity={0.55} />
      <path d="M446 840 L556 690" stroke="#3B2A1E" strokeWidth={2.4} />

      {/* Framed jerseys */}
      {[
        [570, "#CE1141", "15"],
        [612, "#4B2A7B", "1"],
      ].map(([x, c, n]) => (
        <g key={x as number}>
          <rect x={(x as number) - 2} y={720} width={36} height={46} fill="#2A2D33" />
          <rect x={x as number} y={722} width={32} height={42} fill="#ECE6D8" />
          <path
            d={`M${(x as number) + 8} 728 L${(x as number) + 12} 726 Q${(x as number) + 16} 731 ${(x as number) + 20} 726 L${(x as number) + 24} 728 L${(x as number) + 24} 758 L${(x as number) + 8} 758 Z`}
            fill={c as string}
          />
          <text x={(x as number) + 16} y={748} textAnchor="middle" className="fm-tiny fm-tiny--jersey">
            {n}
          </text>
        </g>
      ))}

      {/* Couch */}
      <rect x={650} y={798} width={150} height={36} rx={6} fill="#3F5D4E" />
      <rect x={646} y={828} width={158} height={18} rx={5} fill="#4C6E5C" />
      <rect x={638} y={812} width={14} height={40} rx={5} fill="#3F5D4E" />
      <rect x={798} y={812} width={14} height={40} rx={5} fill="#3F5D4E" />
      <rect x={648} y={846} width={156} height={14} fill="#2F4A3A" />
      <rect x={654} y={860} width={5} height={12} fill="#1E2024" />
      <rect x={792} y={860} width={5} height={12} fill="#1E2024" />

      {/* My brother and me */}
      <g className="fm-who">
        <g className="fm-loop fm-loop--bob">
          <Fig pose="game" x={700} y={834} s={0.8}>
            <Controller />
            <Headset />
          </Fig>
        </g>
        <g className="fm-loop fm-loop--bob fm-loop--late">
          <Fig pose="game" x={760} y={834} s={0.74}>
            <Controller />
          </Fig>
        </g>
      </g>

      {/* TV on its console */}
      <rect x={858} y={838} width={142} height={34} fill="#6B4A32" />
      <rect x={866} y={844} width={60} height={22} fill="none" stroke="#56391F" strokeWidth={1.2} />
      <rect x={932} y={844} width={60} height={22} fill="none" stroke="#56391F" strokeWidth={1.2} />
      <rect x={920} y={832} width={18} height={6} fill="#1E2024" />
      <g className="fm-toy" {...svgButton(`TV, on ${TV_CHANNELS[channel].label}: change the channel`, live, flip)}>
        <rect x={868} y={760} width={122} height={74} rx={2} fill="#121316" />
        <svg x={873} y={765} width={112} height={64} viewBox="0 0 112 64">
          {TV_CHANNELS[channel].id === "2k" ? <Court /> : <Raptors />}
          <rect key={channel} className="fm-static" width={112} height={64} fill="url(#fm-static)" />
        </svg>
        <circle cx={984} cy={831} r={1} fill="#C8241C" />
      </g>

      <Hoop live={live} />

      <Spot id="basement.tv" x={929} y={752} />
      <Spot id="basement.hoop" x={1124} y={734} />
      <Spot id="basement.jerseys" x={611} y={712} />
    </g>
  );
}

function TvNote({ label, line, todo }: { label: string; line: string; todo?: string }) {
  return (
    <>
      <p className="fm-pop__title">
        {label}
        <span className="fm-pop__zh" lang="zh-Hans">
          {NOTES["basement.tv"].zh}
        </span>
      </p>
      <p className="fm-pop__text">{line}</p>
      {todo && process.env.NODE_ENV !== "production" && <p className="fm-pop__todo">To fill in: {todo}</p>}
    </>
  );
}

/** Channel 1: a game of 2K, from above. */
function Court() {
  return (
    <g>
      <rect width={112} height={64} fill="#C98F52" />
      <g fill="none" stroke="#FBF3E4" strokeWidth={1}>
        <rect x={4} y={4} width={104} height={56} />
        <line x1={56} y1={4} x2={56} y2={60} />
        <circle cx={56} cy={32} r={7} />
        <path d="M4 12 A22 22 0 0 1 4 52 M108 12 A22 22 0 0 0 108 52" />
        <rect x={4} y={24} width={14} height={16} />
        <rect x={94} y={24} width={14} height={16} />
      </g>
      <circle className="fm-tv-dot fm-tv-dot--a" cx={40} cy={28} r={2.4} fill="#C8241C" />
      <circle className="fm-tv-dot fm-tv-dot--b" cx={70} cy={38} r={2.4} fill="#2F4A6B" />
      <circle className="fm-tv-dot fm-tv-dot--c" cx={48} cy={36} r={1.6} fill="#E0742A" />
      <rect x={4} y={52} width={36} height={9} fill="#121316" opacity={0.8} />
      <text x={7} y={58.6} className="fm-tv-bug">
        2K · 88–86
      </text>
    </g>
  );
}

/** Channel 2: the Raptors, 2019. */
function Raptors() {
  return (
    <g>
      <rect width={112} height={64} fill="url(#fm-raptors)" />
      <circle cx={82} cy={30} r={16} fill="#E0742A" opacity={0.9} />
      <path d="M66 30 H98 M82 14 V46 M70 19 C76 25 76 35 70 41 M94 19 C88 25 88 35 94 41" stroke="#3A1F10" strokeWidth={0.9} fill="none" />
      <text x={8} y={30} className="fm-tv-title">
        RAPTORS
      </text>
      <text x={8} y={44} className="fm-tv-sub">
        2019 · NBA Finals
      </text>
    </g>
  );
}

/** The foam ball and the hoop on the door. Drag it toward the hoop and let go; tap for a lob. */
function Hoop({ live }: { live: boolean }) {
  const reduced = useReducedMotion();
  const [score, setScore] = useState({ me: 0, bro: 0 });
  const ball = useRef<Ball>({ x: REST.x, y: REST.y, vx: 0, vy: 0 });
  const el = useRef<SVGCircleElement>(null);
  const aimEl = useRef<SVGLineElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const flying = useRef(false);
  const raf = useRef(0);
  const wait = useRef(0);

  const draw = () => {
    el.current?.setAttribute("cx", ball.current.x.toFixed(1));
    el.current?.setAttribute("cy", ball.current.y.toFixed(1));
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(wait.current);
    },
    [],
  );

  const shoot = (vx: number, vy: number) => {
    const b = ball.current;
    b.vx = vx;
    b.vy = vy;
    flying.current = true;
    let scored = false;
    let last = performance.now();
    let flown = 0;
    const done = () => {
      flying.current = false;
      if (!scored) setScore((s) => ({ ...s, bro: s.bro + 1 }));
      Object.assign(b, { x: REST.x, y: REST.y, vx: 0, vy: 0 });
      draw();
    };
    if (reduced) {
      // No flight: a lob from the rest spot always drops in.
      scored = Math.hypot(vx - aim(REST.x, REST.y).vx, vy - aim(REST.x, REST.y).vy) < 90;
      if (scored) setScore((s) => ({ ...s, me: s.me + 1 }));
      done();
      return;
    }
    const tick = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      flown += dt;
      // Small sub-steps so a fast ball can't skip through the rim.
      for (let i = 0; i < 4; i++) {
        if (step(b, dt / 4) && !scored) {
          scored = true;
          setScore((s) => ({ ...s, me: s.me + 1 }));
        }
      }
      draw();
      if (flown > 3.2 || (flown > 0.4 && settled(b))) {
        wait.current = window.setTimeout(done, 350);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  /** A tap (or Enter): a lob from where the ball is, a little off half the time. */
  const lob = () => {
    const a = aim(ball.current.x, ball.current.y);
    const miss = Math.random() < 0.5 ? 1 + (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.08) : 1;
    shoot(a.vx * miss, a.vy);
  };

  const down = (e: PointerEvent<SVGCircleElement>) => {
    if (!live || flying.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toWorld(e);
    drag.current = { x: p.x, y: p.y, px: 0, py: 0 };
  };
  const move = (e: PointerEvent<SVGCircleElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = toWorld(e);
    let px = p.x - d.x;
    let py = p.y - d.y;
    const len = Math.hypot(px, py);
    if (len > 70) {
      px *= 70 / len;
      py *= 70 / len;
    }
    // The ball can't be pushed through the floor.
    py = Math.min(py, 0);
    d.px = px;
    d.py = py;
    ball.current.x = REST.x + px;
    ball.current.y = REST.y + py;
    draw();
    const v = flick(px, py);
    aimEl.current?.setAttribute("x1", ball.current.x.toFixed(1));
    aimEl.current?.setAttribute("y1", ball.current.y.toFixed(1));
    aimEl.current?.setAttribute("x2", (ball.current.x + v.vx * 0.08).toFixed(1));
    aimEl.current?.setAttribute("y2", (ball.current.y + v.vy * 0.08).toFixed(1));
    aimEl.current?.setAttribute("opacity", len > 3 ? "1" : "0");
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    aimEl.current?.setAttribute("opacity", "0");
    if (Math.hypot(d.px, d.py) < 3) lob();
    else {
      const v = flick(d.px, d.py);
      shoot(v.vx, v.vy);
    }
  };

  return (
    <g>
      {/* Tally */}
      <rect x={1012} y={720} width={74} height={30} rx={1.5} fill="#2A2D33" />
      <text x={1020} y={732} className="fm-tally">
        YOU {score.me}
      </text>
      <text x={1020} y={744} className="fm-tally" lang="zh-Hans">
        哥哥 {score.bro}
      </text>

      {/* Door and hoop */}
      <rect x={1100} y={778} width={44} height={94} fill="#8C6B45" />
      <rect x={1104} y={784} width={36} height={36} fill="none" stroke="#6B4A32" strokeWidth={1.2} />
      <rect x={1104} y={826} width={36} height={40} fill="none" stroke="#6B4A32" strokeWidth={1.2} />
      <circle cx={1106} cy={828} r={1.8} fill="#D9A441" />
      <rect x={1145} y={740} width={5} height={36} fill="#F4F1EA" stroke="#8C9096" strokeWidth={0.8} />
      <path d={`M${RIM.x1 + 1} ${RIM.y + 1} L${RIM.x1 + 5} 782 L${RIM.x2 - 5} 782 L${RIM.x2 - 1} ${RIM.y + 1}`} fill="none" stroke="#F4F1EA" strokeWidth={0.8} />
      <path d={`M${RIM.x1 + 4} ${RIM.y + 1} L${RIM.x1 + 9} 782 M${RIM.x2 - 4} ${RIM.y + 1} L${RIM.x2 - 9} 782 M${RIM.x1 + 3} 774 H${RIM.x2 - 3}`} stroke="#F4F1EA" strokeWidth={0.6} />
      <ellipse cx={(RIM.x1 + RIM.x2) / 2} cy={RIM.y} rx={(RIM.x2 - RIM.x1) / 2} ry={2} fill="none" stroke="#E0533A" strokeWidth={1.6} />
      <line x1={RIM.x2} y1={RIM.y} x2={1145} y2={RIM.y} stroke="#E0533A" strokeWidth={1.4} />

      <line ref={aimEl} className="fm-aim" x1={REST.x} y1={REST.y} x2={REST.x} y2={REST.y} opacity={0} />
      <circle ref={el} cx={REST.x} cy={REST.y} r={BALL_R} fill="#F06A2A" stroke="#B8461A" strokeWidth={0.8} />
      <circle
        className="fm-ball-hit"
        cx={REST.x}
        cy={REST.y}
        r={16}
        fill="transparent"
        role="button"
        tabIndex={live ? 0 : -1}
        aria-label="Foam ball: drag it toward the hoop and let go, or tap for a lob"
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && live && !flying.current) {
            e.preventDefault();
            lob();
          }
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
    </g>
  );
}
