"use client";

import type { CSSProperties } from "react";
import { HOME, PILLAR_BY_SLUG, pillarVars, type PillarSlug } from "@/data/pillars";
import { SCENES } from "@/components/scenes";
import { TransitionLink } from "@/components/ui/Transition";
import PillarNeighbours from "@/components/ui/PillarNeighbours";

/**
 * Temporary pillar page: the pillar's scene as its opening, then a note that
 * the full page is next, with the neighbouring pillars to move on to.
 */
export default function PillarStub({ slug }: { slug: PillarSlug }) {
  const p = PILLAR_BY_SLUG[slug];
  const Scene = SCENES[slug];

  return (
    <main className="stub" style={pillarVars(p) as CSSProperties}>
      <div className="stub__scene">
        <Scene active standalone />
      </div>
      <section className="stub__next">
        <p className="stub__note" style={{ fontFamily: p.font }}>
          The full {p.name.toLowerCase()} page is being built next.
        </p>
        <PillarNeighbours slug={slug} />
        <TransitionLink href="/" className="stub__home" color={HOME.color} ink={HOME.ink} label="AZ">
          Back to all seven
        </TransitionLink>
      </section>
    </main>
  );
}
