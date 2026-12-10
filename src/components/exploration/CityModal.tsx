"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/components/ui/SmoothScroll";
import { cityPhoto, fmtLoc, type City } from "@/data/exploration";
import { Still } from "@/components/ui/Media";
import PolaroidCard from "./PolaroidCard";

/**
 * A pinned city, opened: the print grows out of its spot on the map into a
 * large polaroid, with when, why and a short story beside it.
 */
export default function CityModal({ city, from, onClose }: { city: City; from: HTMLElement | null; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Transform that puts the big print exactly over the small one it came from.
  const offset = () => {
    const print = root.current?.querySelector<HTMLElement>(".cm__print");
    if (!print || !from || !from.isConnected) return null;
    gsap.set(print, { clearProps: "transform" });
    const a = from.getBoundingClientRect();
    const b = print.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    return {
      x: a.left + a.width / 2 - (b.left + b.width / 2),
      y: a.top + a.height / 2 - (b.top + b.height / 2),
      scale: a.width / b.width,
    };
  };

  useGSAP(
    () => {
      if (still()) return;
      const o = offset();
      const tl = gsap.timeline();
      tl.from(".cm__backdrop", { opacity: 0, duration: 0.4 }, 0);
      if (o) tl.from(".cm__print", { ...o, rotation: -8, duration: 0.75, ease: "expo.out" }, 0);
      else tl.from(".cm__print", { y: 40, opacity: 0, duration: 0.6, ease: "expo.out" }, 0);
      tl.from(".cm__info > *", { opacity: 0, y: 14, duration: 0.5, stagger: 0.06, ease: "power3.out" }, 0.25).from(
        ".cm__extra",
        { opacity: 0, y: 20, rotation: 0, duration: 0.6, stagger: 0.1, ease: "back.out(1.6)" },
        0.45,
      );
    },
    { scope: root },
  );

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (still()) return onClose();
    const o = offset();
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(".cm__info, .cm__extras, .cm__close", { opacity: 0, duration: 0.2 }, 0).to(".cm__backdrop", { opacity: 0, duration: 0.4 }, 0.1);
    if (o) tl.to(".cm__print", { ...o, rotation: -4, duration: 0.5, ease: "power3.inOut" }, 0);
    else tl.to(".cm__print", { opacity: 0, y: 30, duration: 0.3 }, 0);
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // Hold the page still, focus the dialog, keep Tab inside it, close on Esc.
  useEffect(() => {
    const el = root.current!;
    const lenis = getLenis();
    lenis?.stop();
    const before = document.activeElement as HTMLElement | null;
    el.querySelector<HTMLElement>(".cm__close")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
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

  // Portalled to <body> so it sits above the site header.
  return createPortal(
    <div ref={root} className="cm" role="dialog" aria-modal="true" aria-labelledby="cm-title">
      <div className="cm__backdrop" onClick={close} />
      <div className="cm__body" data-lenis-prevent>
        <div className="cm__print">
          <PolaroidCard city={city} revealed sizes="(max-width: 760px) 80vw, 380px" className="pc--big" />
        </div>

        <div className="cm__info">
          <p className="cm__loc">{fmtLoc(city.loc)}</p>
          <h2 id="cm-title" className="cm__title">
            {city.city}
          </h2>
          <p className="cm__country">{city.country}</p>
          <dl className="cm__facts">
            <div>
              <dt>When</dt>
              <dd>{city.when}</dd>
            </div>
            <div>
              <dt>Why I was there</dt>
              <dd>{city.why}</dd>
            </div>
          </dl>
          <p className="cm__story">{city.story}</p>
          <div className="cm__extras">
            {city.photos.slice(1).map((file, i) => (
              <span key={file} className="cm__extra" style={{ rotate: `${i % 2 ? 4 : -3}deg` }}>
                <span className="cm__extra-photo">
                  <Still slug="exploration" file={cityPhoto(file)} sizes="200px" alt={`${city.city}, photo ${i + 2}`} />
                </span>
              </span>
            ))}
          </div>
        </div>

        <button type="button" className="cm__close" onClick={close} aria-label="Close" data-cursor="Close">
          ×
        </button>
      </div>
    </div>,
    document.body,
  );
}
