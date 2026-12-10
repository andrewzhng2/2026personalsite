"use client";

import { useRef, useSyncExternalStore } from "react";
import { BAR_TOTAL, LIFT, QUARTERS, SBD_TOTAL } from "@/data/athletics";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/hooks";
import { Still } from "@/components/ui/Media";
import QHead from "./QHead";
import Reel from "./Reel";

type Pt = [number, number];
type Joints = Record<"head" | "neck" | "sl" | "sr" | "hl" | "hr" | "kl" | "kr" | "fl" | "fr" | "al" | "ar", Pt>;

/** Front view of a deadlift: the set-up at the floor and the lockout. Hands = bar height. */
const SETUP: Joints = {
  head: [450, 300],
  neck: [450, 326],
  sl: [408, 342],
  sr: [492, 342],
  hl: [430, 400],
  hr: [470, 400],
  kl: [402, 452],
  kr: [498, 452],
  fl: [418, 520],
  fr: [482, 520],
  al: [378, 458],
  ar: [522, 458],
};
const LOCKOUT: Joints = {
  head: [450, 168],
  neck: [450, 194],
  sl: [404, 214],
  sr: [496, 214],
  hl: [430, 340],
  hr: [470, 340],
  kl: [426, 430],
  kr: [474, 430],
  fl: [420, 520],
  fr: [480, 520],
  al: [380, 334],
  ar: [520, 334],
};
const BAR_Y = SETUP.al[1];
const PLATE = { w: 20, h: 120 };
/** Left edge of each plate, inside out. Right side mirrors about x = 450. */
const PLATE_X = [210, 188, 166, 144];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const joints = (t: number) =>
  Object.fromEntries(
    (Object.keys(SETUP) as (keyof Joints)[]).map((k) => [k, [lerp(SETUP[k][0], LOCKOUT[k][0], t), lerp(SETUP[k][1], LOCKOUT[k][1], t)]]),
  ) as Joints;

const today = () => (new Date().getDay() + 6) % 7;
const subscribeNever = () => () => {};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Q3: a dark iron gym. Scroll loads 45s onto the bar until it reads 405,
 * then a lifter steps in and locks out the deadlift.
 */
