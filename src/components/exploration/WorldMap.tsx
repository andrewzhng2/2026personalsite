"use client";

import { useRef, type CSSProperties, type Ref } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { LAND_PATH } from "@/data/world-path";
import { CITIES, HOME_BASE, MAP, cityPhoto, project, type City, type LatLng } from "@/data/exploration";
import { Still } from "@/components/ui/Media";

const pct = (loc: LatLng) => {
  const p = project(loc);
  return { left: `${(p.x / MAP.width) * 100}%`, top: `${(p.y / MAP.height) * 100}%` };
};

/** A flight route from home: a curve that bows north. */
const arcD = (to: LatLng) => {
  const a = project(HOME_BASE.loc);
  const b = project(to);
  const lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.28;
  const cx = (a.x + b.x) / 2;
  const cy = Math.max(4, (a.y + b.y) / 2 - lift);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

/** Where a mini print hangs from its pin, so close neighbours don't cover each other. */
const HANG: Record<string, "below" | "left"> = { edinburgh: "left" };

const LNG = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const LAT = [60, 30, 0, -30];

/**
 * The flat world map. Pinned cities show a tack, a mini print and a route from
 * home; every mini is always in the DOM (hidden until pinned) so its spot can
 * be measured before it appears.
 */
export default function WorldMap({
  pinned,
  onOpen,
  minis = true,
  celebrate = 0,
  svgRef,
}: {
  pinned: ReadonlySet<string>;
  onOpen: (city: City, from: HTMLElement) => void;
  minis?: boolean;
  /** Bump to fly a plane down every route. */
  celebrate?: number;
  svgRef?: Ref<SVGSVGElement>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const home = pct(HOME_BASE.loc);

  // Celebration: a little plane flies each route out from home.
  useGSAP(
    () => {
      if (!celebrate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<SVGGElement>(".wm__jet").forEach((jet, i) => {
        const path = root.current!.querySelector<SVGPathElement>(`#route-${jet.dataset.city}`);
        if (!path) return;
        gsap
          .timeline({ delay: i * 0.12 })
          .set(jet, { opacity: 1 })
          .to(jet, {
            duration: 2.2,
            ease: "power1.inOut",
            motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
          })
          .to(jet, { opacity: 0, duration: 0.3 });
      });
    },
    { scope: root, dependencies: [celebrate] },
  );

  return (
    <div ref={root} className="wm" style={{ aspectRatio: `${MAP.width} / ${MAP.height}` } as CSSProperties}>
      <svg ref={svgRef} className="wm__svg" viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden>
        <g className="wm__grid">
          {LNG.map((lng) => {
            const x = project([0, lng]).x;
            return <line key={`x${lng}`} x1={x} x2={x} y1={0} y2={MAP.height} />;
          })}
          {LAT.map((lat) => {
            const y = project([lat, 0]).y;
            return <line key={`y${lat}`} x1={0} x2={MAP.width} y1={y} y2={y} className={lat === 0 ? "is-equator" : ""} />;
          })}
        </g>
        <path className="wm__land" d={LAND_PATH} />

        {CITIES.filter((c) => pinned.has(c.id)).map((c) => (
          <g key={c.id} className="wm__route">
            <mask id={`reveal-${c.id}`} maskUnits="userSpaceOnUse">
              <path className="wm__route-mask" d={arcD(c.loc)} pathLength={1} />
            </mask>
            <path id={`route-${c.id}`} className="wm__route-line" d={arcD(c.loc)} mask={`url(#reveal-${c.id})`} />
            <g className="wm__jet" data-city={c.id} opacity={0}>
              <path d="M7 0 L-5 -5 L-3 0 L-5 5 Z" />
            </g>
          </g>
        ))}
      </svg>

      <span className="wm__home" style={home}>
        <i />
        <b>Home</b>
      </span>

      {CITIES.map((c) => {
        const on = pinned.has(c.id);
        return (
          <button
            key={c.id}
            type="button"
            className={`wm__pin ${on ? "is-on" : ""} ${minis ? "" : "is-dot"}`}
            data-city={c.id}
            data-hang={HANG[c.id] ?? "below"}
            style={pct(c.loc)}
            aria-hidden={!on}
            tabIndex={on ? 0 : -1}
            aria-label={`${c.city}, ${c.country}: open`}
            onClick={(e) => onOpen(c, e.currentTarget.querySelector<HTMLElement>(".wm__mini") ?? e.currentTarget)}
            data-cursor="Open"
          >
            <i className="wm__tack" aria-hidden />
            {minis && (
              <span className="wm__mini">
                <span className="wm__mini-photo">
                  <Still slug="exploration" file={cityPhoto(c.photos[0])} sizes="80px" />
                </span>
              </span>
            )}
            <span className="wm__label">{c.city}</span>
          </button>
        );
      })}
    </div>
  );
}
