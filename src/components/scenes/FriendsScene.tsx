"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Still } from "@/components/ui/Media";
import SceneFrame, { type SceneProps } from "./SceneFrame";

// Placeholder captions: swap for real ones.
const STRIPS = [
  { frames: ["01.jpg", "02.jpg", "03.jpg", "04.jpg"], caption: "Cottage · Aug", tilt: -5 },
  { frames: ["05.jpg", "06.jpg", "07.jpg", "08.jpg"], caption: "Homecoming", tilt: 3 },
  { frames: ["03.jpg", "07.jpg", "01.jpg", "06.jpg"], caption: "2:14 AM", tilt: -2 },
];

/** Friends: photobooth strips print out of the slot, one flash at a time. */
export default function FriendsScene({ active, standalone }: SceneProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const flashes = gsap.utils.toArray<HTMLElement>(".booth__flash");

      const tl = gsap.timeline({ delay: 0.15 });
      tl.from(".friends__title .ch", { yPercent: 110, rotation: 8, duration: 0.9, ease: "back.out(1.6)", stagger: 0.04 }, 0)
        .from(".friends__shadow", { opacity: 0, x: -20, y: -20, duration: 1, ease: "power3.out" }, 0.3)
        .from(".booth__slot", { scaleX: 0, duration: 0.6, ease: "expo.out" }, 0.1)
        .from(".booth", { yPercent: -112, duration: 1.3, ease: "power4.out", stagger: 0.18 }, 0.35)
        .from(".friends__meta > *", { opacity: 0, y: 16, duration: 0.8, stagger: 0.08, ease: "power3.out" }, 0.6);

      // Click… flash… click… flash.
      flashes.forEach((f, i) => {
        tl.fromTo(f, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power2.out" }, 0.9 + i * 0.09);
      });

      // Afterwards, a random frame flashes every couple of seconds.
      let next: gsap.core.Tween | null = null;
      const ambient = () => {
        const f = flashes[Math.floor(Math.random() * flashes.length)];
        gsap.fromTo(f, { opacity: 0.95 }, { opacity: 0, duration: 0.6, ease: "power2.out" });
        next = gsap.delayedCall(gsap.utils.random(1.4, 2.6), ambient);
      };
      next = gsap.delayedCall(3, ambient);
      return () => {
        next?.kill();
        gsap.killTweensOf(flashes);
        gsap.set(flashes, { clearProps: "opacity" });
      };
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <SceneFrame ref={ref} slug="friends" standalone={standalone}>
      <div className="friends__dots" aria-hidden />
      <h2 className="friends__title" aria-label="Friends">
        <span className="friends__shadow" aria-hidden>
          FRIENDS
        </span>
        <span className="friends__word" aria-hidden>
          {Array.from("FRIENDS").map((c, i) => (
            <span key={i} className="ch">
              {c}
            </span>
          ))}
        </span>
      </h2>

      <div className="booth-wrap">
        <span className="booth__slot" aria-hidden />
        <div className="booth-row">
          {STRIPS.map((s, si) => (
            <div key={si} className="booth" style={{ "--tilt": `${s.tilt}deg` } as CSSProperties}>
              {s.frames.map((f, fi) => (
                <div key={fi} className="booth__frame">
                  <Still slug="friends" file={f} sizes="(max-width: 700px) 26vw, 12vw" />
                  <span className="booth__flash" aria-hidden />
                </div>
              ))}
              <span className="booth__caption">{s.caption}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="friends__meta">
        <span>4 shots</span>
        <span>3 strips</span>
        <span>∞ nights</span>
      </div>
    </SceneFrame>
  );
}
