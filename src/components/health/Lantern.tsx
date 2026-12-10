"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** How long a lantern lit by a passing hand stays lit in daylight. */
const LINGER_MS = 3000;

/**
 * A stone lantern (tōrō). Hover lights it; in daylight it goes out again a
 * little after the hand leaves. A tap toggles it. At dusk it is always lit.
 */
export default function Lantern({ size, dusk, className = "" }: { size: "large" | "small"; dusk: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [touched, setTouched] = useState(false);
  const lit = dusk || touched;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A gentle flicker, only while lit.
  useGSAP(
    () => {
      if (!lit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(".hp__lantern-flame", {
        opacity: "random(0.82, 1)",
        duration: "random(0.08, 0.2)",
        ease: "none",
        repeat: -1,
        repeatRefresh: true,
      });
    },
    { scope: ref, dependencies: [lit], revertOnUpdate: true },
  );

  const enter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    setTouched(true);
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTouched(false), LINGER_MS);
  };
  const tap = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    window.clearTimeout(timer.current);
    setTouched((t) => !t);
  };

  return (
    <div
      ref={ref}
      className={`hp__lantern hp__lantern--${size} ${className}`}
      data-lit={lit ? "" : undefined}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onPointerUp={tap}
      aria-hidden
    >
      <span className="hp__lantern-glow" />
      <svg viewBox="0 0 100 170">
        {/* hōju finial and roof */}
        <path className="hp__stone-dark" d="M50 2 C56 2 58 9 54 13 L56 17 L44 17 L46 13 C42 9 44 2 50 2 Z" />
        <path className="hp__stone" d="M8 44 C20 40 30 30 44 18 L56 18 C70 30 80 40 92 44 C86 48 80 47 76 46 L24 46 C20 47 14 48 8 44 Z" />
        <path className="hp__stone-dark" d="M10 44 C20 46 80 46 90 44 L84 50 L16 50 Z" />
        {/* firebox, with its windows */}
        <rect className="hp__stone" x={28} y={50} width={44} height={34} />
        <rect className="hp__lantern-flame" x={35} y={56} width={30} height={22} rx={1} />
        <rect className="hp__stone-dark" x={48.5} y={56} width={3} height={22} />
        {/* platform, post, base */}
        <path className="hp__stone" d="M18 84 L82 84 L76 94 L24 94 Z" />
        <rect className="hp__stone" x={40} y={94} width={20} height={50} rx={2} />
        <rect className="hp__stone-dark" x={40} y={94} width={6} height={50} />
        <path className="hp__stone" d="M22 144 L78 144 L86 158 L14 158 Z" />
        <rect className="hp__stone-dark" x={10} y={158} width={80} height={8} rx={2} />
      </svg>
    </div>
  );
}
