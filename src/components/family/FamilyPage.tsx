"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { FINALE, HOUSE_VIEW, ROOM_BY_ID, ROOMS, SKY_ANCHOR, type Rect, type RoomId } from "@/data/family";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCanHover, useNarrow, useReducedMotion } from "@/lib/hooks";
import type { PaintingId } from "./art";
import { fitRect, pad, panBy, panView, type Insets } from "./camera";
import { FamilyContext, type FamilyApi } from "./context";
import House from "./House";
import { PaintingView, Pop, Seals } from "./Overlays";
import Sky, { type SkyHandle } from "./Sky";
import { createVisits } from "./visits";

const SNOW = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 37.3) % 100,
  size: 2 + ((i * 7) % 4),
  delay: -((i * 1.7) % 12),
  dur: 9 + ((i * 3) % 7),
  drift: ((i % 5) - 2) * 14,
}));

/** Where the page's chrome sits, so the camera keeps rooms clear of it. */
const insets = (narrow: boolean, inRoom: boolean): Insets =>
  narrow
    ? { top: inRoom ? 128 : 150, right: inRoom ? 12 : 0, bottom: 112, left: inRoom ? 12 : 0 }
    : { top: inRoom ? 132 : 92, right: 48, bottom: inRoom ? 104 : 96, left: 48 };

/**
 * Family: home is where the heart is. The house in Markham, side on, with
 * its side wall lifted away. Nine rooms, each a part of us. Step into all
 * nine and the family gathers for the reunion dinner.
 */
