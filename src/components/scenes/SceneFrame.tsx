"use client";

import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { PILLAR_BY_SLUG, pillarVars, type PillarSlug } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";

export interface SceneProps {
  /** True while the scene is on screen: runs its entrance and ambient motion. */
  active: boolean;
  /** Hide the "enter" link (used when the scene is already the page). */
  standalone?: boolean;
}

/** Shared shell for a pillar scene: full-viewport section, index mark and the way in. */
const SceneFrame = forwardRef<
  HTMLElement,
  { slug: PillarSlug; standalone?: boolean; children: ReactNode; className?: string }
>(function SceneFrame({ slug, standalone, children, className = "" }, ref) {
  const p = PILLAR_BY_SLUG[slug];
  return (
    <section ref={ref} className={`scene scene--${slug} ${className}`} style={pillarVars(p) as CSSProperties} aria-label={p.name}>
      {children}
      <div className="scene__index" aria-hidden>
        <span>{p.n}</span>
        <i />
        <span>07</span>
      </div>
      {!standalone && (
        <TransitionLink
          href={`/${slug}`}
          className="scene__cta"
          color={p.color}
          ink={p.ink}
          label={p.poster}
          font={p.font}
          data-cursor="Enter"
          data-cursor-color={p.color}
          data-cursor-ink={p.ink}
        >
          <span className="scene__cta-text">{p.cta}</span>
          <span className="scene__cta-arrow" aria-hidden>
            →
          </span>
        </TransitionLink>
      )}
    </section>
  );
});

export default SceneFrame;
