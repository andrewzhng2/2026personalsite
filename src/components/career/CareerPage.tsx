"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { JOBS, LANE_NAMES, jobsIn, type Lane } from "@/data/career";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { typeInto } from "@/lib/type";
import JobCard from "./JobCard";

const HEAD = jobsIn("head")[0];
const LANES = (["left", "main", "right"] as const).map((lane) => ({ lane, jobs: jobsIn(lane) }));
const TABS: { lane: Exclude<Lane, "head">; label: string }[] = [
  { lane: "left", label: `◀ ${LANE_NAMES.left}` },
  { lane: "main", label: LANE_NAMES.main },
  { lane: "right", label: `${LANE_NAMES.right} ▶` },
];

const TERMINAL = [
  "~ $ git log --graph --all",
  "  * HEAD → solutions_architect",
  `  ● ${JOBS.length} commits · 3 branches`,
  "  ↓ scroll to walk the history",
];

/**
 * Career: a git graph. The current role is HEAD at the top, the technical
 * trunk runs straight down the middle, and two side branches fork off it.
 * Lines draw as you scroll; click any role to open it.
 */
export default function CareerPage() {
  const ref = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [show, setShow] = useState<Exclude<Lane, "head">>("main");

  const toggle = (id: string) => setOpenId((cur) => (cur === id ? null : id));

  // Opening a role or switching lanes moves everything below it: re-measure the triggers once it settles.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => clearTimeout(t);
  }, [openId, show]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const el = ref.current!;

      // Draw a card's outline, then fade its fill and contents in.
      const trace = (card: Element, delay = 0) => {
        const rect = card.querySelector<SVGRectElement>(".job__outline")!;
        const len = rect.getTotalLength();
        return gsap
          .timeline({ delay })
          .fromTo(
            rect,
            { strokeDasharray: len, strokeDashoffset: len },
            { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" },
          )
          .fromTo(card.querySelector(".job__fill"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.35)
          .fromTo(card.querySelector(".job__head"), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.5, clearProps: "transform" }, 0.4);
      };

      // Opening: title, terminal, HEAD, then the fork.
      const tl = gsap.timeline({ delay: 0.15 });
      tl.from(".career-top__title .ch-line", { yPercent: 105, duration: 1, ease: "expo.out" }, 0)
        .add(trace(el.querySelector(".job--head")!), 0.3)
        .fromTo(".tree__fork", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "power2.inOut" }, 1)
        .from(".lane__name", { opacity: 0, y: -6, duration: 0.5, stagger: 0.08, clearProps: "transform" }, 1.6);
      const restore = typeInto(tl, el, ".term__line", { cps: 42, gap: 0.18, at: 0.4 });

      // Lane cards trace in as they reach the lower part of the screen.
      gsap.utils.toArray<HTMLElement>(".lane .job", el).forEach((card) => {
        const anim = trace(card).pause();
        ScrollTrigger.create({ trigger: card, start: "top 88%", once: true, onEnter: () => anim.play() });
      });

      // Lines between cards draw downward with the scroll; once a trunk line is fully drawn, data starts flowing up it.
      gsap.utils.toArray<HTMLElement>(".lane__link", el).forEach((link) => {
        gsap.fromTo(
          link.querySelector(".lane__line"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: link, start: "top 85%", end: "bottom 70%", scrub: 0.4 } },
        );
        ScrollTrigger.create({ trigger: link, start: "bottom 70%", toggleClass: { targets: link, className: "is-live" } });
      });

      return restore;
    },
    { scope: ref },
  );

  return (
    <main ref={ref} className="career" style={pillarVars(PILLAR_BY_SLUG.career) as CSSProperties}>
      <div className="career__bg" aria-hidden />

      <header className="career-top">
        <h1 className="career-top__title">
          <span className="ch-mask">
            <span className="ch-line">
              career<span className="caret">_</span>
            </span>
          </span>
        </h1>
        <pre className="career-top__term" aria-label="Terminal">
          {TERMINAL.map((t, i) => (
            <span key={i} className="term__line" data-text={t}>
              {t}
            </span>
          ))}
        </pre>
      </header>

      <div className="tree" data-show={show}>
        <div className="tree__head">
          <JobCard job={HEAD} open={openId === HEAD.id} onToggle={() => toggle(HEAD.id)} />
        </div>

        <svg className="tree__fork" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden>
          <path className="fork fork--side" d="M300 0 C300 70, 100 50, 100 120" />
          <path className="fork fork--side" d="M300 0 C300 70, 500 50, 500 120" />
          <path className="fork fork--main" d="M300 0 V120" />
        </svg>

        <div className="tree__tabs" aria-label="Choose a branch">
          {TABS.map((t) => (
            <button
              key={t.lane}
              type="button"
              className="tree__tab"
              aria-pressed={show === t.lane}
              aria-controls={`lane-${t.lane}`}
              onClick={() => setShow(t.lane)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="tree__lanes">
          {LANES.map(({ lane, jobs }) => (
            <div key={lane} id={`lane-${lane}`} className={`lane lane--${lane}`}>
              <h2 className="lane__name">{LANE_NAMES[lane]}</h2>
              {jobs.map((job) => (
                <Fragment key={job.id}>
                  <div className="lane__link" aria-hidden>
                    <span className="lane__line" />
                    <i className="lane__pulse" />
                  </div>
                  <JobCard job={job} open={openId === job.id} onToggle={() => toggle(job.id)} />
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
