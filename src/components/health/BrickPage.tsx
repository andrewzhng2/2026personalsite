"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/components/ui/SmoothScroll";
import { Still } from "@/components/ui/Media";
import { PRACTICES, practicePhoto } from "@/data/health";
import { wrap } from "./garden";
import { useTimeOfDay } from "./useTimeOfDay";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FULL = "inset(0px 0px 0px 0px round 0px)";

/** The clip that shows only a practice's brick, as it sits on screen now. */
const brickClip = (id: string) => {
  const el = document.querySelector(`.hp__stage [data-practice="${id}"]`);
  if (!el) return "inset(50% 50% 50% 50% round 6px)";
  const r = el.getBoundingClientRect();
  return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 6px)`;
};

/**
 * A practice, opened: you step through its glass brick, which grows to fill
 * the screen as a frosted pane, with a photo, what I do, and what has and
 * hasn't worked. Arrows step through the six; closing shrinks the pane back
 * into the brick you're on.
 */
export default function BrickPage({
  index,
  onMove,
  onClose,
}: {
  index: number;
  onMove: (index: number) => void;
  /** Called once the pane has shrunk back into its brick. */
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const grow = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);
  const shown = useRef(false);
  const time = useTimeOfDay();
  const n = PRACTICES.length;
  const p = PRACTICES[index];
  const prev = PRACTICES[wrap(index - 1, n)];
  const next = PRACTICES[wrap(index + 1, n)];

  // Step through the glass.
  useGSAP(
    () => {
      const el = root.current!;
      if (still()) {
        gsap.from(el, { opacity: 0, duration: 0.25 });
        return;
      }
      grow.current = gsap
        .timeline({ onComplete: () => window.dispatchEvent(new Event("cursor:refresh")) })
        .fromTo(el, { clipPath: brickClip(p.id) }, { clipPath: FULL, duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" })
        .from(".hpb__photo", { clipPath: "inset(100% 0 0 0)", duration: 0.9, ease: "expo.out" }, 0.45)
        .from(".hpb__info > *", { opacity: 0, y: 18, duration: 0.6, stagger: 0.05, ease: "power3.out" }, 0.5)
        .from(".hpb__close", { opacity: 0, rotation: -90, duration: 0.5, ease: "power3.out" }, 0.6);
    },
    { scope: root },
  );

  // Moving between practices: the contents slide over.
  useGSAP(
    () => {
      if (!shown.current) {
        shown.current = true;
        return;
      }
      if (still()) return;
      gsap.fromTo(".hpb__photo", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
      gsap.fromTo(".hpb__info > *", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.03, ease: "power3.out" });
      root.current!.querySelector(".hpb__body")?.scrollTo({ top: 0 });
    },
    { scope: root, dependencies: [index] },
  );

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = root.current!;
    // A close mid-grow shrinks from wherever the grow had got to.
    grow.current?.kill();
    if (still()) {
      gsap.to(el, { opacity: 0, duration: 0.25, onComplete: onClose });
      return;
    }
    const from = el.style.clipPath && el.style.clipPath !== "none" ? el.style.clipPath : FULL;
    gsap
      .timeline({ onComplete: onClose })
      .to(".hpb__body, .hpb__close", { opacity: 0, duration: 0.25 }, 0)
      .fromTo(el, { clipPath: from }, { clipPath: brickClip(p.id), duration: 0.75, ease: "expo.inOut" }, 0.1);
  };

  const keys = useRef({ id: p.id, close, move: (d: number) => void (closing.current || onMove(wrap(index + d, n))) });
  useEffect(() => {
    keys.current = { id: p.id, close, move: (d: number) => void (closing.current || onMove(wrap(index + d, n))) };
  });

  // Hold the page still, focus the dialog, keep Tab inside it, Esc / arrows.
  useEffect(() => {
    const el = root.current!;
    const lenis = getLenis();
    lenis?.stop();
    el.querySelector<HTMLElement>(".hpb__close")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
      if (closing.current) return;
      if (e.key === "ArrowLeft") keys.current.move(-1);
      if (e.key === "ArrowRight") keys.current.move(1);
      if (e.key !== "Tab") return;
      const f = el.querySelectorAll<HTMLElement>("button, [href]");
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
      document.querySelector<HTMLElement>(`.hp__stage [data-practice="${keys.current.id}"]`)?.focus({ preventScroll: true });
    };
  }, []);

  // Portalled to <body> so it sits above the site header.
  return createPortal(
    <div ref={root} className="hpb" role="dialog" aria-modal="true" aria-labelledby="hp-brick-title" data-time={time}>
      <div className="hpb__body" data-lenis-prevent>
        <div className="hpb__photo">
          <Still key={p.id} slug="health" file={practicePhoto(p.id)} sizes="(max-width: 760px) 80vw, 36vw" alt={p.name} />
        </div>
        <div className="hpb__info">
          <p className="hpb__label">
            {String(index + 1).padStart(2, "0")} · {p.tier}
          </p>
          <h2 id="hp-brick-title" className="hpb__title">
            {p.name}
          </h2>
          <p className="hpb__routine">{p.routine}</p>
          <p className="hpb__stat">
            <span className="hpb__stat-value">{p.stat.value}</span>
            <span className="hpb__stat-label">{p.stat.label}</span>
          </p>
          <div className="hpb__practice">
            <h3 className="hpb__h">What I do</h3>
            <p>{p.practice}</p>
          </div>
          <div className="hpb__lists">
            <div>
              <h3 className="hpb__h">
                <span aria-hidden>✓ </span>What&apos;s worked
              </h3>
              <ul>
                {p.worked.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="hpb__h">
                <span aria-hidden>✕ </span>What hasn&apos;t
              </h3>
              <ul>
                {p.didnt.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="hpb__nav">
            <button type="button" onClick={() => keys.current.move(-1)} data-cursor="Prev">
              <span aria-hidden>←</span> {prev.name}
            </button>
            <button type="button" onClick={() => keys.current.move(1)} data-cursor="Next">
              {next.name} <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
      <button type="button" className="hpb__close" onClick={close} aria-label="Close" data-cursor="Close">
        ×
      </button>
    </div>,
    document.body,
  );
}
