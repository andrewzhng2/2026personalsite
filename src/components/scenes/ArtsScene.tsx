"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { typeInto } from "@/lib/type";
import { Still } from "@/components/ui/Media";
import SceneFrame, { type SceneProps } from "./SceneFrame";

// Placeholder pages: swap in a real excerpt.
const SCRIPT: { kind: "trans" | "slug" | "action" | "char" | "paren" | "dial"; text: string }[] = [
  { kind: "trans", text: "FADE IN:" },
  { kind: "slug", text: "EXT. ORCHARD – NIGHT" },
  { kind: "action", text: "Moonlight filter through dense olive trees, casting sharp, shiting shadows across the stone courtyard." },
  { kind: "char", text: "ROMEO" },
  { kind: "paren", text: "(barely above a whisper)" },
  { kind: "dial", text: "But soft! what light through through yonder window breaks?" },
];

/**
 * Arts, in two acts. Act I: a curtained stage, lit only where your cursor
 * points the spotlight. Act II: below the footlights, a screenplay types itself.
 */
export default function ArtsScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const el = ref.current!;
      const st = stage.current!;
      const light = { x: 50, y: 55 };
      const apply = () => {
        st.style.setProperty("--lx", `${light.x}%`);
        st.style.setProperty("--ly", `${light.y}%`);
      };

      // Until the visitor takes the light, it wanders the stage by itself.
      const wander = gsap
        .timeline({ repeat: -1, yoyo: true, onUpdate: apply, delay: 1.2 })
        .to(light, { x: 30, y: 45, duration: 2.6, ease: "sine.inOut" })
        .to(light, { x: 68, y: 62, duration: 3.2, ease: "sine.inOut" })
        .to(light, { x: 52, y: 40, duration: 2.4, ease: "sine.inOut" });

      const xTo = gsap.quickTo(light, "x", { duration: 0.6, ease: "power3", onUpdate: apply });
      const yTo = gsap.quickTo(light, "y", { duration: 0.6, ease: "power3", onUpdate: apply });
      const move = (e: PointerEvent) => {
        wander.pause();
        const r = st.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width) * 100);
        yTo(((e.clientY - r.top) / r.height) * 100);
      };
      st.addEventListener("pointermove", move);

      const tl = gsap.timeline({ delay: 0.1 });
      tl.from(".arts__curtain--l", { xPercent: 60, duration: 1.6, ease: "power3.inOut" }, 0)
        .from(".arts__curtain--r", { xPercent: -60, duration: 1.6, ease: "power3.inOut" }, 0)
        .from(".arts__dark", { opacity: 1, duration: 0.01 }, 0)
        .from(".arts__beam", { opacity: 0, duration: 0.25, ease: "steps(3)" }, 0.9)
        .from(".arts__title .ch-line", { yPercent: 105, duration: 1.2, ease: "expo.out" }, 1)
        .from(".arts__act", { opacity: 0, duration: 0.8, stagger: 0.5 }, 1.1)
        .from(".arts__footlight", { opacity: 0, duration: 0.3, stagger: 0.04 }, 0.6)
        .from(".arts__page", { yPercent: 30, opacity: 0, duration: 1, ease: "power3.out" }, 0.8);
      const restore = typeInto(tl, el, ".sp__line", { cps: 34, gap: 0.25, at: 1.6 });

      return () => {
        st.removeEventListener("pointermove", move);
        restore();
      };
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="arts" standalone={standalone}>
      <div ref={stage} className="arts__stage" data-cursor-color="#FFF4D6" data-cursor-ink="#2a0a08">
        <div className="arts__photo" aria-hidden>
          <Still slug="arts" file="02.jpg" sizes="100vw" />
        </div>
        <span className="arts__act arts__act--1">Act I · The Stage</span>
        <h2 className="arts__title">
          <span className="ch-mask">
            <span className="ch-line">Arts</span>
          </span>
        </h2>
        <div className="arts__beam" aria-hidden />
        <div className="arts__dark" aria-hidden />
        <div className="arts__valance" aria-hidden />
        <div className="arts__curtain arts__curtain--l" aria-hidden />
        <div className="arts__curtain arts__curtain--r" aria-hidden />
        <div className="arts__lip" aria-hidden>
          {Array.from({ length: 13 }).map((_, i) => (
            <span key={i} className="arts__footlight" />
          ))}
        </div>
      </div>

      <div className="arts__page">
        <span className="arts__act arts__act--2">Act II · The Page</span>
        <div className="sp" aria-label="Screenplay excerpt">
          {SCRIPT.map((l, i) => (
            <p key={i} className={`sp__line sp__line--${l.kind}`} data-text={l.text}>
              {l.text}
            </p>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
}
