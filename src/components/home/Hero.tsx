"use client";

import type { CSSProperties, MouseEvent } from "react";
import { PILLARS, pillarVars } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";
import { Loop } from "@/components/ui/Media";
import PosterType from "./PosterType";

interface Props {
  active: number | null;
  canHover: boolean;
  onActivate: (i: number | null) => void;
  onTouchPick: () => void;
}

/** The first screen: seven pillars standing in front of giant type. */
export default function Hero({ active, canHover, onActivate, onTouchPick }: Props) {
  const handleClick = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Touch: first tap previews, second tap enters.
    if (!canHover && active !== i) {
      e.preventDefault();
      onTouchPick();
      onActivate(i);
    }
  };

  return (
    <div className="hero">
      <PosterType active={active} />

      {/* Invisible copy of the resting row: the scroll stage measures it so
          each scene opens out of its pillar's exact slot. */}
      <div className="hero__row hero__row--ghost" aria-hidden>
        {PILLARS.map((p) => (
          <span key={p.slug} className="pillar" data-ghost={p.slug} />
        ))}
      </div>

      <nav
        className={`hero__row ${active !== null ? "has-active" : ""}`}
        aria-label="Seven pillars"
        onPointerLeave={(e) => canHover && e.pointerType === "mouse" && onActivate(null)}
      >
        {PILLARS.map((p, i) => (
          <TransitionLink
            key={p.slug}
            href={`/${p.slug}`}
            className={`pillar ${active === i ? "is-active" : ""}`}
            style={pillarVars(p, { "--i": i, "--d": Math.abs(3 - i) }) as CSSProperties}
            color={p.color}
            ink={p.ink}
            label={p.poster}
            font={p.font}
            aria-label={p.name}
            data-cursor="Enter"
            data-cursor-color={p.color}
            data-cursor-ink={p.ink}
            onPointerEnter={(e) => e.pointerType === "mouse" && onActivate(i)}
            onFocus={() => onActivate(i)}
            onBlur={() => onActivate(null)}
            onClick={handleClick(i)}
          >
            <span className="pillar__fill">
              <span className="pillar__media">
                <Loop slug={p.slug} play={active === i} />
              </span>
              <span className="pillar__num">{p.n}</span>
            </span>
          </TransitionLink>
        ))}
      </nav>

      <div className="hero__foot">
        <span className="hero__count">
          <b>07</b> pillars
        </span>
        <span className="hero__scroll">
          Scroll <i aria-hidden />
        </span>
      </div>
    </div>
  );
}
