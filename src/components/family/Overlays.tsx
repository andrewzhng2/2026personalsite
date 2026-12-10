"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { PAINTINGS, ROOMS, type RoomId } from "@/data/family";
import { PaintingArt, type PaintingId } from "./art";

/**
 * A paper note pinned beside a point on screen. Sits to the right of it, or
 * to the left near the right edge, and never leaves the screen.
 */
export function Pop({ x, y, onClose, children }: { x: number; y: number; onClose: () => void; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const n = el.current;
    if (!n) return;
    const place = () => {
      const w = n.offsetWidth;
      const h = n.offsetHeight;
      const m = 12;
      const gap = 22;
      let left = x + gap;
      if (left + w > innerWidth - m) left = x - gap - w;
      if (left < m) left = Math.max(m, Math.min(innerWidth - w - m, x - w / 2));
      let top = y - h / 2;
      top = Math.max(m + 56, Math.min(innerHeight - h - m, top));
      n.style.left = `${left}px`;
      n.style.top = `${top}px`;
      n.dataset.shown = "";
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(n);
    return () => ro.disconnect();
  }, [x, y]);

  // Tap anywhere outside to put it away (but not on another dot or toy: they open their own).
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || el.current?.contains(t) || t.closest(".fm-spot, .fm-toy")) return;
      onClose();
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [onClose]);

  return (
    <div
      ref={el}
      className="fm-pop"
      role="dialog"
      aria-modal="false"
      style={{ left: -9999, top: 0 }}
    >
      <button type="button" className="fm-pop__close" aria-label="Close note" onClick={onClose}>
        ×
      </button>
      {children}
    </div>
  );
}

/** One of Mom's paintings, full screen. */
export function PaintingView({ id, onClose, onMove }: { id: PaintingId; onClose: () => void; onMove: (id: PaintingId) => void }) {
  const close = useRef<HTMLButtonElement>(null);
  const i = PAINTINGS.findIndex((p) => p.id === id);
  const p = PAINTINGS[i];
  const n = PAINTINGS.length;
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    return () => back?.focus?.();
  }, []);
  return (
    <div className="fm-viewer" role="dialog" aria-modal="true" aria-label={`Mom's painting: ${p.title}`} onClick={onClose}>
      <figure className="fm-viewer__frame" onClick={(e) => e.stopPropagation()}>
        {p.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.src} alt={p.title} />
        ) : (
          <svg viewBox="0 0 100 75" role="img" aria-label={p.title}>
            <PaintingArt id={p.id} />
          </svg>
        )}
        <figcaption>
          <span lang="zh-Hans">妈妈</span> · {p.title}
          {p.placeholder && process.env.NODE_ENV !== "production" && <em> (stand-in: add the photo in data/family.ts)</em>}
        </figcaption>
      </figure>
      <div className="fm-viewer__nav" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="fm-btn" aria-label="Previous painting" onClick={() => onMove(PAINTINGS[(i + n - 1) % n].id)}>
          ←
        </button>
        <button ref={close} type="button" className="fm-btn" onClick={onClose}>
          Close
        </button>
        <button type="button" className="fm-btn" aria-label="Next painting" onClick={() => onMove(PAINTINGS[(i + 1) % n].id)}>
          →
        </button>
      </div>
    </div>
  );
}

/** Nine seals, one per room: stamped red once you've been in. Each takes you there. */
export function Seals({
  visited,
  done,
  open,
  onGo,
  onReplay,
  onReset,
}: {
  visited: string[];
  done: boolean;
  open: RoomId | null;
  onGo: (id: RoomId) => void;
  onReplay: () => void;
  onReset: () => void;
}) {
  return (
    <nav className="fm-seals" aria-label="Rooms">
      <ol>
        {ROOMS.map((r) => {
          const seen = visited.includes(r.id);
          return (
            <li key={r.id}>
              <button
                type="button"
                className="fm-seal"
                data-seen={seen ? "" : undefined}
                aria-current={open === r.id ? "true" : undefined}
                aria-label={`${r.name}${seen ? " (visited)" : ""}`}
                title={r.name}
                onClick={() => onGo(r.id)}
              >
                <span lang="zh-Hans">{r.seal}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="fm-seals__count" aria-live="polite">
        {done ? (
          <>
            <button type="button" className="fm-link" onClick={onReplay}>
              Replay
            </button>
            <span aria-hidden>·</span>
            <button type="button" className="fm-link" onClick={onReset}>
              Start over
            </button>
          </>
        ) : (
          <>
            {visited.length} / {ROOMS.length} rooms
          </>
        )}
      </p>
    </nav>
  );
}
