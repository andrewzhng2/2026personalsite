"use client";

import type { CSSProperties } from "react";
import { PILLARS, PILLAR_BY_SLUG, pillarVars, type PillarSlug } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";

/** Links to the pillars either side of this one. */
export default function PillarNeighbours({ slug }: { slug: PillarSlug }) {
  const p = PILLAR_BY_SLUG[slug];
  const i = PILLARS.indexOf(p);
  const prev = PILLARS[(i + PILLARS.length - 1) % PILLARS.length];
  const next = PILLARS[(i + 1) % PILLARS.length];

  return (
    <div className="stub__nav">
      {[prev, next].map((q, k) => (
        <TransitionLink
          key={q.slug}
          href={`/${q.slug}`}
          className="stub__link"
          style={pillarVars(q) as CSSProperties}
          color={q.color}
          ink={q.ink}
          label={q.poster}
          font={q.font}
          data-cursor="Enter"
          data-cursor-color={q.color}
          data-cursor-ink={q.ink}
        >
          <span className="stub__dir">{k === 0 ? "← Previous" : "Next →"}</span>
          <span className="stub__name" style={{ fontFamily: q.font, ...q.posterStyle }}>
            {q.poster}
          </span>
        </TransitionLink>
      ))}
    </div>
  );
}
