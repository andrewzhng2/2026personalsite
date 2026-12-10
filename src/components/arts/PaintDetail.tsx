"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/components/ui/SmoothScroll";
import { Still } from "@/components/ui/Media";
import { CRAFTS, craftPhoto } from "@/data/arts";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Radius that covers the whole viewport from a point. */
const cover = (x: number, y: number) =>
  Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 2;

/** Centre of a craft's paint blob on screen. */
const blobCentre = (id: string) => {
  const el = document.querySelector(`[data-craft="${id}"] .pb__paint`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/**
 * A craft, opened: its paint floods the screen from where you clicked, and
 * the photo, name and a few lines sit on that colour. Arrows move to the
 * next paint; closing drains the colour back into its blob.
 */
export default function PaintDetail({
  index,
  origin,
  onMove,
  onClose,
}: {
  index: number;
  origin: { x: number; y: number };
  onMove: (index: number) => void;
  onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const shown = useRef(false);
  const c = CRAFTS[index];
  const n = CRAFTS.length;
  const prev = CRAFTS[(index + n - 1) % n];
  const next = CRAFTS[(index + 1) % n];

  // Flood in.
  useGSAP(
    () => {
      const el = root.current!;
      if (still()) {
        gsap.from(el, { opacity: 0, duration: 0.25 });
        return;
      }
      const { x, y } = origin;
      gsap
        .timeline({ onComplete: () => window.dispatchEvent(new Event("cursor:refresh")) })
        .fromTo(
          el,
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${cover(x, y)}px at ${x}px ${y}px)`, duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" },
        )
        .from(".pd__photo", { clipPath: "inset(100% 0 0 0)", duration: 0.9, ease: "expo.out" }, 0.45)
        .from(".pd__info > *", { opacity: 0, y: 18, duration: 0.6, stagger: 0.06, ease: "power3.out" }, 0.55)
        .from(".pd__close", { opacity: 0, rotation: -90, duration: 0.5, ease: "power3.out" }, 0.6);
    },
    { scope: root },
  );

  // Moving between paints: the colour shifts (CSS), the contents slide over.
  useGSAP(
    () => {
      if (!shown.current) {
        shown.current = true;
        return;
      }
      if (still()) return;
      gsap.fromTo(".pd__photo", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
      gsap.fromTo(".pd__info > *", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.04, ease: "power3.out" });
    },
    { scope: root, dependencies: [index] },
  );

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = root.current!;
    if (still()) {
      gsap.to(el, { opacity: 0, duration: 0.2, onComplete: onClose });
      return;
    }
    const to = blobCentre(c.id) ?? origin;
    const from = cover(to.x, to.y);
    gsap
      .timeline({ onComplete: onClose })
      .to(".pd__body, .pd__close", { opacity: 0, duration: 0.25 }, 0)
      .fromTo(
        el,
        { clipPath: `circle(${from}px at ${to.x}px ${to.y}px)` },
        { clipPath: `circle(0px at ${to.x}px ${to.y}px)`, duration: 0.75, ease: "expo.inOut" },
        0.1,
      );
  };

  const keys = useRef({ id: c.id, close, move: (d: number) => onMove((index + d + n) % n) });
  useEffect(() => {
    keys.current = { id: c.id, close, move: (d: number) => onMove((index + d + n) % n) };
  });

  // Hold the page still, focus the dialog, keep Tab inside it, Esc / arrows.
  useEffect(() => {
    const el = root.current!;
    const lenis = getLenis();
    lenis?.stop();
    el.querySelector<HTMLElement>(".pd__close")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.close();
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
      document.querySelector<HTMLElement>(`[data-craft="${keys.current.id}"]`)?.focus({ preventScroll: true });
    };
  }, []);

  // Portalled to <body> so it sits above the site header.
  return createPortal(
    <div
      ref={root}
      className="pd"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pd-title"
      style={{ "--paint": c.color, "--paint-ink": c.ink } as CSSProperties}
      data-cursor-color={c.ink}
      data-cursor-ink={c.color}
    >
      <div className="pd__body" data-lenis-prevent>
        <div className="pd__photo">
          <Still key={c.id} slug="arts" file={craftPhoto(c.id)} sizes="(max-width: 760px) 90vw, 46vw" alt={c.name} />
        </div>
        <div className="pd__info">
          <p className="pd__pigment">
            <span className="pd__swatch" aria-hidden />
            No. {String(index + 1).padStart(2, "0")} · {c.pigment}
          </p>
          <h2 id="pd-title" className="pd__title">
            {c.name}
          </h2>
          <p className="pd__desc">{c.description}</p>
          <div className="pd__nav">
            <button type="button" onClick={() => onMove((index + n - 1) % n)} data-cursor="Prev">
              <span aria-hidden>←</span> {prev.name}
            </button>
            <button type="button" onClick={() => onMove((index + 1) % n)} data-cursor="Next">
              {next.name} <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
      <button type="button" className="pd__close" onClick={close} aria-label="Close" data-cursor="Close">
        ×
      </button>
    </div>,
    document.body,
  );
}
