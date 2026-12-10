"use client";

import { useSyncExternalStore } from "react";

function useMedia(query: string, serverValue: boolean) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)", false);

/** True on devices with a real hover (mouse / trackpad). */
/** True on narrow, phone-sized screens. */
export const useNarrow = () => useMedia("(max-width: 760px)", false);

export const useCanHover = () => useMedia("(hover: hover) and (pointer: fine)", true);

/**
 * Fits every [data-fit] element inside `root` to its parent's width.
 * data-fit="0.94" → 94% of the parent. data-maxh="0.4" caps the font size
 * at 40% of the viewport height.
 */
export function fitText(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-fit]").forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    el.style.fontSize = "100px";
    const w = el.scrollWidth;
    if (!w) return;
    const target = parent.clientWidth * Number(el.dataset.fit || 1);
    let size = (100 * target) / w;
    const maxh = Number(el.dataset.maxh || 0);
    if (maxh) size = Math.min(size, window.innerHeight * maxh);
    el.style.fontSize = `${size.toFixed(2)}px`;
  });
}
