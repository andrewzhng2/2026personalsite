"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { NOTES, ODOMETER_KM, TRIPS } from "@/data/family";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";
import { useReducedMotion } from "@/lib/hooks";
import { Spot, Wall } from "../art";
import { svgButton, useFamily } from "../context";

/** A dark grey 2018 Golf, side on, facing right. Wheels sit on y = 690. */
function Golf() {
  return (
    <g>
      <ellipse cx={312} cy={690} rx={90} ry={3} fill="#000" opacity={0.25} />
      <path
        d="M230 676 L230 646 Q231 634 240 628 L252 614 Q256 610 264 610 L318 610 Q326 610 332 616 L352 636 L382 642 Q392 644 394 652 L396 670 Q396 676 390 676 L379 676 A17 17 0 0 0 345 676 L279 676 A17 17 0 0 0 245 676 Z"
        fill="#4A4F56"
      />
      <path d="M232 652 L394 656" stroke="#3A3E44" strokeWidth={1.2} />
      <path d="M256 617 L264 614 L314 614 L337 636 L256 636 Z" fill="#1E2833" />
      <path d="M262 618 L284 618 L270 634 L258 634 Z" fill="#FFFFFF" opacity={0.12} />
      <rect x={294} y={614} width={3} height={22} fill="#4A4F56" />
      <path d="M244 630 L252 618 L252 636 L244 636 Z" fill="#1E2833" />
      <rect x={383} y={646} width={10} height={5} rx={2} fill="#F3F1E6" />
      <rect x={230} y={640} width={4} height={10} rx={1} fill="#B0202A" />
      <rect x={300} y={642} width={8} height={2} rx={1} fill="#2A2D33" />
      <rect x={378} y={664} width={16} height={4} fill="#2A2D33" />
      {[262, 362].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={675} r={15} fill="#18191B" />
          <circle cx={cx} cy={675} r={8.5} fill="#A9B0B7" />
          <circle cx={cx} cy={675} r={2.5} fill="#55595F" />
          <path d={`M${cx - 13} 668 Q${cx} 660 ${cx + 13} 668`} stroke="#F4F7FA" strokeWidth={2.4} fill="none" opacity={0.9} />
        </g>
      ))}
    </g>
  );
}

/** The garage: the Golf, keys on the hook, a pegboard. */
export function Garage() {
  const { open, pop } = useFamily();
  const live = open === "garage";
  return (
    <g>
      <Wall x={220} y={520} w={192} h={170} fill="#C2BBAE" trim="#A9A294" />
      {/* Strip light and the rolled-up door */}
      <rect x={290} y={522} width={50} height={4} rx={2} fill="#F7F3E4" />
      <rect x={230} y={520} width={176} height={8} fill="#8F887C" />

      {/* Pegboard */}
      <rect x={236} y={540} width={84} height={52} fill="#B89A72" />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 12 }, (_, c) => <circle key={`${r}-${c}`} cx={241 + c * 7} cy={545 + r * 8.4} r={0.9} fill="#8C7354" />),
      )}
      <path d="M246 552 L246 576 M242 552 L250 552" stroke="#3B3F45" strokeWidth={2.6} />
      <path d="M262 548 L262 580 M256 548 H268 V554 H256 Z" stroke="#3B3F45" strokeWidth={2} fill="#C8241C" />
      <circle cx={286} cy={566} r={9} fill="none" stroke="#2A2D33" strokeWidth={2.4} />
      <path d="M304 548 L308 580 M300 548 L312 548" stroke="#3B3F45" strokeWidth={2.4} />

      {/* Keys on the hook */}
      <rect x={350} y={556} width={20} height={4} fill="#6B4A32" />
      <path d="M358 560 V566" stroke="#8C9096" strokeWidth={1} />
      <circle cx={358} cy={569} r={3} fill="none" stroke="#C9CDD2" strokeWidth={1.2} />
      <rect x={356.5} y={571} width={3} height={8} rx={1} fill="#2A2D33" />

      <g className="fm-toy" {...svgButton("The Golf: open the odometer", live, () => pop("garage.odo", 312, 620, <Odometer />))}>
        <Golf />
      </g>

      <Spot id="garage.golf" x={292} y={602} />
      <Spot id="garage.keys" x={372} y={570} />
    </g>
  );
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-CA");

/** The odometer rolls up to today's reading, then the trips it holds. */
function Odometer() {
  const reduced = useReducedMotion();
  const [km, setKm] = useState(reduced ? ODOMETER_KM : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1400);
      setKm(ODOMETER_KM * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [reduced]);

  const ex = PILLAR_BY_SLUG.exploration;
  // Hold the final width from the start, so the dial doesn't grow as it rolls.
  const digits = fmt(km).padStart(fmt(ODOMETER_KM).length, "0");
  return (
    <div className="fm-odo">
      <p className="fm-pop__title">{NOTES["garage.golf"].title}</p>
      <p className="fm-odo__dial" aria-label={`${fmt(ODOMETER_KM)} kilometres`}>
        {Array.from(digits).map((d, i) => (
          <span key={i} data-sep={d === "," ? "" : undefined}>
            {d}
          </span>
        ))}
        <small>km</small>
      </p>
      <p className="fm-pop__text">2018 Volkswagen Golf · dark grey</p>
      <ul className="fm-odo__trips">
        {TRIPS.map((t) => (
          <li key={t.place}>
            <span>{t.place}</span>
            <span>{fmt(t.km)} km</span>
          </li>
        ))}
      </ul>
      <TransitionLink
        href="/exploration"
        className="fm-btn fm-btn--link"
        style={pillarVars(ex) as CSSProperties}
        color={ex.color}
        ink={ex.ink}
        label={ex.poster}
        font={ex.font}
      >
        Where it&apos;s been →
      </TransitionLink>
    </div>
  );
}
