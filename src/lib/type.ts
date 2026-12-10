import { gsap } from "./gsap";

/**
 * Typewriter effect: clears every element matching `selector` inside `scope`
 * at time `at`, then types them one after another. Full text comes from
 * data-text. Returns a function that restores the full text (for cleanup).
 */
export function typeInto(
  tl: gsap.core.Timeline,
  scope: Element,
  selector: string,
  { cps = 38, gap = 0.12, at }: { cps?: number; gap?: number; at?: number } = {},
) {
  const els = Array.from(scope.querySelectorAll<HTMLElement>(selector));
  let t = at ?? tl.duration();
  els.forEach((el) => tl.set(el, { textContent: "" }, t));
  els.forEach((el) => {
    const full = el.dataset.text ?? "";
    const state = { n: 0 };
    const d = Math.max(full.length / cps, 0.05);
    tl.to(
      state,
      {
        n: full.length,
        duration: d,
        ease: "none",
        onUpdate: () => {
          el.textContent = full.slice(0, Math.round(state.n));
        },
      },
      t,
    );
    t += d + gap;
  });
  return () => els.forEach((el) => (el.textContent = el.dataset.text ?? ""));
}
