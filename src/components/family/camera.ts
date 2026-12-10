import type { Rect } from "@/data/family";

/**
 * The camera is the house SVG's viewBox. These work out which viewBox shows a
 * rect on a screen of a given size, leaving room for the page's chrome.
 * No runtime imports, so `npm test` loads it directly.
 */

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The viewBox that shows all of `r`, centred in the part of a vw × vh screen inside `ins`. */
export function fitRect(r: Rect, vw: number, vh: number, ins: Insets): Rect {
  const aw = Math.max(1, vw - ins.left - ins.right);
  const ah = Math.max(1, vh - ins.top - ins.bottom);
  const s = Math.min(aw / r.w, ah / r.h);
  return {
    x: r.x - ins.left / s - (aw / s - r.w) / 2,
    y: r.y - ins.top / s - (ah / s - r.h) / 2,
    w: vw / s,
    h: vh / s,
  };
}

/**
 * For narrow screens: zoom so that `r` fills the safe area's height, but
 * never so far that less than `minW` of it shows across; what doesn't fit
 * across, you pan along. `pan` runs 0 (left end) to 1 (right end).
 * Returns the view, and `span`: how far the view can pan, in world units
 * (0 when it all fits).
 */
export function panView(r: Rect, vw: number, vh: number, ins: Insets, minW: number, pan: number): { view: Rect; span: number; scale: number } {
  const aw = Math.max(1, vw - ins.left - ins.right);
  const ah = Math.max(1, vh - ins.top - ins.bottom);
  const s = Math.min(ah / r.h, minW > 0 ? aw / Math.min(minW, r.w) : Infinity);
  const w = vw / s;
  const h = vh / s;
  const y = r.y - ins.top / s - (ah / s - r.h) / 2;
  const minX = r.x - ins.left / s;
  const maxX = r.x + r.w + ins.right / s - w;
  if (maxX <= minX) {
    return { view: { x: r.x - ins.left / s - (aw / s - r.w) / 2, y, w, h }, span: 0, scale: s };
  }
  const p = Math.min(1, Math.max(0, pan));
  return { view: { x: minX + (maxX - minX) * p, y, w, h }, span: maxX - minX, scale: s };
}

/** How far (in 0–1 pan) a screen drag of `dx` px moves a view from `panView`. */
export const panBy = (span: number, scale: number, dx: number) => (span > 0 ? -dx / scale / span : 0);

/** `r` grown by `k` of its size on every side. */
export const pad = (r: Rect, k: number): Rect => ({ x: r.x - r.w * k, y: r.y - r.h * k, w: r.w * (1 + 2 * k), h: r.h * (1 + 2 * k) });
