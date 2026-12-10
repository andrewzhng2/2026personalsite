"use client";

import { PRACTICE_BY_ID, TEMPLE, type PracticeId } from "@/data/health";

/** The box runs clockwise from bottom-left: up (in), across (hold), down (out), back (hold). */
export const BOX = "M0 100 V0 H100 V100 Z";

/** Tail segments behind the dot, as % of the box: longest and faintest first. */
export const TAIL = [
  { len: 12, opacity: 0.1 },
  { len: 8, opacity: 0.18 },
  { len: 5, opacity: 0.3 },
  { len: 3, opacity: 0.5 },
  { len: 1.5, opacity: 0.9 },
];

/** Half the wood's thickness, in box units. */
const W = 1.6;

/**
 * The temple in its wooden window: the breath glow, six glass bricks stacked
 * 3-2-1, and the frame the breath dot travels round. Rendered twice: live,
 * where the bricks are buttons, and as the pool's reflection, where nothing
 * is interactive and there is no dot.
 */
export default function Temple({
  mode,
  onOpen,
}: {
  mode: "live" | "reflection";
  onOpen?: (id: PracticeId, el: HTMLElement) => void;
}) {
  const live = mode === "live";

  return (
    <div className="hp__temple-root" data-mode={mode} aria-hidden={live ? undefined : true}>
      <div className="hp__glow" aria-hidden />

      <ol className="hp__temple" aria-label={live ? "The temple, built from" : undefined}>
        {TEMPLE.map((row, r) => (
          <li key={r} className="hp__row">
            <ul>
              {row.map((id) => (
                <li key={id}>
                  {live ? (
                    <button
                      type="button"
                      className="hp__brick"
                      data-practice={id}
                      data-cursor="Open"
                      onClick={(e) => onOpen?.(id, e.currentTarget)}
                    >
                      <span>{PRACTICE_BY_ID[id].name}</span>
                    </button>
                  ) : (
                    <span className="hp__brick">
                      <span>{PRACTICE_BY_ID[id].name}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <svg className="hp__frame" viewBox="0 0 100 100" aria-hidden>
        {live && (
          <defs>
            <filter id="hp-dot-glow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>
          </defs>
        )}
        {/* Hinoki: posts and sill, a dark edge either side, and a top beam that runs past the posts. */}
        <path className="hp__wood" d={BOX} />
        <rect className="hp__wood-edge" x={-W} y={-W} width={100 + 2 * W} height={100 + 2 * W} />
        <rect className="hp__wood-edge" x={W} y={W} width={100 - 2 * W} height={100 - 2 * W} />
        <rect className="hp__beam" x={-3 - W} y={-W - 0.6} width={106 + 2 * W} height={2 * W + 1.2} rx={0.4} />
        <path className="hp__box" d={BOX} pathLength={100} />
        {live && (
          <>
            {TAIL.map((t) => (
              <path
                key={t.len}
                className="hp__tail"
                d={BOX}
                pathLength={100}
                style={{ strokeDasharray: "0 100", opacity: t.opacity }}
              />
            ))}
            <g className="hp__dot">
              <circle r={3.2} cx={0} cy={100} filter="url(#hp-dot-glow)" className="hp__dot-halo" />
              <circle r={1.1} cx={0} cy={100} className="hp__dot-core" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
