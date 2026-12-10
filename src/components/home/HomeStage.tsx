"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, Observer, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useCanHover, useReducedMotion } from "@/lib/hooks";
import { PILLARS, pillarVars } from "@/data/pillars";
import { SCENES } from "@/components/scenes";
import { getLenis, setScrollGate } from "@/components/ui/SmoothScroll";
import Hero from "./Hero";
import BarIndex from "./BarIndex";

/*
 * Timeline, in units. The page moves between fixed stops, one per flick:
 *   0 hero · 1…7 each scene fully open · 8 bar index · then the footer.
 * Scene i opens over [i, i+1]; the scenes fold into bars over [7, 8].
 */
const SCENE_COUNT = PILLARS.length;
const BARS_AT = SCENE_COUNT + 1;
const TOTAL = BARS_AT;
/** Scroll distance per unit, in viewport heights (keeps the scrollbar honest). */
const UNIT = 1;
/** Seconds each step takes. */
const STEP_TIME = 1.2;
const FOLD_TIME = 1.5;
const FOOT_TIME = 1.1;
/** Trackpad momentum keeps sending wheel events after a flick; ignore them until they pause this long (ms). */
const QUIET = 180;

/**
 * The pinned homepage stage.
 *   hero → seven full-screen scene takeovers → bar index → footer
 * One flick (wheel, swipe or key) = one step, always landing on a whole
 * scene; the progress rail is part of the same timeline. Each scene opens out of its own pillar's slot as a slab of that pillar's
 * colour, which then dissolves into the scene. At the end every scene folds
 * into a horizontal band; the bands become the bar index.
 */
