"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import {
  CITIES,
  CITY_BY_ID,
  COUNTRY_COUNT,
  MAP,
  PIN_RADIUS,
  fmtLoc,
  haversineKm,
  nearestCity,
  unproject,
  type City,
} from "@/data/exploration";
import { gsap, Draggable, useGSAP } from "@/lib/gsap";
import { useNarrow } from "@/lib/hooks";
import WorldMap from "./WorldMap";
import PolaroidCard from "./PolaroidCard";
import CityModal from "./CityModal";
import TravelLayer from "./TravelLayer";

const P = PILLAR_BY_SLUG.exploration;
const ALL = new Set(CITIES.map((c) => c.id));
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Spots on the table, as fractions of the free space, plus a tilt. A loose 3 × 3 heap. */
const SLOTS: [number, number, number][] = [
  [0.04, 0.02, -7], [0.5, 0.07, 4], [0.96, 0, -3],
  [0.12, 0.5, 5], [0.55, 0.45, -6], [0.9, 0.53, 8],
  [0, 0.97, -4], [0.45, 0.93, 6], [0.88, 1, -8],
];
/** First deal: a fixed shuffle (random on every replay). */
const FIRST_DEAL = ["paris", "quito", "tokyo", "nanaimo", "chandigarh", "nyc", "edinburgh", "dubai", "chongqing"];

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

const fmtKm = (km: number) =>
  km < 1000 ? `~${Math.max(10, Math.round(km / 10) * 10)} km` : `~${(Math.round(km / 100) * 100).toLocaleString("en-US")} km`;

/**
 * Exploration: a pin-the-photo game. A flat world map on the left, a heap of
 * instax prints on the right. Drag a print to where it was taken; a right
 * drop pins it and the ASCII turns into the photo, a wrong one says how far
 * off it was and sends it back. Phones skip the game and see every pin.
 */