export default function FamilyPage() {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const sky = useRef<SkyHandle>(null);
  const label = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();
  const canHover = useCanHover();
  const still = useReducedMotion();

  const [visits] = useState(() => createVisits(typeof window === "undefined" ? null : window.localStorage));
  const v = useSyncExternalStore(visits.subscribe, visits.get, visits.server);

  const [open, setOpen] = useState<RoomId | null>(null);
  const [hover, setHover] = useState<RoomId | null>(null);
  const [pop, setPop] = useState<{ key: string; x: number; y: number; node: ReactNode } | null>(null);
  const [painting, setPainting] = useState<PaintingId | null>(null);
  const [banner, setBanner] = useState(false);

  // ── Camera ──
  const cam = useRef<Rect>({ ...HOUSE_VIEW });
  const pan = useRef(0.5);
  const span = useRef({ span: 0, scale: 1 });
  const openRef = useRef<RoomId | null>(null);
  const timers = useRef<number[]>([]);

  const apply = useCallback(() => {
    const el = svg.current;
    if (!el) return;
    const c = cam.current;
    el.setAttribute("viewBox", `${c.x.toFixed(2)} ${c.y.toFixed(2)} ${c.w.toFixed(2)} ${c.h.toFixed(2)}`);
    root.current?.style.setProperty("--spot", (c.w / Math.max(1, el.clientWidth)).toFixed(4));
  }, []);

  /** The view for a room (or the whole house), on this screen. */
  const target = useCallback(
    (id: RoomId | null): Rect => {
      const el = svg.current;
      const vw = el?.clientWidth || window.innerWidth;
      const vh = el?.clientHeight || window.innerHeight;
      const ins = insets(narrow, id !== null);
      const r = id ? pad(ROOM_BY_ID[id].rect, 0.05) : HOUSE_VIEW;
      if (!narrow) {
        span.current = { span: 0, scale: 1 };
        return fitRect(r, vw, vh, ins);
      }
      const pv = panView(r, vw, vh, ins, id ? 250 : 0, pan.current);
      span.current = { span: pv.span, scale: pv.scale };
      return pv.view;
    },
    [narrow],
  );

  const moveTo = useCallback(
    (id: RoomId | null, instant = false) => {
      const t = target(id);
      if (instant || still) {
        gsap.killTweensOf(cam.current);
        Object.assign(cam.current, t);
        apply();
        return;
      }
      gsap.to(cam.current, { ...t, duration: 1.15, ease: "power3.inOut", overwrite: true, onUpdate: apply });
    },
    [target, apply, still],
  );

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Follow the open room; snap on resize.
  useEffect(() => {
    moveTo(open);
  }, [open, moveTo]);
  useEffect(() => {
    const resize = () => {
      setPop(null);
      moveTo(openRef.current, true);
    };
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [moveTo]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ── Rooms ──
  const go = useCallback(
    (id: RoomId) => {
      setPop(null);
      setBanner(false);
      setHover(null);
      pan.current = 0.5;
      setOpen(id);
      visits.visit(id);
    },
    [visits],
  );

  const runFinale = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPop(null);
    setOpen(null);
    setBanner(false);
    visits.finish();
    if (still) {
      setBanner(true);
      return;
    }
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const box = () => {
      const m = svg.current?.getScreenCTM();
      if (!m) return { left: innerWidth * 0.3, top: 80, width: innerWidth * 0.4, height: innerHeight * 0.25 };
      const a = new DOMPoint(SKY_ANCHOR.x, SKY_ANCHOR.y).matrixTransform(m);
      const b = new DOMPoint(SKY_ANCHOR.x + SKY_ANCHOR.w, SKY_ANCHOR.y + SKY_ANCHOR.h).matrixTransform(m);
      const width = Math.min(b.x - a.x, innerWidth * 0.8);
      const height = Math.min(b.y - a.y, innerHeight * 0.3);
      const left = Math.max(12, Math.min(innerWidth - width - 12, (a.x + b.x) / 2 - width / 2));
      const top = Math.max(70, a.y);
      return { left, top, width, height };
    };
    // Everyone comes to the table while the camera pulls back; then the sky lights up.
    [0, 380, 760, 1200].forEach((ms, i) =>
      later(1300 + ms, () => {
        const b = box();
        sky.current?.launch(b.left + b.width * [0.15, 0.85, 0.4, 0.65][i], b.top + b.height * [0.4, 0.3, 0.1, 0.5][i]);
      }),
    );
    later(3300, () => {
      sky.current?.horse(box());
      later(1300, () => setBanner(true));
    });
  }, [still, visits]);

  const close = useCallback(() => {
    setPop(null);
    setOpen(null);
    const all = ROOMS.every((r) => visits.get().rooms.includes(r.id));
    if (all && !visits.get().done) timers.current.push(window.setTimeout(runFinale, still ? 0 : 900));
  }, [runFinale, still, visits]);

  const step = useCallback(
    (d: 1 | -1) => {
      const i = ROOMS.findIndex((r) => r.id === openRef.current);
      if (i < 0) return;
      go(ROOMS[(i + d + ROOMS.length) % ROOMS.length].id);
    },
    [go],
  );

  // Keys: Escape steps back out; arrows walk through the rooms.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as Element | null)?.closest?.("input, textarea");
      if (e.key === "Escape") {
        if (painting) setPainting(null);
        else if (pop) setPop(null);
        else if (openRef.current) close();
        else setBanner(false);
        return;
      }
      if (typing || painting || !openRef.current) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [painting, pop, close, step]);

  // ── Popovers ──
  const api = useMemo<FamilyApi>(
    () => ({
      open,
      done: v.done,
      pop: (key, x, y, node) => {
        setPop((p) => {
          if (p?.key === key) return null;
          const m = svg.current?.getScreenCTM();
          const pt = m ? new DOMPoint(x, y).matrixTransform(m) : { x: innerWidth / 2, y: innerHeight / 2 };
          return { key, x: pt.x, y: pt.y, node };
        });
      },
      closePop: () => setPop(null),
      showPainting: (id) => {
        setPop(null);
        setPainting(id as PaintingId);
      },
    }),
    [open, v.done],
  );
  const closePop = useCallback(() => setPop(null), []);

  // ── Hover label (mouse only) ──
  const onHover = useCallback(
    (id: RoomId | null, e?: PointerEvent) => {
      if (!canHover) return;
      setHover(id);
      if (e && label.current) label.current.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 14}px)`;
    },
    [canHover],
  );

  // ── Panning (narrow screens): drag the house sideways ──
  const drag = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    dragged.current = false;
    if (!narrow || !e.isPrimary) return;
    drag.current = { x: e.clientX, id: e.pointerId, moved: false };
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || span.current.span === 0) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 8) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    d.x = e.clientX;
    pan.current = Math.min(1, Math.max(0, pan.current + panBy(span.current.span, span.current.scale, dx)));
    moveTo(openRef.current, true);
  };
  const onUp = () => {
    if (drag.current?.moved) dragged.current = true;
    drag.current = null;
  };

  // ── Intro: the wall comes off, the lights come on, top to bottom ──
  useGSAP(
    () => {
      moveTo(null, true);
      const ready = () => {
        if (root.current) root.current.dataset.ready = "";
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".fm-facade", { display: "none" });
        ready();
        return;
      }
      // Top floor first, then the ground floor, then the basement. (The yard is outdoors: never dimmed.)
      const shades = ["mine", "bro", "dad", "garage", "chess", "mom", "kitchen", "basement"].map((id) => `.fm-room[data-room="${id}"] .fm-room__shade`);
      gsap
        .timeline({ delay: 0.4, onComplete: ready })
        .set(shades, { opacity: 0.94 }, 0)
        .to(".fm-facade", { y: -24, duration: 0.5, ease: "power2.out" }, 0.3)
        .to(".fm-facade", { y: -1400, duration: 1.1, ease: "power3.in" })
        .set(".fm-facade", { display: "none" })
        .to(shades, { opacity: 0.2, duration: 0.24, stagger: 0.13, ease: "steps(3)", clearProps: "opacity" }, "-=0.25")
        .from(".fm-title > *", { opacity: 0, y: 14, duration: 0.8, stagger: 0.08, ease: "power3.out" }, "-=1")
        .from(".fm-seals", { opacity: 0, y: 16, duration: 0.8, ease: "power3.out" }, "<");
    },
    { scope: root },
  );

  const room = open ? ROOM_BY_ID[open] : null;
  const hovered = hover && !open ? ROOM_BY_ID[hover] : null;

  return (
    <FamilyContext.Provider value={api}>
      <main
        ref={root}
        className="fm"
        style={pillarVars(PILLAR_BY_SLUG.family) as CSSProperties}
        data-room={open ?? undefined}
        data-done={v.done ? "" : undefined}
        data-narrow={narrow ? "" : undefined}
      >
        <h1 className="sr-only">Family: home is where the heart is</h1>

        <svg
          ref={svg}
          className="fm-house"
          viewBox={`${HOUSE_VIEW.x} ${HOUSE_VIEW.y} ${HOUSE_VIEW.w} ${HOUSE_VIEW.h}`}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClickCapture={(e) => {
            if (!dragged.current) return;
            dragged.current = false;
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <House
            onOpen={(id) => (id === open ? undefined : go(id))}
            onHover={onHover}
            onSky={(x, y) => sky.current?.launch(x, y)}
          />
        </svg>

        <div className="fm-snow" aria-hidden>
          {SNOW.map((f, i) => (
            <span
              key={i}
              style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`, "--drift": `${f.drift}px` } as CSSProperties}
            />
          ))}
        </div>

        <Sky ref={sky} />

        {/* Overview: the title. In a room: its name and the way out. */}
        <header className="fm-title" aria-hidden={open ? true : undefined}>
          <p className="fm-eyebrow">
            02 · Family · <span lang="zh-Hans">家</span>
          </p>
          <p className="fm-headline">Home is where the heart is</p>
          <p className="fm-sub">
            <span lang="zh-Hans">马年</span>, the Year of the Horse
          </p>
          <p className="fm-hint">{narrow ? "Drag to look around. Tap a room to step in." : "Step into a room. Every dot tells a story."}</p>
        </header>

        {room && (
          <div className="fm-roomhead" key={room.id}>
            <button type="button" className="fm-btn fm-back" onClick={close}>
              ← Whole house
            </button>
            <h2>
              {room.name}
              <span lang="zh-Hans">{room.zh}</span>
            </h2>
            <p>{room.kicker}</p>
            <div className="fm-roomhead__nav">
              <button type="button" className="fm-btn" aria-label="Previous room" onClick={() => step(-1)}>
                ←
              </button>
              <button type="button" className="fm-btn" aria-label="Next room" onClick={() => step(1)}>
                →
              </button>
            </div>
          </div>
        )}

        <div ref={label} className="fm-label" data-shown={hovered ? "" : undefined} aria-hidden>
          {hovered && (
            <>
              <strong>
                {hovered.name} <span lang="zh-Hans">{hovered.zh}</span>
              </strong>
              <span>{hovered.kicker}</span>
            </>
          )}
        </div>

        <Seals visited={v.rooms} done={v.done} open={open} onGo={go} onReplay={runFinale} onReset={() => visits.reset()} />

        <div className="fm-banner" data-shown={banner ? "" : undefined} aria-live="polite" onClick={() => setBanner(false)}>
          {banner && (
            <>
              <p className="fm-banner__zh" lang="zh-Hans">
                {FINALE.zh}
              </p>
              <p className="fm-banner__gloss">{FINALE.gloss}</p>
              <p className="fm-banner__line">{FINALE.line}</p>
            </>
          )}
        </div>

        {pop && (
          <Pop key={pop.key} x={pop.x} y={pop.y} onClose={closePop}>
            {pop.node}
          </Pop>
        )}
        {painting && <PaintingView id={painting} onClose={() => setPainting(null)} onMove={setPainting} />}
      </main>
    </FamilyContext.Provider>
  );
}
