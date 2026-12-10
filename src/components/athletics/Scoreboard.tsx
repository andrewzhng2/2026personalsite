"use client";

import { QUARTERS } from "@/data/athletics";
import { getLenis } from "@/components/ui/SmoothScroll";
import { fmtClock, useGame, useQuarter, useScore } from "./game";

/** Jump to a section, smoothly when Lenis is running. */
export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** The sticky LED bar: score · Q1–Q4 · game clock. */
export default function Scoreboard() {
  const game = useGame();
  const score = useScore(game);
  const quarter = useQuarter(game);

  return (
    <nav className="ax-sb" aria-label="Quarters">
      <span className="ax-sb__score">
        <span className="ax-sb__team">AZ</span>
        <span className="ax-sb__digits" aria-label={`Score ${score}`}>
          {String(score).padStart(3, "0")}
        </span>
      </span>
      <ol className="ax-sb__qs">
        {QUARTERS.map((q, i) => (
          <li key={q.id}>
            <button
              type="button"
              className="ax-sb__q"
              data-on={quarter === i ? "" : undefined}
              aria-current={quarter === i ? "step" : undefined}
              aria-label={`Quarter ${i + 1}: ${q.label}`}
              onClick={() => jumpTo(q.id)}
            >
              Q{i + 1}
            </button>
          </li>
        ))}
      </ol>
      <span className="ax-sb__clock" aria-hidden ref={(el) => game.clock(el)}>
        {fmtClock(0)}
      </span>
    </nav>
  );
}
