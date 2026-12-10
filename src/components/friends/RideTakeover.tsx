"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/components/ui/SmoothScroll";
import { Still } from "@/components/ui/Media";
import { useReducedMotion } from "@/lib/hooks";
import { PEOPLE_BY_ID, RIDES, ZONES, colorOf } from "@/data/friends";
import { Fig } from "./Fig";
import { RIDE_COMPONENTS } from "./rides";
import { GAME_COMPONENTS } from "./games";

/** Clip-path circle centred on an element, or the screen centre. */
function circleAt(el: HTMLElement | null, r: number | "full") {
  const b = el?.isConnected ? el.getBoundingClientRect() : null;
  const x = b ? b.left + b.width / 2 : innerWidth / 2;
  const y = b ? b.top + b.height / 2 : innerHeight / 2;
  const R = r === "full" ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20 : r;
  return `circle(${R}px at ${x}px ${y}px)`;
}

/**
 * After ← → the current ride may be in another zone, or scrolled out of its
 * swipe row. Bring it on screen (behind the overlay) so closing lands on it.
 */
function bringIntoView(el: HTMLElement | null) {
  if (!el?.isConnected) return;
  const row = el.closest("ul");
  if (row && row.scrollWidth > row.clientWidth) {
    const e = el.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    row.scrollLeft += e.left + e.width / 2 - (r.left + r.width / 2);
  }
  const b = el.getBoundingClientRect();
  if (b.top >= 0 && b.bottom <= innerHeight) return;
  const top = scrollY + b.top - Math.max(0, (innerHeight - b.height) / 2);
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

const STARS: [number, number, number][] = Array.from({ length: 40 }, (_, i) => [(i * 37) % 100, (i * 53) % 60, 1 + (i % 3) * 0.6]);
const CHEER: [number, "cheer" | "stand" | "balloon"][] = [
  [6, "cheer"],
  [14, "stand"],
  [22, "balloon"],
  [74, "cheer"],
  [84, "stand"],
  [93, "cheer"],
];

/**
 * A ride, opened: its world grows out of the ride's button to fill the screen,
 * the ride huge in the background, with the story on a card. ← → move along
 * the park; Esc closes back onto the ride.
 */
export default function RideTakeover({
  index,
  opener,
  onNav,
  onClose,
}: {
  index: number;
  /** The ride's button in the park, for the grow and shrink. */
  opener: (i: number) => HTMLElement | null;
  onNav: (i: number) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  /** True while growing or shrinking: input waits. */
  const busy = useRef(true);
  const still = useReducedMotion();
  const ride = RIDES[index];
  const zone = ZONES.find((z) => z.id === ride.zone)!;
  const Art = RIDE_COMPONENTS[ride.kind];
  const Game = ride.game ? GAME_COMPONENTS[ride.game] : null;
  const who = ride.who.map((id) => PEOPLE_BY_ID[id]).filter(Boolean);

  useGSAP(
    () => {
      const done = () => void (busy.current = false);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.from(root.current, { opacity: 0, duration: 0.3, onComplete: done });
        return;
      }
      gsap
        .timeline({ onComplete: done })
        .fromTo(root.current, { clipPath: circleAt(opener(index), 0) }, { clipPath: circleAt(opener(index), "full"), duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" })
        .from(".fr-to__card", { y: 40, opacity: 0, duration: 0.6, ease: "expo.out" }, 0.45);
    },
    { scope: root },
  );

  const close = () => {
    if (busy.current) return;
    busy.current = true;
    bringIntoView(opener(index));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return void gsap.to(root.current, { opacity: 0, duration: 0.25, onComplete: onClose });
    gsap
      .timeline({ onComplete: onClose })
      .to(".fr-to__card", { opacity: 0, y: 20, duration: 0.25 }, 0)
      .fromTo(root.current, { clipPath: circleAt(opener(index), "full") }, { clipPath: circleAt(opener(index), 0), duration: 0.6, ease: "expo.inOut" }, 0.1);
  };
  const nav = (d: number) => {
    if (busy.current) return;
    onNav((index + d + RIDES.length) % RIDES.length);
  };

  const keys = useRef({ close, nav, index });
  useEffect(() => {
    keys.current = { close, nav, index };
  });

  // Hold the page still, focus the dialog, keep Tab inside, Esc closes, arrows move.
  useEffect(() => {
    const el = root.current!;
    const lenis = getLenis();
    lenis?.stop();
    const before = document.activeElement as HTMLElement | null;
    el.querySelector<HTMLElement>(".fr-to__close")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
      else if (e.key === "ArrowRight") keys.current.nav(1);
      else if (e.key === "ArrowLeft") keys.current.nav(-1);
      if (e.key !== "Tab") return;
      const f = el.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // Always hand the page back, even if the close animation never finished.
      lenis?.start();
      (opener(keys.current.index) ?? before)?.focus?.({ preventScroll: true });
    };
    // Mount/unmount only: `index` changes on ← → and must not re-run this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prev = RIDES[(index + RIDES.length - 1) % RIDES.length];
  const next = RIDES[(index + 1) % RIDES.length];

  return createPortal(
    <div ref={root} className="fr-to" role="dialog" aria-modal="true" aria-labelledby="fr-to-title" data-game={ride.game ?? undefined}>
      <div className="fr-to__sky" aria-hidden>
        {STARS.map(([x, y, r], i) => (
          <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, animationDelay: `${(i % 7) * 0.4}s` }} />
        ))}
      </div>
      <div className="fr-to__stage" key={ride.id}>
        <div className="fr-to__frame">
          <div className="fr-to__art" aria-hidden>
            <Art mode="world" still={still} />
          </div>
          {Game && <Game still={still} />}
        </div>
      </div>
      <svg className="fr-to__ground" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
        <rect x="0" y="12" width="100" height="8" />
      </svg>
      <svg className="fr-to__crowd" viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax meet" aria-hidden>
        {CHEER.map(([x, pose], i) => (
          <Fig key={i} pose={pose} x={x * 16} y={156} s={0.8} color={colorOf(i)} flip={x > 50} />
        ))}
      </svg>

      <div className="fr-to__body" data-lenis-prevent>
        <article key={ride.id} className="fr-to__card">
          <p className="fr-to__kicker">
            {zone.label} · {index + 1} of {RIDES.length}
          </p>
          <h2 id="fr-to-title" className="fr-to__title">
            {ride.name}
          </h2>
          <p className="fr-to__activity">{ride.activity}</p>
          {who.length > 0 && (
            <ul className="fr-to__who" aria-label="Who's on the ride">
              {who.map((p) => (
                <li key={p.id} className="fr-chip">
                  <svg viewBox="-20 -150 40 152" aria-hidden>
                    <Fig pose="stand" x={0} y={0} color={p.color} />
                  </svg>
                  {p.name}
                </li>
              ))}
            </ul>
          )}
          <p className="fr-to__story">{ride.story}</p>
          <blockquote className="fr-to__memory">
            <p>{ride.memory}</p>
          </blockquote>
          <div className="fr-to__photos">
            <span className="fr-to__photo fr-to__photo--hero">
              <Still slug="friends" file={ride.photos[0]} alt={`${ride.name}, photo 1`} sizes="(max-width: 760px) 90vw, 34vw" priority />
            </span>
            {ride.photos.slice(1).map((file, i) => (
              <span key={file} className="fr-to__photo">
                <Still slug="friends" file={file} alt={`${ride.name}, photo ${i + 2}`} sizes="160px" />
              </span>
            ))}
          </div>
        </article>
      </div>

      <button type="button" className="fr-to__btn fr-to__prev" onClick={() => nav(-1)} aria-label={`Previous: ${prev.name}`}>
        ‹
      </button>
      <button type="button" className="fr-to__btn fr-to__next" onClick={() => nav(1)} aria-label={`Next: ${next.name}`}>
        ›
      </button>
      <button type="button" className="fr-to__close fr-to__btn" onClick={close} aria-label="Close" data-cursor="Close">
        ×
      </button>
    </div>,
    document.body,
  );
}
