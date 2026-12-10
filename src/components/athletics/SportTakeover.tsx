"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/components/ui/SmoothScroll";
import { Still } from "@/components/ui/Media";
import { ROSTER } from "@/data/athletics";
import { SportSkin } from "./skins";

/** Clip-path circle centred on an element, or the screen centre. */
function circleAt(el: HTMLElement | null, r: number | "full") {
  const b = el?.isConnected ? el.getBoundingClientRect() : null;
  const x = b ? b.left + b.width / 2 : innerWidth / 2;
  const y = b ? b.top + b.height / 2 : innerHeight / 2;
  const R = r === "full" ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20 : r;
  return `circle(${R}px at ${x}px ${y}px)`;
}

/**
 * A jersey, opened: its sport's world grows out of the jersey to fill the
 * screen, with the story and photos on a card. ← → move along the bench.
 */
export default function SportTakeover({
  index,
  jersey,
  onNav,
  onClose,
}: {
  index: number;
  /** The jersey button for a sport, for the grow and shrink. */
  jersey: (i: number) => HTMLElement | null;
  onNav: (i: number) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const sport = ROSTER[index];
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useGSAP(
    () => {
      if (still()) {
        gsap.from(root.current, { opacity: 0, duration: 0.3 });
        return;
      }
      gsap
        .timeline()
        .fromTo(root.current, { clipPath: circleAt(jersey(index), 0) }, { clipPath: circleAt(jersey(index), "full"), duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" })
        .from(".ax-to__card", { y: 40, opacity: 0, duration: 0.6, ease: "expo.out" }, 0.45);
    },
    { scope: root },
  );

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (still()) return void gsap.to(root.current, { opacity: 0, duration: 0.25, onComplete: onClose });
    gsap
      .timeline({ onComplete: onClose })
      .to(".ax-to__card", { opacity: 0, y: 20, duration: 0.25 }, 0)
      .fromTo(root.current, { clipPath: circleAt(jersey(index), "full") }, { clipPath: circleAt(jersey(index), 0), duration: 0.6, ease: "expo.inOut" }, 0.1);
  };
  const nav = (d: number) => onNav((index + d + ROSTER.length) % ROSTER.length);

  const keys = useRef({ close, nav });
  useEffect(() => {
    keys.current = { close, nav };
  });

  // Hold the page still, focus the dialog, keep Tab inside, Esc closes, arrows move.
  useEffect(() => {
    const el = root.current!;
    const lenis = getLenis();
    lenis?.stop();
    const before = document.activeElement as HTMLElement | null;
    el.querySelector<HTMLElement>(".ax-to__close")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
      else if (e.key === "ArrowRight") keys.current.nav(1);
      else if (e.key === "ArrowLeft") keys.current.nav(-1);
      if (e.key !== "Tab") return;
      const f = el.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])");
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
      lenis?.start();
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      ref={root}
      className="ax-to"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ax-to-title"
      style={{ "--jc": sport.color, "--ji": sport.ink } as CSSProperties}
    >
      <SportSkin key={sport.id} id={sport.id} />
      <div className="ax-to__body" data-lenis-prevent>
        <article key={sport.id} className="ax-to__card">
          <span className="ax-to__hero">
            <Still slug="athletics" file={sport.photos[0]} alt={sport.name} sizes="(max-width: 760px) 90vw, 40vw" priority />
          </span>
          <div className="ax-to__info">
            <p className="ax-to__num">
              #{sport.number} · {index + 1} of {ROSTER.length}
            </p>
            <h2 id="ax-to-title" className="ax-to__title">
              {sport.name}
            </h2>
            <p className="ax-to__tagline">{sport.tagline}</p>
            <dl className="ax-to__facts">
              {sport.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="ax-to__desc">{sport.description}</p>
            <div className="ax-to__photos">
              {sport.photos.slice(1).map((file, i) => (
                <span key={file} className="ax-to__photo">
                  <Still slug="athletics" file={file} alt={`${sport.name}, photo ${i + 2}`} sizes="200px" />
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>

      <div className="ax-to__nav">
        <button type="button" className="ax-to__btn" onClick={() => nav(-1)} aria-label={`Previous: ${ROSTER[(index + ROSTER.length - 1) % ROSTER.length].name}`}>
          ←
        </button>
        <button type="button" className="ax-to__btn" onClick={() => nav(1)} aria-label={`Next: ${ROSTER[(index + 1) % ROSTER.length].name}`}>
          →
        </button>
      </div>
      <button type="button" className="ax-to__close ax-to__btn" onClick={close} aria-label="Close" data-cursor="Close">
        ×
      </button>
    </div>,
    document.body,
  );
}
