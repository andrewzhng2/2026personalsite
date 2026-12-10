"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * A small dot that trails the pointer.
 *  data-cursor="Enter"        → grows into a labelled disc
 *  data-cursor-color="#hex"   → takes that colour (data-cursor-ink for the label)
 * Dispatch a "cursor:refresh" window event after changing those attributes
 * under a still pointer, so the cursor re-reads them.
 * Fine pointers only; touch devices never see it.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    const labelEl = labelRef.current;
    if (!el || !labelEl) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.documentElement.classList.add("has-cursor");
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    let shown = false;
    const at = { x: -1, y: -1 };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      at.x = e.clientX;
      at.y = e.clientY;
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        el.dataset.visible = "true";
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const apply = (t: Element | null) => {
      if (!t || !t.closest) return;
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      const tinted = t.closest<HTMLElement>("[data-cursor-color]");
      const link = t.closest("a, button, [role=button]");
      const text = labelled?.dataset.cursor ?? "";
      labelEl.textContent = text;
      el.dataset.state = text ? "label" : link ? "link" : "";
      if (tinted) {
        el.style.setProperty("--cc", tinted.dataset.cursorColor ?? "");
        el.style.setProperty("--ci", tinted.dataset.cursorInk ?? "#0B0B0C");
        el.dataset.tinted = "true";
      } else {
        el.dataset.tinted = "false";
      }
    };
    const over = (e: PointerEvent) => apply(e.target as Element | null);
    const refresh = () => {
      if (at.x >= 0) apply(document.elementFromPoint(at.x, at.y));
    };

    const leave = () => {
      el.dataset.visible = "false";
      shown = false;
    };
    const down = () => (el.dataset.pressed = "true");
    const up = () => (el.dataset.pressed = "false");

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("cursor:refresh", refresh);
    return () => {
      window.removeEventListener("cursor:refresh", refresh);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden data-visible="false">
      <div className="cursor__dot">
        <span ref={labelRef} className="cursor__label" />
      </div>
    </div>
  );
}
