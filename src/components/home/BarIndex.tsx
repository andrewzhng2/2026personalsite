"use client";

import type { CSSProperties } from "react";
import { PILLARS, pillarVars } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";
import { Still } from "@/components/ui/Media";

/** The seven scenes, collapsed into a stack of horizontal bars. Each bar is a door. */
export default function BarIndex() {
  return (
    <nav className="bars" aria-label="All pillars">
      {PILLARS.map((p) => (
        <TransitionLink
          key={p.slug}
          href={`/${p.slug}`}
          className={`bar bar--${p.slug}`}
          style={pillarVars(p) as CSSProperties}
          color={p.color}
          ink={p.ink}
          label={p.poster}
          font={p.font}
          data-cursor="Enter"
          data-cursor-color={p.ink}
          data-cursor-ink={p.color}
        >
          <span className="bar__n">{p.n}</span>
          <span className="bar__name" style={{ fontFamily: p.font, ...p.posterStyle }}>
            {p.poster}
          </span>
          <span className="bar__kicker">{p.kicker}</span>
          <span className="bar__thumb">
            <Still slug={p.slug} file="poster.jpg" sizes="30vw" />
          </span>
          <span className="bar__arrow" aria-hidden>
            →
          </span>
        </TransitionLink>
      ))}
    </nav>
  );
}
