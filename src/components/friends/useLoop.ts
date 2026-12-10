"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Build a ride's looping timeline and run it only while the ride is on
 * screen. In the takeover (`gated: false`) it just runs. Nothing runs when
 * `still`; everything is killed on unmount.
 */
export function useLoop(scope: RefObject<Element | null>, build: () => gsap.core.Timeline | gsap.core.Tween | void, still: boolean, gated = true) {
  useGSAP(
    () => {
      if (still || !scope.current) return;
      const anim = build();
      if (!anim || !gated) return;
      anim.pause();
      const st = ScrollTrigger.create({
        trigger: scope.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? anim.play() : anim.pause()),
      });
      if (st.isActive) anim.play();
      return () => st.kill();
    },
    { scope, dependencies: [still, gated], revertOnUpdate: true },
  );
}
