"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { getLenis } from "@/components/ui/SmoothScroll";
import { BOOTH_STEPS as S, FLASH_MAX_OPACITY, shouldFlash } from "./booth";
import PhotoWall from "./PhotoWall";

const SIGN = "PHOTO BOOTH";

/**
 * Walk into the booth: the camera pushes in, the curtain shuts, 3-2-1,
 * four soft flashes, and the curtain opens onto the photo wall.
 */
export default function PhotoBooth() {
  const still = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const open = useRef(true);

  useGSAP(
    () => {
      const stage = ref.current!.querySelector<HTMLElement>(".fr-booth__stage")!;
      const wall = ref.current!.querySelector<HTMLElement>(".fr-wall")!;
      if (still) {
        open.current = true;
        gsap.from(wall, { opacity: 0, duration: 0.6, ease: "power1.out", scrollTrigger: { trigger: wall, start: "top 85%", once: true } });
        return;
      }

      const flash = ref.current!.querySelector(".fr-booth__flash")!;
      const lit = ref.current!.querySelectorAll<HTMLElement>(".fr-booth__poses i");
      let prev = 0;
      let last: number | null = null;
      const setOpen = (v: boolean) => {
        if (open.current === v) return;
        open.current = v;
        stage.toggleAttribute("data-open", v);
      };
      setOpen(false);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stage, start: "top top", end: "+=250%", pin: true, scrub: 0.6, anticipatePin: 1 },
        onUpdate: () => {
          // Flashes follow the scrubbed timeline, only on the way down,
          // and never closer together than FLASH_GAP_MS.
          const p = tl.progress();
          if (p > prev) {
            for (const f of S.flashes) {
              if (prev < f && p >= f && shouldFlash(performance.now(), last)) {
                last = performance.now();
                gsap.fromTo(flash, { opacity: FLASH_MAX_OPACITY }, { opacity: 0, duration: 0.35, ease: "power2.out", overwrite: true });
              }
            }
          }
          prev = p;
          setOpen(p >= S.curtainOpen);
        },
      });
      trigger.current = tl.scrollTrigger ?? null;

      const num = (sel: string, at: number, next: number) =>
        tl
          .fromTo(sel, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.03, ease: "back.out(2)" }, at)
          .to(sel, { opacity: 0, scale: 0.8, duration: 0.02 }, next - 0.02);

      tl.fromTo(".fr-booth__front", { scale: 1 }, { scale: 3.4, duration: S.curtainShut, ease: "power2.in" }, 0)
        .fromTo(".fr-booth__half--l", { xPercent: -101 }, { xPercent: 0, duration: 0.1, ease: "power2.inOut" }, S.curtainShut - 0.1)
        .fromTo(".fr-booth__half--r", { xPercent: 101 }, { xPercent: 0, duration: 0.1, ease: "power2.inOut" }, "<")
        .set([".fr-booth__front", ".fr-booth__backdrop"], { autoAlpha: 0 }, S.curtainShut)
        .fromTo(".fr-booth__shot", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, S.curtainShut + 0.02);
      num(".fr-booth__n3", S.three, S.two);
      num(".fr-booth__n2", S.two, S.one);
      num(".fr-booth__n1", S.one, S.flashes[0]);
      tl.fromTo(".fr-booth__smile", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.03 }, S.flashes[0] - 0.03);
      S.flashes.forEach((f, k) => tl.set(lit[k], { opacity: 1 }, f));
      tl.to([".fr-booth__smile", ".fr-booth__shot"], { autoAlpha: 0, duration: 0.04 }, S.curtainOpen - 0.04)
        .to(".fr-booth__half--l", { xPercent: -101, duration: 0.12, ease: "power2.inOut" }, S.curtainOpen)
        .to(".fr-booth__half--r", { xPercent: 101, duration: 0.12, ease: "power2.inOut" }, S.curtainOpen)
        .to({}, { duration: 1 - S.curtainOpen - 0.12 });

      return () => {
        trigger.current = null;
        open.current = true;
        stage.removeAttribute("data-open");
      };
    },
    { scope: ref, dependencies: [still], revertOnUpdate: true },
  );

  /** Tabbing into a hidden wall jumps past the show so the photo is visible. */
  const reveal = () => {
    const st = trigger.current;
    if (open.current || !st) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(st.end, { immediate: true, force: true });
    else window.scrollTo({ top: st.end });
  };

  return (
    <section ref={ref} id="fr-booth" className="fr-booth" aria-label="Photo booth">
      <div className="fr-booth__stage" onFocus={reveal}>
        <h2 className="fr-booth__heading">Say cheese</h2>
        <PhotoWall />
        {!still && (
          <div className="fr-booth__over" aria-hidden>
            <div className="fr-booth__backdrop" />
            <div className="fr-booth__front">
              <div className="fr-booth__sign">
                {SIGN.split("").map((c, i) => (
                  <span key={i}>{c === " " ? " " : c}</span>
                ))}
              </div>
              <div className="fr-booth__canopy" />
              <div className="fr-booth__body">
                <div className="fr-booth__window">
                  <span className="fr-booth__drape fr-booth__drape--l" />
                  <span className="fr-booth__drape fr-booth__drape--r" />
                  <span className="fr-booth__stool" />
                </div>
                <div className="fr-booth__slot">
                  <b>4 POSES</b>
                  <span>★ 1 ticket ★</span>
                </div>
              </div>
            </div>
            <div className="fr-booth__half fr-booth__half--l" />
            <div className="fr-booth__half fr-booth__half--r" />
            <div className="fr-booth__shot">
              <span className="fr-booth__num fr-booth__n3">3</span>
              <span className="fr-booth__num fr-booth__n2">2</span>
              <span className="fr-booth__num fr-booth__n1">1</span>
              <span className="fr-booth__smile">Smile!</span>
              <span className="fr-booth__poses">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="fr-booth__flash" />
          </div>
        )}
      </div>
    </section>
  );
}
