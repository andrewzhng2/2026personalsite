"use client";

import type { JSX, PointerEvent } from "react";
import { ROOMS, type RoomId } from "@/data/family";
import { Glow } from "./art";
import { useFamily } from "./context";
import { HORSE_FILL, HORSE_LEGS, LEG_WIDTH } from "./horse";
import { Basement } from "./rooms/Basement";
import { BroRoom, MyRoom } from "./rooms/Bedrooms";
import { Chess } from "./rooms/Chess";
import { DadOffice } from "./rooms/DadOffice";
import { Garage } from "./rooms/Garage";
import { Kitchen } from "./rooms/Kitchen";
import { MomRoom } from "./rooms/MomRoom";
import { Yard } from "./rooms/Yard";

const ART: Record<RoomId, () => JSX.Element> = {
  mine: MyRoom,
  bro: BroRoom,
  dad: DadOffice,
  garage: Garage,
  chess: Chess,
  mom: MomRoom,
  kitchen: Kitchen,
  yard: Yard,
  basement: Basement,
};

/** A small seeded random, so the stars and the skyline match on server and client. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const rnd = seeded(2026);
const STARS = Array.from({ length: 110 }, () => ({ x: -400 + rnd() * 2400, y: -460 + rnd() * 980, r: 0.6 + rnd() * 1.4, o: 0.35 + rnd() * 0.6 }));
/** Neighbours' houses, far off: [x, width, height]. */
const SKYLINE: [number, number, number][] = [];
for (let x = -900; x < 2600; ) {
  const w = 60 + Math.floor(rnd() * 70);
  if (x + w < 186 || x > 1180) SKYLINE.push([x, w, 34 + Math.floor(rnd() * 40)]);
  x += w + 6 + Math.floor(rnd() * 26);
}

/** A red New Year lantern hanging from (x, y). */
function Lantern({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="fm-lantern" transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="fm-lantern__in">
        <line y2={10} stroke="#2A2D33" strokeWidth={1} />
        <circle cy={24} r={30} fill="url(#fm-lantern-glow)" />
        <rect x={-5} y={9} width={10} height={3} fill="#D9A441" />
        <ellipse cy={24} rx={12} ry={12} fill="#C8241C" />
        <path d="M-6 13 Q-9 24 -6 35 M0 12 V36 M6 13 Q9 24 6 35" stroke="#9E1A15" strokeWidth={0.8} fill="none" />
        <rect x={-5} y={35} width={10} height={3} fill="#D9A441" />
        <path d="M0 38 V48 M-2 40 V47 M2 40 V47" stroke="#D9A441" strokeWidth={0.8} />
      </g>
    </g>
  );
}

/** The porch lantern, shaped like a horse: my year. */
function HorseLantern({ x, y }: { x: number; y: number }) {
  return (
    <g className="fm-lantern" transform={`translate(${x} ${y})`}>
      <g className="fm-lantern__in">
        <line y2={14} stroke="#2A2D33" strokeWidth={1} />
        <circle cy={30} r={40} fill="url(#fm-lantern-glow)" />
        <g transform="translate(-22 14) scale(0.22)" stroke="#C8241C" strokeLinecap="round" strokeLinejoin="round">
          {HORSE_FILL.map((d) => (
            <path key={d} d={d} fill="url(#fm-horse-glow)" strokeWidth={5} />
          ))}
          {HORSE_LEGS.map((d) => (
            <path key={d} d={d} fill="none" strokeWidth={LEG_WIDTH + 4} />
          ))}
          {HORSE_LEGS.map((d) => (
            <path key={`${d}-in`} d={d} fill="none" stroke="#FFC66B" strokeWidth={LEG_WIDTH - 1} />
          ))}
        </g>
        <path d="M0 45 V54 M-2 47 V53 M2 47 V53" stroke="#D9A441" strokeWidth={0.8} />
      </g>
    </g>
  );
}