export default function ExplorationPage() {
  const narrow = useNarrow();
  const ref = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const aimRef = useRef<HTMLDivElement>(null);

  const [pinned, setPinned] = useState<Set<string>>(() => new Set());
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [order, setOrder] = useState(FIRST_DEAL);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<{ city: City; from: HTMLElement | null } | null>(null);
  const [celebrate, setCelebrate] = useState(0);

  const done = pinned.size === CITIES.length;

  // ── Opening ──
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.1 })
        .from(".xp-top__title .ch", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.03 }, 0)
        .from(".xp-top__side > *", { opacity: 0, y: 12, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 0.3)
        .from(".wm", { opacity: 0, scale: 0.97, duration: 1.2, ease: "expo.out" }, 0.35)
        .from(".wm__land", { opacity: 0, duration: 1.4 }, 0.5)
        .from(".xp-progress > *", { opacity: 0, y: 8, duration: 0.5, stagger: 0.05 }, 0.9);
    },
    { scope: ref, dependencies: [narrow], revertOnUpdate: true },
  );

  // ── Deal the prints, then make them draggable (again on each replay) ──
  useGSAP(
    () => {
      if (narrow) return;
      const el = ref.current!;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const D = still ? 0 : 1;
      const cards = gsap.utils.toArray<HTMLElement>(".xp-card", el);

      if (!still) {
        gsap.from(cards, {
          y: -80,
          x: 40,
          opacity: 0,
          rotation: () => gsap.utils.random(-25, 25),
          duration: 0.8,
          ease: "back.out(1.4)",
          stagger: 0.07,
          delay: round ? 0.1 : 0.9,
          clearProps: "opacity,rotation",
        });
      }

      const aim = aimRef.current!;
      const toMap = (clientX: number, clientY: number) => {
        const r = svgRef.current!.getBoundingClientRect();
        const x = ((clientX - r.left) / r.width) * MAP.width;
        const y = ((clientY - r.top) / r.height) * MAP.height;
        const inside = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
        return { x, y, inside };
      };

      const stamp = (card: HTMLElement, text: string, kind: "good" | "bad") => {
        const s = card.querySelector<HTMLElement>(".xp-card__stamp")!;
        s.textContent = text;
        s.dataset.kind = kind;
        gsap.killTweensOf(s);
        gsap
          .timeline()
          .fromTo(s, { opacity: 0, scale: 1.6, rotation: -14 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.25 * D, ease: "back.out(2)" })
          .to(s, { opacity: 0, duration: 0.4 * D, delay: kind === "bad" ? 1.6 : 0.9 });
      };

      const home = (card: HTMLElement, drag: Draggable) =>
        gsap.to(card, { x: 0, y: 0, duration: 0.7 * D, ease: "back.out(1.2)", onComplete: () => drag.enable() });

      const pin = (card: HTMLElement, drag: Draggable | undefined) => {
        const id = card.dataset.id!;
        drag?.disable();
        card.classList.remove("is-held");
        card.classList.add("is-flying");
        const mini = el.querySelector<HTMLElement>(`.wm__pin[data-city="${id}"] .wm__mini`)!;
        const a = card.getBoundingClientRect();
        const b = mini.getBoundingClientRect();
        const x = Number(gsap.getProperty(card, "x")) + (b.left + b.width / 2) - (a.left + a.width / 2);
        const y = Number(gsap.getProperty(card, "y")) + (b.top + b.height / 2) - (a.top + a.height / 2);
        gsap
          .timeline()
          .to(card, { x, y, duration: 0.6 * D, ease: "power3.inOut" })
          .add(() => setRevealed((s) => new Set(s).add(id)))
          .to(card, { scale: b.width / a.width, duration: 0.5 * D, ease: "power2.in" }, `+=${1.25 * D}`)
          .add(() => setPinned((s) => new Set(s).add(id)));
      };

      const drags = cards.map((card) =>
        Draggable.create(card, {
          type: "x,y",
          zIndexBoost: true,
          dragClickables: false,
          onPress() {
            card.classList.add("is-held");
          },
          onRelease() {
            if (!this.isDragging) card.classList.remove("is-held");
          },
          onDragStart() {
            document.documentElement.classList.add("is-dragging");
          },
          onDrag() {
            const cx = this.pointerX - window.scrollX;
            const cy = this.pointerY - window.scrollY;
            const m = toMap(cx, cy);
            // Over the map the print goes see-through, and a crosshair marks the drop point.
            card.classList.toggle("is-over", m.inside);
            aim.dataset.on = String(m.inside);
            if (!m.inside) return;
            aim.style.transform = `translate(${cx}px, ${cy}px)`;
            aim.querySelector("span")!.textContent = fmtLoc(unproject(m.x, m.y));
          },
          onDragEnd() {
            aim.dataset.on = "false";
            document.documentElement.classList.remove("is-dragging");
            card.classList.remove("is-over");
            const drag = this as Draggable;
            const m = toMap(this.pointerX - window.scrollX, this.pointerY - window.scrollY);
            const city = CITY_BY_ID[card.dataset.id!];
            if (!m.inside) {
              card.classList.remove("is-held");
              home(card, drag);
              return;
            }
            const near = nearestCity(m.x, m.y);
            if (near.city.id === city.id && near.dist <= PIN_RADIUS) {
              stamp(card, "Pinned ✓", "good");
              pin(card, drag);
              return;
            }
            drag.disable();
            card.classList.remove("is-held");
            stamp(card, `Not quite · ${fmtKm(haversineKm(unproject(m.x, m.y), city.loc))} off`, "bad");
            gsap
              .timeline()
              .to(card, { keyframes: { x: ["+=10", "-=20", "+=16", "-=12", "+=6"] }, duration: 0.4 * D, ease: "none" })
              .add(() => void home(card, drag));
          },
        })[0],
      );

      // "Show me": flies the print to its city.
      const onShow = (e: Event) => {
        const btn = (e.target as Element).closest<HTMLElement>(".xp-card__show");
        if (!btn) return;
        const card = btn.closest<HTMLElement>(".xp-card")!;
        if (card.classList.contains("is-flying")) return;
        pin(card, drags[cards.indexOf(card)]);
      };
      el.addEventListener("click", onShow);
      return () => {
        el.removeEventListener("click", onShow);
        document.documentElement.classList.remove("is-dragging");
      };
    },
    { scope: ref, dependencies: [round, narrow], revertOnUpdate: true },
  );

  // All nine pinned: planes down every route, and a burst overhead.
  useEffect(() => {
    if (!done || narrow) return;
    const t = setTimeout(() => setCelebrate((c) => c + 1), 300);
    return () => clearTimeout(t);
  }, [done, narrow]);

  const replay = () => {
    setPinned(new Set());
    setRevealed(new Set());
    setOrder(shuffle(CITIES.map((c) => c.id)));
    setRound((r) => r + 1);
  };

  const openCity = (city: City, from: HTMLElement | null) => setOpen({ city, from });

  return (
    <main ref={ref} className={`xp ${narrow ? "is-narrow" : ""}`} style={pillarVars(P) as CSSProperties}>
      <div className="xp__bg" aria-hidden />
      <TravelLayer burst={celebrate} />

      <header className="xp-top">
        <h1 className="xp-top__title" aria-label="Exploration">
          {Array.from("EXPLORATION").map((c, i) => (
            <span key={i} className="ch-mask">
              <span className="ch" aria-hidden>
                {c}
              </span>
            </span>
          ))}
        </h1>
        <div className="xp-top__side">
          <p className="xp-top__kicker">{P.kicker}</p>
          <p className="xp-top__how">
            {narrow
              ? "Every place I've been, pinned. Tap a photo for the story."
              : "Drag each photo to where it was taken. Pin it right and the picture develops."}
          </p>
        </div>
      </header>

      {narrow ? (
        <section className="xp-game xp-game--narrow">
          <WorldMap pinned={ALL} minis={false} onOpen={openCity} svgRef={svgRef} />
          <ul className="xp-prints">
            {CITIES.map((c) => (
              <li key={c.id}>
                <button type="button" className="xp-print" onClick={(e) => openCity(c, e.currentTarget.querySelector(".pc"))}>
                  <PolaroidCard city={c} revealed sizes="45vw" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="xp-game">
          <div className="xp-game__map">
            <WorldMap pinned={pinned} onOpen={openCity} celebrate={celebrate} svgRef={svgRef} />
            <div className="xp-progress" aria-live="polite">
              <span className="xp-progress__count">
                <b>{pinned.size}</b> / {CITIES.length} pinned
              </span>
              <span className="xp-progress__dots" aria-hidden>
                {CITIES.map((c, i) => (
                  <i key={c.id} className={i < pinned.size ? "is-on" : ""} />
                ))}
              </span>
              <span className="xp-progress__hint">{done ? "Click any photo for the story" : "Pinned photos open up"}</span>
            </div>
          </div>

          <div className="xp-table" aria-label="Photos to pin">
            {order.map((id, i) => {
              const c = CITY_BY_ID[id];
              const [l, t, r] = SLOTS[i];
              return (
                <div
                  key={`${round}-${id}`}
                  className={`xp-card ${pinned.has(id) ? "is-gone" : ""}`}
                  data-id={id}
                  data-cursor="Drag"
                  aria-label={`Photo: ${c.city}, ${c.country}`}
                  style={{ "--l": l, "--t": t, "--r": `${r}deg`, zIndex: i + 1 } as CSSProperties}
                >
                  <PolaroidCard city={c} revealed={revealed.has(id)} sizes="160px">
                    <span className="xp-card__stamp" aria-live="polite" />
                  </PolaroidCard>
                  <button type="button" className="xp-card__show" aria-label={`Show me where ${c.city} is`}>
                    show me
                  </button>
                </div>
              );
            })}

            {done && (
              <div className="xp-done">
                <p className="xp-done__line">
                  <span>
                    <b>{pad2(CITIES.length)}</b> cities
                  </span>
                  <span>
                    <b>{pad2(COUNTRY_COUNT)}</b> countries
                  </span>
                  <span>
                    <b>∞</b> to go
                  </span>
                </p>
                <button type="button" className="xp-done__again" onClick={replay} data-cursor="Again">
                  Play again ↺
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <div ref={aimRef} className="xp-aim" aria-hidden>
        <i />
        <span />
      </div>

      {open && <CityModal city={open.city} from={open.from} onClose={() => setOpen(null)} />}
    </main>
  );
}
