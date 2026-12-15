"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Still } from "@/components/ui/Media";
import SceneFrame, { type SceneProps } from "./SceneFrame";

/**
 * Family: heritage and roots. Rice-paper ground, a lattice border, a hanging
 * scroll that unrolls, and a red seal (张, Zhang) pressed in at the end.
 * 饮水思源: "when you drink water, remember its source."
 */
export default function FamilyScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.2 })
        .from(".family__glyph", { opacity: 0, scale: 1.08, duration: 2.4, ease: "power2.out" }, 0)
        .from(".family__lattice", { opacity: 0, duration: 1.6 }, 0)
        .from(".family__title .ch-line", { yPercent: 105, duration: 1.4, ease: "expo.out" }, 0.1)
        .from(".family__sub", { opacity: 0, y: 14, duration: 1.2, ease: "power2.out" }, 0.5)
        .from(".family__scroll-paper", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.6, ease: "power3.inOut" }, 0.3)
        .from(".family__rod--bottom", { y: () => -(ref.current!.querySelector(".family__scroll-paper")!.clientHeight), duration: 1.6, ease: "power3.inOut" }, 0.3)
        .from(".family__print", { opacity: 0, y: 40, rotation: 0, duration: 1.2, ease: "power3.out", stagger: 0.15 }, 0.8)
        .from(".family__vertical span", { opacity: 0, y: -10, duration: 0.6, stagger: 0.12, ease: "power2.out" }, 1.1)
        .from(".family__seal", { scale: 2.2, opacity: 0, rotation: -18, duration: 0.5, ease: "back.out(2.2)" }, 1.8);
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="family" standalone={standalone}>
      <div className="family__lattice" aria-hidden />
      <div className="family__glyph" lang="zh-Hans" aria-hidden>
        家
      </div>

      <div className="family__copy">
        <h2 className="family__title">
          <span className="ch-mask">
            <span className="ch-line">Family</span>
          </span>
        </h2>
        <p className="family__sub">
          <span lang="zh-Hans">家人</span> · where every story starts
        </p>
      </div>

      <div className="family__scroll" aria-hidden>
        <span className="family__rod family__rod--top" />
        <div className="family__scroll-paper">
          <div className="family__scroll-img">
            <Still slug="family" file="family1.jpg" sizes="(max-width: 700px) 50vw, 22vw" />
          </div>
        </div>
        <span className="family__rod family__rod--bottom" />
      </div>

      <figure className="family__print family__print--a">
        <div className="family__print-img">
          <Still slug="family" file="family2.jpg" sizes="16vw" />
        </div>
        <figcaption>Lunar New Year!</figcaption>
      </figure>
      <figure className="family__print family__print--b">
        <div className="family__print-img">
          <Still slug="family" file="family3.jpg" sizes="16vw" />
        </div>
        <figcaption>The Zoo!</figcaption>
      </figure>

      <p className="family__vertical" lang="zh-Hans" title="When you drink water, remember its source">
        {Array.from("饮水思源").map((c) => (
          <span key={c}>{c}</span>
        ))}
      </p>
      <div className="family__seal" lang="zh-Hans" aria-hidden>
        <span>张</span>
      </div>
    </SceneFrame>
  );
}