/** The front of the house, before the wall comes off: lifted away by the intro. */
function Facade() {
  const win = (x: number, y: number, w = 56, h = 52) => (
    <g key={`${x}-${y}`}>
      <rect x={x - w / 2 - 4} y={y - 4} width={w + 8} height={h + 8} fill="#F4EBDA" />
      <rect x={x - w / 2} y={y} width={w} height={h} fill="#FFC66B" />
      <rect x={x - w / 2} y={y} width={w} height={h} fill="url(#fm-lamplight)" />
      <path d={`M${x - w / 2} ${y} Q${x - w / 4} ${y + h / 2} ${x - w / 2 + 6} ${y + h} M${x + w / 2} ${y} Q${x + w / 4} ${y + h / 2} ${x + w / 2 - 6} ${y + h}`} stroke="#C8241C" strokeWidth={6} fill="none" opacity={0.7} />
      <line x1={x} y1={y} x2={x} y2={y + h} stroke="#F4EBDA" strokeWidth={3} />
      <line x1={x - w / 2} y1={y + h / 2} x2={x + w / 2} y2={y + h / 2} stroke="#F4EBDA" strokeWidth={3} />
      <rect x={x - w / 2 - 7} y={y + h + 4} width={w + 14} height={4} fill="#E5D8C0" />
    </g>
  );
  return (
    <g className="fm-facade" aria-hidden>
      <rect x={420} y={690} width={760} height={200} fill="url(#fm-earth)" />
      <rect x={420} y={272} width={760} height={418} fill="url(#fm-brick)" />
      <rect x={420} y={272} width={760} height={418} fill="url(#fm-wall-shade)" />
      <rect x={420} y={466} width={760} height={6} fill="#6E3A2E" />
      {win(548, 318)}
      {win(788, 318)}
      {win(1040, 318)}
      {win(522, 560)}
      {win(1040, 560, 80)}
      {/* Front door: couplets, banner, 福 */}
      <g>
        <rect x={734} y={566} width={64} height={8} fill="#C8241C" />
        <text className="fm-couplet" x={766} y={572.5} textAnchor="middle" lang="zh-Hans">
          马到成功
        </text>
        <rect x={722} y={580} width={9} height={104} fill="#C8241C" />
        <rect x={801} y={580} width={9} height={104} fill="#C8241C" />
        <text className="fm-couplet fm-couplet--big" x={726.5} y={596} textAnchor="middle" lang="zh-Hans">
          {Array.from("年年有余").map((c, i) => (
            <tspan key={i} x={726.5} dy={i ? 24 : 0}>
              {c}
            </tspan>
          ))}
        </text>
        <text className="fm-couplet fm-couplet--big" x={805.5} y={596} textAnchor="middle" lang="zh-Hans">
          {Array.from("岁岁平安").map((c, i) => (
            <tspan key={i} x={805.5} dy={i ? 24 : 0}>
              {c}
            </tspan>
          ))}
        </text>
        <rect x={738} y={578} width={56} height={112} fill="#9E1A15" />
        <rect x={744} y={584} width={20} height={100} fill="none" stroke="#7A1310" strokeWidth={1.5} />
        <rect x={768} y={584} width={20} height={100} fill="none" stroke="#7A1310" strokeWidth={1.5} />
        <circle cx={762} cy={640} r={2} fill="#D9A441" />
        <circle cx={770} cy={640} r={2} fill="#D9A441" />
        <g transform="translate(766 612)">
          <rect x={-11} y={-11} width={22} height={22} fill="#C8241C" stroke="#D9A441" strokeWidth={1} transform="rotate(45)" />
          <text className="fm-fu fm-fu--big" y={6} textAnchor="middle" transform="rotate(180 0 -0.6)" lang="zh-Hans">
            福
          </text>
        </g>
        <circle cx={766} cy={556} r={14} fill="#FFC66B" opacity={0.3} />
        <rect x={762} y={552} width={8} height={8} rx={2} fill="#FFE2A0" />
      </g>
      {/* Garage door */}
      <rect x={220} y={520} width={192} height={170} fill="#E9E3D6" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={226} y={528 + i * 32} width={180} height={28} fill="none" stroke="#C9C1B0" strokeWidth={1.4} />
      ))}
      <rect x={250} y={540} width={132} height={14} fill="#9AB0C4" opacity={0.6} />
    </g>
  );
}