export default function Gym() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const day = useSyncExternalStore(subscribeNever, today, () => -1);

  useGSAP(
    () => {
      const root = ref.current!;
      const pin = root.querySelector<HTMLElement>(".ax-gym__pin")!;
      const lifter = root.querySelector<SVGGElement>(".ax-lifter")!;
      const bar = root.querySelector<SVGGElement>(".ax-barbell")!;
      const plates = gsap.utils.toArray<SVGGElement>(".ax-plate", root);
      const weight = root.querySelector<HTMLElement>(".ax-gym__weight b")!;
      const q = (sel: string) => lifter.querySelector(sel)!;
      const parts = {
        head: q(".ax-lifter__head"),
        torso: q(".ax-lifter__torso"),
        arms: [q(".ax-lifter__arm-l"), q(".ax-lifter__arm-r")],
        legs: [q(".ax-lifter__leg-l"), q(".ax-lifter__leg-r")],
      };

      const pose = (t: number) => {
        const j = joints(t);
        const p = (pt: Pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
        parts.head.setAttribute("cx", j.head[0].toFixed(1));
        parts.head.setAttribute("cy", j.head[1].toFixed(1));
        parts.torso.setAttribute("points", [j.sl, j.sr, j.hr, j.hl].map(p).join(" "));
        parts.arms[0].setAttribute("points", [j.sl, j.al].map(p).join(" "));
        parts.arms[1].setAttribute("points", [j.sr, j.ar].map(p).join(" "));
        parts.legs[0].setAttribute("points", [j.hl, j.kl, j.fl].map(p).join(" "));
        parts.legs[1].setAttribute("points", [j.hr, j.kr, j.fr].map(p).join(" "));
        bar.setAttribute("transform", `translate(0 ${(j.al[1] - BAR_Y).toFixed(1)})`);
      };

      // Plates load inside-out, alternating sides: L1 R1 L2 R2 …
      const order = PLATE_X.flatMap((_, i) => [plates[i], plates[i + PLATE_X.length]]);
      const setWeight = (n: number) => {
        weight.textContent = String(LIFT.bar + n * (LIFT.plates[0] ?? 0));
      };

      if (reduced) {
        pose(1);
        setWeight(order.length);
        gsap.set([lifter, ".ax-gym__stamp"], { opacity: 1 });
        return;
      }

      const lift = { t: 0 };
      pose(0);
      setWeight(0);
      const slot = 0.075;
      const loadedAt = order.map((_, k) => 0.04 + (k + 1) * slot);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: pin, start: "top top", end: "+=200%", pin: true, scrub: 0.6, anticipatePin: 1 },
        onUpdate: () => setWeight(loadedAt.filter((at) => tl.time() >= at - 0.005).length),
      });
      order.forEach((plate, k) => {
        const left = k % 2 === 0;
        tl.fromTo(plate, { x: left ? -560 : 560 }, { x: 0, duration: slot, ease: "power3.in" }, 0.04 + k * slot);
      });
      const end = 0.04 + order.length * slot;
      tl.fromTo(lifter, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.07, ease: "power2.out" }, end + 0.02)
        .to(lift, { t: 1, duration: 0.2, ease: "power2.inOut", onUpdate: () => pose(lift.t) }, end + 0.1)
        .fromTo(".ax-gym__chalk circle", { scale: 0.2, opacity: 0, transformOrigin: "50% 50%" }, { scale: 0.6, opacity: 0.9, duration: 0.02 }, end + 0.08)
        .to(".ax-gym__chalk circle", { scale: 1.8, opacity: 0, duration: 0.07, stagger: 0.005 }, end + 0.1)
        .fromTo(".ax-gym__stamp", { scale: 2.2, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.06, ease: "back.out(2)" }, end + 0.3)
        .to({}, { duration: 0.06 });

      gsap.from(".ax-q3 .ax-qhead .ch", {
        yPercent: 110,
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.04,
        scrollTrigger: { trigger: pin, start: "top 70%", once: true },
      });
    },
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  );

  const total = BAR_TOTAL;

  return (
    <section ref={ref} id="q3" className="ax-q ax-q3" aria-labelledby="q3-title">
      <div className="ax-gym__pin">
        <QHead id="q3-title" n={3} title="Lifting" kicker={`${LIFT.years} years under the bar`} className="ax-qhead--light" />

        <svg className="ax-gym__svg" viewBox="0 0 900 560" preserveAspectRatio="xMidYMax meet" aria-hidden>
          <rect className="ax-platform__rubber" x={40} y={520} width={820} height={40} />
          <rect className="ax-platform__wood" x={300} y={520} width={300} height={40} />

          <g className="ax-lifter" opacity={0}>
            <polyline className="ax-lifter__leg-l" points="" />
            <polyline className="ax-lifter__leg-r" points="" />
            <polygon className="ax-lifter__torso" points="" />
            <circle className="ax-lifter__head" r={24} cx={450} cy={300} />
            <polyline className="ax-lifter__arm-l" points="" />
            <polyline className="ax-lifter__arm-r" points="" />
          </g>

          <g className="ax-barbell">
            <rect className="ax-barbell__shaft" x={232} y={BAR_Y - 4} width={436} height={8} rx={3} />
            <rect className="ax-barbell__sleeve" x={110} y={BAR_Y - 7} width={122} height={14} rx={3} />
            <rect className="ax-barbell__sleeve" x={668} y={BAR_Y - 7} width={122} height={14} rx={3} />
            <rect className="ax-barbell__collar" x={230} y={BAR_Y - 14} width={8} height={28} rx={2} />
            <rect className="ax-barbell__collar" x={662} y={BAR_Y - 14} width={8} height={28} rx={2} />
            {[...PLATE_X, ...PLATE_X.map((x) => 900 - x - PLATE.w)].map((x, i) => (
              <g key={i} className="ax-plate">
                <rect x={x} y={BAR_Y - PLATE.h / 2} width={PLATE.w} height={PLATE.h} rx={5} />
                <rect className="ax-plate__rim" x={x + 3} y={BAR_Y - PLATE.h / 2 + 6} width={PLATE.w - 6} height={PLATE.h - 12} rx={3} />
              </g>
            ))}
          </g>

          <g className="ax-gym__chalk">
            {[
              [380, 330],
              [520, 330],
              [450, 520],
              [400, 515],
              [500, 515],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={18} opacity={0} />
            ))}
          </g>
        </svg>

        <p className="ax-gym__weight" aria-label={`${total} pounds on the bar`}>
          <b>{reduced ? total : LIFT.bar}</b>
          <span>lb</span>
        </p>
        <p className="ax-gym__stamp" aria-hidden>
          Lockout ✓ <span>{total} deadlift</span>
        </p>
        <p className="ax-gym__hint" aria-hidden>
          Scroll to load the bar
        </p>
      </div>

      <div className="ax-gym__more">
        <div className="ax-gym__cards">
          <article className="ax-card ax-card--dark ax-board">
            <p className="ax-card__kicker">PR board</p>
            <ul className="ax-board__rows">
              {LIFT.prs.map((p) => (
                <li key={p.lift} className="ax-board__row">
                  <span>{p.lift}</span>
                  <b>
                    {p.lb}
                    <small> lb</small>
                  </b>
                </li>
              ))}
            </ul>
            <p className="ax-board__total">
              <span>SBD total</span>
              <b>
                {SBD_TOTAL}
                <small> lb</small>
              </b>
            </p>
          </article>

          <article className="ax-card ax-card--dark">
            <p className="ax-card__kicker">Favourite Training Split (FST-7)</p>
            <ol className="ax-split">
              {LIFT.split.map((focus, i) => (
                <li key={i} className="ax-split__day" data-today={i === day ? "" : undefined} data-rest={focus === "Rest" ? "" : undefined}>
                  <span>{DAYS[i]}</span>
                  <b>{focus}</b>
                  {i === day && <i>Today</i>}
                </li>
              ))}
            </ol>
            <p className="ax-card__note">{LIFT.splitNote}</p>
          </article>

          <article className="ax-card ax-card--dark ax-inspo">
            <span className="ax-inspo__photo">
              <Still slug="athletics" file={LIFT.inspiration.image} alt={LIFT.inspiration.name} sizes="(max-width: 760px) 90vw, 30vw" />
            </span>
            <p className="ax-card__kicker">Inspiration</p>
            <h4 className="ax-card__title">{LIFT.inspiration.name}</h4>
            <p className="ax-card__note">{LIFT.inspiration.why}</p>
          </article>
        </div>

        <Reel quarter={QUARTERS[2]} n={3} />
      </div>
    </section>
  );
}
