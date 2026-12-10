import type { ReactNode } from "react";
import { CLIMB, type MoveId } from "@/data/athletics";

/**
 * Each move in a 100×100 box: the rock it happens on, always shown, and a
 * pictogram climber who does the move on hover (see "Moves" in athletics.css).
 */
const ART: Record<MoveId, ReactNode> = {
  // Feet on the block, both knees jammed under the roof. The climber starts
  // with hands on the wall, then lets go and drops back to hang hands-free.
  kneebar: (
    <>
      <path className="ax-hold__roof" d="M0 0 H100 V12 Q72 15 50 18 Q24 21 0 24Z" />
      <path className="ax-hold__rock" d="M100 26 L80 34 Q72 40 74 56 L78 100 H100Z" />
      <g className="ax-move ax-move--kneebar">
        <polyline points="76,37 62,20 46,30" />
        <polyline points="74,40 59,22 46,31" />
        <g className="ax-move__part">
          <line x1={46} y1={30} x2={42} y2={50} />
          <line x1={36} y1={49} x2={48} y2={51} />
          <line x1={36} y1={49} x2={30} y2={68} />
          <line x1={48} y1={51} x2={52} y2={70} />
          <circle cx={42} cy={59} r={6} />
        </g>
      </g>
    </>
  ),

  // Left hand on the low crimp. The body pops up and the right hand slaps the
  // high crimp at the top of the move, the dead point.
  deadpoint: (
    <>
      <path className="ax-hold__rock" d="M30 62 H45 L44 66 H31Z" />
      <path className="ax-hold__lip" d="M30 62 H45" />
      <path className="ax-hold__rock" d="M56 22 H72 L71 26 H57Z" />
      <path className="ax-hold__lip" d="M56 22 H72" />
      <path className="ax-hold__rock" d="M34 92 H46 L45 96 H35Z" />
      <path className="ax-hold__rock" d="M56 90 H68 L67 94 H57Z" />
      <g className="ax-move ax-move--deadpoint">
        <g className="ax-move__body">
          <line x1={50} y1={42} x2={50} y2={62} />
          <line x1={44} y1={42} x2={56} y2={42} />
          <line x1={44} y1={42} x2={37} y2={62} />
          <polyline points="50,62 42,74 40,91" />
          <polyline points="50,62 58,74 62,89" />
          <circle cx={50} cy={34} r={6} />
          <g className="ax-move__part">
            <line x1={56} y1={42} x2={64} y2={22} />
          </g>
        </g>
        <g className="ax-move__burst">
          <line x1={59} y1={15} x2={56} y2={9} />
          <line x1={66} y1={13} x2={67} y2={6} />
          <line x1={73} y1={17} x2={79} y2={13} />
        </g>
      </g>
    </>
  ),

  // A low-angle slab with two holds. The climber flies from the left hold to
  // the right one, catches it and swings.
  lache: (
    <>
      <path className="ax-hold__slab" d="M0 0 H100 V100 H0Z" />
      <path className="ax-hold__grain" d="M-6 30 L40 -6 M-6 62 L80 -6 M-6 96 L106 8 M30 106 L106 44 M70 106 L106 78" />
      <path className="ax-hold__rock" d="M12 34 Q20 28 28 34 L26 40 Q20 43 14 40Z" />
      <path className="ax-hold__rock" d="M72 28 Q80 22 88 28 L86 34 Q80 37 74 34Z" />
      <g className="ax-move ax-move--lache">
        <path className="ax-move__trail" d="M22 44 Q50 6 78 36" />
        <g className="ax-move__body">
          <g className="ax-move__part">
            <line x1={73} y1={48} x2={76} y2={32} />
            <line x1={87} y1={48} x2={84} y2={32} />
            <line x1={73} y1={48} x2={87} y2={48} />
            <line x1={80} y1={48} x2={80} y2={66} />
            <polyline points="80,66 74,78 70,90" />
            <polyline points="80,66 86,78 89,89" />
            <circle cx={80} cy={43} r={5} />
          </g>
        </g>
      </g>
    </>
  ),

  // Start rail low, the jug high. The climber leaps, both hands catch the jug
  // and the feet swing.
  dyno: (
    <>
      <path className="ax-hold__rock" d="M34 76 H66 L64 82 H36Z" />
      <path className="ax-hold__lip" d="M34 76 H66" />
      <path className="ax-hold__rock" d="M38 18 Q50 6 62 18 L60 26 Q50 30 40 26Z" />
      <path className="ax-hold__shadow" d="M42 19 Q50 12 58 19 Q50 23 42 19Z" />
      <g className="ax-move ax-move--dyno">
        <g className="ax-move__streaks">
          <line x1={40} y1={70} x2={40} y2={90} />
          <line x1={50} y1={74} x2={50} y2={96} />
          <line x1={60} y1={70} x2={60} y2={90} />
        </g>
        <g className="ax-move__body">
          <g className="ax-move__part">
            <line x1={42} y1={40} x2={46} y2={23} />
            <line x1={58} y1={40} x2={54} y2={23} />
            <line x1={42} y1={40} x2={58} y2={40} />
            <line x1={50} y1={40} x2={50} y2={58} />
            <polyline points="50,58 44,72 46,86" />
            <polyline points="50,58 58,70 64,80" />
            <circle cx={50} cy={35} r={5.5} />
          </g>
        </g>
      </g>
    </>
  ),

  // A roof with a jug on its lip. The climber swings down like a pendulum and
  // hangs upside down by the toes, arms dangling.
  bathang: (
    <>
      <path className="ax-hold__roof" d="M0 0 H100 V18 Q75 25 50 20 Q25 15 0 23Z" />
      <path className="ax-hold__rock" d="M35 19 Q50 31 65 19 L62 29 Q50 35 38 29Z" />
      <path className="ax-hold__shadow" d="M40 22 Q50 29 60 22 Q50 26 40 22Z" />
      <g className="ax-move ax-move--bat">
        <line x1={47} y1={27} x2={43} y2={22} />
        <line x1={53} y1={27} x2={57} y2={22} />
        <line x1={47} y1={27} x2={44} y2={42} />
        <line x1={53} y1={27} x2={56} y2={42} />
        <line x1={44} y1={42} x2={50} y2={54} />
        <line x1={56} y1={42} x2={50} y2={54} />
        <line x1={50} y1={54} x2={50} y2={68} />
        <line x1={43} y1={68} x2={57} y2={68} />
        <line x1={43} y1={68} x2={39} y2={90} />
        <line x1={57} y1={68} x2={61} y2={90} />
        <circle cx={50} cy={77} r={6} />
      </g>
    </>
  ),
};

/** Five moves. Hover (or tap) one and a climber does it. The favourite is chalk-circled. */
export default function Moves() {
  return (
    <div className="ax-holds">
      <h3 className="ax-sub">The moves</h3>
      <ul className="ax-holds__row">
        {CLIMB.moves.map((m) => {
          const fav = m.id === CLIMB.favMove;
          return (
            <li key={m.id} className="ax-hold" data-fav={fav ? "" : undefined}>
              <svg className="ax-hold__art" viewBox="0 0 100 100" aria-hidden>
                {ART[m.id]}
                {fav && <ellipse className="ax-hold__chalk" cx={50} cy={54} rx={40} ry={36} />}
              </svg>
              <p className="ax-hold__name">
                {m.name}
                {fav && <span className="ax-hold__fav">Fav</span>}
              </p>
              <p className="ax-hold__line">{m.line}</p>
            </li>
          );
        })}
      </ul>
      <p className="ax-holds__why">
        <b>Why the {CLIMB.moves.find((m) => m.id === CLIMB.favMove)?.name.toLowerCase()}:</b> {CLIMB.favMoveWhy}
      </p>
    </div>
  );
}