export default function HomeStage() {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const canHover = useCanHover();

  const [hover, setHover] = useState<number | null>(null);
  const [scene, setScene] = useState(-1); // -1 hero, 0–6 scenes, 7 bar index
  const touched = useRef(false);
  const sceneRef = useRef(-1);
  const jumpRef = useRef<((i: number) => void) | null>(null);

  // First visit per session: let the CSS intro finish, then remember it.
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.intro !== "play") return;
    const t = window.setTimeout(() => {
      d.dataset.intro = "done";
      try {
        sessionStorage.setItem("az-intro", "1");
      } catch {}
    }, 1700);
    return () => window.clearTimeout(t);
  }, []);

  // Touch devices: with no hover, the poster cycles through the pillars by
  // itself until the visitor taps one.
  useEffect(() => {
    if (canHover || reduced) return;
    let i = -1;
    const id = window.setInterval(() => {
      if (touched.current || sceneRef.current >= 0) return;
      i = (i + 1) % PILLARS.length;
      setHover(i);
    }, 2400);
    return () => window.clearInterval(id);
  }, [canHover, reduced]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const vp = viewport.current!;
        const layers = gsap.utils.toArray<HTMLElement>(".layer", vp);
        const ghosts = gsap.utils.toArray<HTMLElement>("[data-ghost]", vp);
        const bars = vp.querySelector<HTMLElement>(".stage__bars")!;
        const rail = vp.querySelector<HTMLElement>(".rail")!;
        const ticks = gsap.utils.toArray<HTMLElement>(".rail li", vp);
        const labels = gsap.utils.toArray<HTMLElement>(".rail li span", vp);

        const slot = (i: number) => {
          const r = ghosts[i].getBoundingClientRect();
          const v = vp.getBoundingClientRect();
          return `inset(${r.top - v.top}px ${v.right - r.right}px ${v.bottom - r.bottom}px ${r.left - v.left}px)`;
        };
        const band = (i: number) => {
          const h = vp.clientHeight / SCENE_COUNT;
          return `inset(${i * h}px 0px ${(SCENE_COUNT - 1 - i) * h}px 0px)`;
        };
        const FULL = "inset(0px 0px 0px 0px)";

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${TOTAL * UNIT * window.innerHeight}`,
            pin: vp,
            scrub: true, // the step tween already eases; no extra lag
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const t = self.progress * TOTAL;
              // Scene i is "on" for t in (i, i+1]; a hair of tolerance at each stop.
              const next = t < 0.01 ? -1 : t > SCENE_COUNT + 0.85 ? SCENE_COUNT : Math.min(Math.ceil(t - 0.01) - 1, SCENE_COUNT - 1);
              if (next !== sceneRef.current) {
                sceneRef.current = next;
                setScene(next);
                if (next >= 0) setHover(null);
              }
            },
          },
        });

        // Seven openings, with the rail filling in step.
        tl.fromTo(rail, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0);
        layers.forEach((layer, i) => {
          const skin = layer.querySelector(".layer__skin");
          const inner = layer.querySelector(".layer__inner");
          // Just after i, not at it: a set at a stop would flash the next slot.
          tl.set(layer, { visibility: "visible", immediateRender: false }, i + 0.02);
          tl.fromTo(layer, { clipPath: () => slot(i) }, { clipPath: FULL, duration: 1 }, i);
          tl.fromTo(inner, { scale: 1.18 }, { scale: 1, duration: 1, ease: "power2.out" }, i);
          tl.fromTo(skin, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.in" }, i + 0.45);

          tl.to(ticks[i], { height: 46, opacity: 1, duration: 1 }, i);
          tl.fromTo(labels[i], { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.5 }, i + 0.5);
          if (i > 0) {
            const below = layers[i - 1];
            tl.to(below.querySelector(".layer__shade"), { opacity: 0.65, duration: 1, ease: "power2.in" }, i);
            tl.to(below.querySelector(".layer__inner"), { scale: 0.94, duration: 1, ease: "power2.in" }, i);
            tl.to(ticks[i - 1], { height: 22, opacity: 0.6, duration: 1 }, i);
            tl.to(labels[i - 1], { autoAlpha: 0, duration: 0.4 }, i);
          }
        });

        // Fold every scene into its band; the colour comes back as it folds.
        const F = SCENE_COUNT;
        layers.forEach((layer, i) => {
          tl.to(layer, { clipPath: () => band(i), duration: 1, ease: "power1.inOut" }, F);
          tl.to(layer.querySelector(".layer__skin"), { opacity: 1, duration: 0.6, ease: "power1.out" }, F + 0.25);
          tl.to(layer.querySelector(".layer__shade"), { opacity: 0, duration: 0.5 }, F);
          tl.to(layer.querySelector(".layer__inner"), { scale: 1, duration: 0.5 }, F);
        });
        tl.to(rail, { autoAlpha: 0, duration: 0.4 }, F);
        tl.fromTo(bars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, F + 0.75);
        tl.set(layers, { visibility: "hidden" }, BARS_AT - 0.001);

        /* ───── Stepping: one flick, one stop ───── */
        const st = tl.scrollTrigger!;
        const stops = () => {
          const per = (st.end - st.start) / TOTAL;
          const list = Array.from({ length: TOTAL + 1 }, (_, k) => Math.round(st.start + k * per));
          list.push(Math.round(ScrollTrigger.maxScroll(window)));
          return list;
        };
        const nearest = (list: number[], y: number) =>
          list.reduce((best, v, k) => (Math.abs(v - y) < Math.abs(list[best] - y) ? k : best), 0);
        const setY = (y: number) => {
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
          else window.scrollTo(0, y);
        };

        let moving: gsap.core.Tween | null = null;
        let quietUntil = 0;
        const goTo = (k: number, from: number) => {
          const list = stops();
          const target = gsap.utils.clamp(0, list.length - 1, k);
          if (target === from) return;
          const lastLeg = Math.max(target, from) === list.length - 1;
          const foldLeg = Math.max(target, from) === BARS_AT && !lastLeg;
          const proxy = { y: window.scrollY };
          moving = gsap.to(proxy, {
            y: list[target],
            duration: lastLeg
              ? FOOT_TIME
              : foldLeg
                ? FOLD_TIME
                : STEP_TIME + Math.min(Math.abs(target - from) - 1, 4) * 0.2,
            ease: "power3.inOut",
            onUpdate: () => setY(proxy.y),
            onComplete: () => {
              moving = null;
              quietUntil = performance.now() + QUIET;
            },
          });
        };
        const step = (dir: 1 | -1) => {
          const now = performance.now();
          if (moving || now < quietUntil) {
            // Still the same gesture (momentum): keep ignoring until it pauses.
            if (!moving) quietUntil = now + QUIET;
            return;
          }
          const list = stops();
          goTo(nearest(list, window.scrollY) + dir, nearest(list, window.scrollY));
        };

        // Rail ticks: click one to go straight to that scene.
        jumpRef.current = (i) => {
          if (moving) return;
          const list = stops();
          goTo(i + 1, nearest(list, window.scrollY));
        };

        setScrollGate(true);
        const observer = Observer.create({
          target: window,
          type: "wheel,touch",
          wheelSpeed: -1,
          tolerance: 10,
          preventDefault: true,
          onUp: () => step(1),
          onDown: () => step(-1),
        });

        const onKey = (e: KeyboardEvent) => {
          const el = e.target as HTMLElement | null;
          if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
          const next = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
          const prev = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
          if (next || prev) {
            e.preventDefault();
            step(next ? 1 : -1);
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            if (moving) return;
            const list = stops();
            goTo(e.key === "Home" ? 0 : list.length - 1, nearest(list, window.scrollY));
          }
        };
        window.addEventListener("keydown", onKey);

        // Anything else that leaves us between stops (scrollbar drag, resize,
        // restored scroll position) settles onto the nearest whole scene.
        const settle = () => {
          if (moving) return;
          const list = stops();
          const k = nearest(list, window.scrollY);
          if (Math.abs(list[k] - window.scrollY) > 2) goTo(k, -1);
        };
        ScrollTrigger.addEventListener("scrollEnd", settle);
        const onRefresh = () => {
          if (moving) return;
          const list = stops();
          setY(list[nearest(list, window.scrollY)]);
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);

        // Fonts and media change heights; re-measure once they settle.
        document.fonts.ready.then(() => ScrollTrigger.refresh());

        return () => {
          setScrollGate(false);
          jumpRef.current = null;
          observer.kill();
          moving?.kill();
          window.removeEventListener("keydown", onKey);
          ScrollTrigger.removeEventListener("scrollEnd", settle);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const sceneActive = (i: number) => reduced || scene === i;

  return (
    <section ref={root} className="stage" data-scene={scene}>
      <div ref={viewport} className="stage__viewport">
        <Hero
          active={scene < 0 ? hover : null}
          canHover={canHover}
          onActivate={setHover}
          onTouchPick={() => (touched.current = true)}
        />

        {PILLARS.map((p, i) => {
          const Scene = SCENES[p.slug];
          return (
            <div key={p.slug} className="layer" style={pillarVars(p) as CSSProperties} data-pillar={p.slug}>
              <div className="layer__inner">
                <Scene active={sceneActive(i)} />
              </div>
              <div className="layer__skin" aria-hidden />
              <div className="layer__shade" aria-hidden />
            </div>
          );
        })}

        <div className="stage__bars">
          <BarIndex />
        </div>

        <ol className="rail" aria-label="Jump to a pillar">
          {PILLARS.map((p, i) => (
            <li key={p.slug} style={{ "--c": p.color } as CSSProperties}>
              <button
                type="button"
                className="rail__hit"
                aria-label={`Go to ${p.name}`}
                aria-current={scene === i ? "true" : undefined}
                onClick={() => jumpRef.current?.(i)}
              />
              <span>{p.name}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