export default function House({
  onOpen,
  onHover,
  onSky,
}: {
  onOpen: (id: RoomId) => void;
  onHover: (id: RoomId | null, e?: PointerEvent) => void;
  onSky: (x: number, y: number) => void;
}) {
  const { open } = useFamily();
  const order: RoomId[] = ["yard", "garage", "mine", "bro", "dad", "chess", "mom", "kitchen", "basement"];

  const room = (id: RoomId) => {
    const r = ROOMS.find((q) => q.id === id)!;
    const Art = ART[id];
    const indoor = id !== "yard";
    return (
      <g key={id} className="fm-room" data-room={id} data-open={open === id ? "" : undefined}>
        <g clipPath={indoor ? `url(#fm-clip-${id})` : undefined}>
          <Art />
          {indoor && <Glow x={r.rect.x} y={r.rect.y} w={r.rect.w} h={r.rect.h} />}
        </g>
        <rect className="fm-room__shade" x={r.rect.x} y={r.rect.y} width={r.rect.w} height={r.rect.h} />
        <rect
          className="fm-room__hit"
          x={r.rect.x}
          y={r.rect.y}
          width={r.rect.w}
          height={r.rect.h}
          role="button"
          tabIndex={open === id ? -1 : 0}
          aria-label={`${r.name} · ${r.zh}: ${r.kicker}`}
          onClick={() => onOpen(id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(id);
            }
          }}
          onPointerEnter={(e) => onHover(id, e)}
          onPointerMove={(e) => onHover(id, e)}
          onPointerLeave={() => onHover(null)}
        />
      </g>
    );
  };

  return (
    <>
      <defs>
        <linearGradient id="fm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070D1A" />
          <stop offset="0.55" stopColor="#14203A" />
          <stop offset="1" stopColor="#2A3C66" />
        </linearGradient>
        <linearGradient id="fm-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1830" />
          <stop offset="1" stopColor="#2A3C66" />
        </linearGradient>
        <linearGradient id="fm-summer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FB8E6" />
          <stop offset="0.7" stopColor="#BFE3F2" />
          <stop offset="1" stopColor="#FBE3B8" />
        </linearGradient>
        <linearGradient id="fm-earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2C22" />
          <stop offset="1" stopColor="#1E1712" />
        </linearGradient>
        <linearGradient id="fm-wall-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="fm-raptors" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#CE1141" />
          <stop offset="1" stopColor="#5E0A1E" />
        </linearGradient>
        <linearGradient id="fm-horse-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A0" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
        <radialGradient id="fm-lantern-glow">
          <stop offset="0" stopColor="#FF9A4A" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FF9A4A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fm-lamplight" cx="0.5" cy="0" r="0.95">
          <stop offset="0" stopColor="#FFD58A" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#FFD58A" stopOpacity="0.08" />
          <stop offset="1" stopColor="#FFD58A" stopOpacity="0" />
        </radialGradient>
        <pattern id="fm-brick" width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill="#8E4B3B" />
          <path d="M0 0.5 H24 M0 6.5 H24 M0.5 0 V6 M12.5 6 V12" stroke="#A9705A" strokeWidth="1" />
        </pattern>
        <pattern id="fm-static" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#777" />
          <rect x="1" y="0" width="1" height="1" fill="#eee" />
          <rect x="4" y="2" width="1" height="1" fill="#222" />
          <rect x="2" y="4" width="1" height="1" fill="#ddd" />
          <rect x="5" y="5" width="1" height="1" fill="#333" />
          <rect x="0" y="3" width="1" height="1" fill="#bbb" />
        </pattern>
        <filter id="fm-wc" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" />
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
        {ROOMS.map((r) => (
          <clipPath key={r.id} id={`fm-clip-${r.id}`}>
            <rect x={r.rect.x} y={r.rect.y} width={r.rect.w} height={r.rect.h} />
          </clipPath>
        ))}
      </defs>

      {/* Sky: tap it for a firework */}
      <rect
        className="fm-sky"
        x={-3000}
        y={-2000}
        width={7000}
        height={2692}
        fill="url(#fm-sky)"
        onClick={(e) => open === null && onSky(e.clientX, e.clientY)}
      />
      <g aria-hidden pointerEvents="none">
        {STARS.map((s, i) => (
          <circle key={i} className={i % 7 === 0 ? "fm-star fm-star--twinkle" : "fm-star"} cx={s.x} cy={s.y} r={s.r} opacity={s.o} style={{ animationDelay: `${(i % 11) * 0.37}s` }} />
        ))}
        {/* The moon */}
        <circle cx={1380} cy={-30} r={26} fill="#F4EEDC" />
        <circle cx={1392} cy={-38} r={24} fill="#0C1426" opacity={0.92} />
        {/* Markham, asleep */}
        {SKYLINE.map(([x, w, h], i) => (
          <g key={i}>
            <path d={`M${x} 690 V${690 - h} L${x + w / 2} ${690 - h - 22} L${x + w} ${690 - h} V690 Z`} fill="#0F1729" />
            <path d={`M${x - 3} ${690 - h + 1} L${x + w / 2} ${690 - h - 23} L${x + w + 3} ${690 - h + 1}`} stroke="#DCE4EE" strokeWidth={3} fill="none" opacity={0.55} />
            {i % 2 === 0 && <rect x={x + w * 0.3} y={690 - h * 0.7} width={7} height={7} fill="#FFC66B" opacity={0.75} />}
            {i % 3 === 0 && <rect x={x + w * 0.62} y={690 - h * 0.45} width={7} height={7} fill="#FFC66B" opacity={0.6} />}
          </g>
        ))}
        {/* Ground: earth below, snow on top, tyre tracks up the drive */}
        <rect x={-3000} y={696} width={7000} height={1600} fill="url(#fm-earth)" />
        <path d="M-3000 700 L-3000 690 Q-1000 684 0 690 Q120 686 220 690 L1180 690 Q1700 684 4000 690 L4000 700 Z" fill="#EEF2F6" />
        <rect x={-3000} y={698} width={7000} height={4} fill="#C9D4E0" />
        <path d="M-400 693 H220 M-400 697 H220" stroke="#B8C6D6" strokeWidth={1.4} strokeDasharray="5 3" />
      </g>

      {room("yard")}

      {/* The garage's roof, with snow on it */}
      <g aria-hidden>
        <path d="M208 518 L420 484 L420 520 L208 520 Z" fill="#3A2E26" />
        <path d="M184 507 L420 472 L420 487 L184 521 Z" fill="#3A3F4A" />
        <path d="M180 508 Q182 501 190 500 L420 466 L420 474 L186 508 Z" fill="#F4F7FA" />
        <rect x={208} y={518} width={12} height={172} fill="url(#fm-brick)" />
      </g>

      {/* Attic and roof */}
      <g aria-hidden>
        <path d="M420 272 L800 124 L1180 272 Z" fill="#45362C" />
        {[520, 620, 720, 880, 980, 1080].map((x) => (
          <line key={x} x1={x} y1={272} x2={x} y2={272 - (x < 800 ? (x - 420) * 0.39 : (1180 - x) * 0.39)} stroke="#36291F" strokeWidth={5} />
        ))}
        <line x1={460} y1={252} x2={1140} y2={252} stroke="#36291F" strokeWidth={4} />
        <circle cx={800} cy={196} r={16} fill="#2A2018" />
        <circle cx={800} cy={196} r={12} fill="#FFC66B" opacity={0.8} />
        <path d="M800 184 V208 M788 196 H812" stroke="#2A2018" strokeWidth={2} />
        {/* Chimney */}
        <rect x={1000} y={148} width={26} height={52} fill="url(#fm-brick)" />
        <rect x={996} y={142} width={34} height={8} fill="#5A3328" />
        <ellipse cx={1013} cy={141} rx={16} ry={4} fill="#F4F7FA" />
        <g className="fm-smoke fm-smoke--chimney">
          <circle cx={1016} cy={124} r={7} />
          <circle cx={1024} cy={104} r={9} />
          <circle cx={1018} cy={80} r={11} />
        </g>
        <path d="M392 282 L800 108 L1208 282 L1192 287 L800 126 L408 287 Z" fill="#323743" />
        <path d="M386 284 Q388 276 398 274 L800 100 L1202 274 Q1212 276 1214 284 L1200 280 L800 110 L400 280 Z" fill="#F4F7FA" />
        <rect x={412} y={264} width={776} height={8} fill="#5A4A3E" />
      </g>

      {order.filter((id) => id !== "yard").map(room)}

      {/* Walls and floors, over the rooms' edges */}
      <g aria-hidden pointerEvents="none">
        <rect x={420} y={272} width={12} height={418} fill="url(#fm-brick)" />
        <rect x={1168} y={272} width={12} height={418} fill="url(#fm-brick)" />
        <rect x={420} y={690} width={12} height={196} fill="#8E8A84" />
        <rect x={1168} y={690} width={12} height={196} fill="#8E8A84" />
        <rect x={420} y={872} width={760} height={14} fill="#8E8A84" />
        <rect x={420} y={470} width={760} height={14} fill="#D8C8A8" />
        <rect x={420} y={470} width={760} height={3} fill="#8A6040" />
        <rect x={420} y={690} width={760} height={14} fill="#D8C8A8" />
        <rect x={420} y={690} width={760} height={3} fill="#8A6040" />
        <rect x={220} y={687} width={192} height={6} fill="#9C968C" />
        {[
          [664, 272, 198],
          [904, 272, 198],
          [612, 484, 206],
          [904, 484, 206],
        ].map(([x, y, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={8} height={h} fill="#E9DDC6" stroke="#C9BBA0" strokeWidth={0.6} />
        ))}
      </g>

      {/* Lanterns at the eaves, and the horse on the porch */}
      <g aria-hidden pointerEvents="none">
        <Lantern x={404} y={284} />
        <Lantern x={1196} y={284} />
        <Lantern x={1192} y={486} s={0.7} />
        <HorseLantern x={190} y={507} />
      </g>

      <Facade />
    </>
  );
}
