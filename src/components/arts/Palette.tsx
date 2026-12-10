"use client";

import type { CSSProperties, MouseEvent } from "react";
import { CRAFTS, craftPhoto, type Craft } from "@/data/arts";
import { Still } from "@/components/ui/Media";
import { blobPath } from "./shapes";

/**
 * The palette board, drawn in a 1000 × 620 space with the thumb notch on the
 * left. It's scaled up around its centre so every paint and name sits on the
 * wood, inside a frame (FRAME_W × FRAME_H) with room for that and its shadow.
 */
const OUTLINE =
  "M175 95C330 25 600 15 790 55C940 88 1000 220 975 360C950 500 830 592 620 602C450 612 300 592 215 548" +
  "C150 514 172 470 232 452C298 432 310 372 258 350C205 328 135 365 95 335C30 290 45 160 175 95Z";
const HOLE = "M132 228a44 40 0 1 0 88 0a44 40 0 1 0 -88 0Z";
const BOARD = `${OUTLINE}${HOLE}`;

/** Paint that's already been mixed on the board. Purely decoration. */
const SMEARS: { d: string; color: string; w: number; o: number }[] = [
  { d: "M478 300C500 292 528 296 546 306", color: "#9E1B32", w: 26, o: 0.3 },
  { d: "M532 318C548 330 574 334 596 326", color: "#C8962E", w: 20, o: 0.32 },
  { d: "M636 286C652 302 662 326 660 348", color: "#1E3A5C", w: 22, o: 0.24 },
  { d: "M566 372C590 366 612 374 626 388", color: "#2D7A62", w: 16, o: 0.26 },
  { d: "M502 344C512 356 530 362 548 360", color: "#7E4A93", w: 12, o: 0.24 },
];

const SCALE = 1.1;
const CX = 520;
const CY = 315;
const PAD_X = 10;
const PAD_Y = 20;
const FRAME_W = 1060;
const FRAME_H = 670;
const GROW = `translate(${CX} ${CY}) scale(${SCALE}) translate(${-CX} ${-CY})`;

const BLOBS = CRAFTS.map((_, i) => blobPath(101 + i * 37));

function Board({ id, tall }: { id: string; tall?: boolean }) {
  return (
    <svg
      className={`pal__board pal__board--${tall ? "tall" : "wide"}`}
      viewBox={tall ? `0 0 ${FRAME_H} ${FRAME_W}` : `0 0 ${FRAME_W} ${FRAME_H}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={`wood-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efd8b0" />
          <stop offset="0.55" stopColor="#e0bf8c" />
          <stop offset="1" stopColor="#d2a874" />
        </linearGradient>
        <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.005 0.12" numOctaves="3" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0 0.1  0 0 0 1.3 -0.55" />
        </filter>
        <filter id={`lift-${id}`} x="-10%" y="-10%" width="120%" height="135%">
          <feDropShadow dx="0" dy="22" stdDeviation="20" floodColor="#4a2c12" floodOpacity="0.2" />
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#4a2c12" floodOpacity="0.18" />
        </filter>
        <clipPath id={`clip-${id}`}>
          <path d={BOARD} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g
        transform={`${tall ? `translate(${FRAME_H} 0) rotate(90) ` : ""}translate(${PAD_X} ${PAD_Y}) ${GROW}`}
      >
        <path d={BOARD} fill={`url(#wood-${id})`} fillRule="evenodd" filter={`url(#lift-${id})`} />
        <g clipPath={`url(#clip-${id})`}>
          <rect width="1000" height="620" filter={`url(#grain-${id})`} opacity="0.5" />
          {SMEARS.map((s, i) => (
            <path key={i} d={s.d} fill="none" stroke={s.color} strokeWidth={s.w} strokeLinecap="round" opacity={s.o} />
          ))}
        </g>
        <path d={BOARD} fill="none" fillRule="evenodd" stroke="rgba(255, 244, 222, 0.75)" strokeWidth="3" />
        <path d={BOARD} fill="none" fillRule="evenodd" stroke="rgba(92, 56, 24, 0.22)" strokeWidth="1" />
      </g>
    </svg>
  );
}

/** Where a craft's blob sits, as percentages of the frame, wide and tall (phone). */
const place = (c: Craft) => {
  const x = c.at[0] + PAD_X;
  const y = c.at[1] + PAD_Y;
  return {
    "--x": `${(x / FRAME_W) * 100}%`,
    "--y": `${(y / FRAME_H) * 100}%`,
    "--tx": `${((FRAME_H - y) / FRAME_H) * 100}%`,
    "--ty": `${(x / FRAME_W) * 100}%`,
  };
};

export default function Palette({ onPick }: { onPick: (index: number, e: MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <div className="pal">
      <Board id="w" />
      <Board id="t" tall />
      {CRAFTS.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className="pb"
          data-craft={c.id}
          style={{ ...place(c), "--paint": c.color, "--paint-ink": c.ink } as CSSProperties}
          onClick={(e) => onPick(i, e)}
          aria-label={`${c.name}: open`}
          data-cursor="Dip in"
          data-cursor-color={c.color}
          data-cursor-ink={c.ink}
        >
          <span className="pb__paint">
            <svg className="pb__blob" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden>
              <path className="pb__body" d={BLOBS[i]} />
              <ellipse className="pb__shine" cx="-0.42" cy="-0.5" rx="0.3" ry="0.12" transform="rotate(-32 -0.42 -0.5)" />
              <circle className="pb__shine pb__shine--dot" cx="-0.7" cy="-0.22" r="0.05" />
            </svg>
            <span className="pb__photo">
              <Still slug="arts" file={craftPhoto(c.id)} sizes="(max-width: 760px) 30vw, 160px" />
            </span>
          </span>
          <span className="pb__name">{c.name}</span>
        </button>
      ))}
    </div>
  );
}
