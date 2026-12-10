"use client";

import { NOTES, type Note, type RoomId } from "@/data/family";
import { svgButton, useFamily } from "./context";

/** A note's words, for its popover. The to-do line shows in development only. */
export function NoteBody({ note }: { note: Note }) {
  return (
    <>
      <p className="fm-pop__title">
        {note.title}
        {note.zh && (
          <span className="fm-pop__zh" lang="zh-Hans">
            {note.zh}
          </span>
        )}
      </p>
      {note.text && <p className="fm-pop__text">{note.text}</p>}
      {note.todo && process.env.NODE_ENV !== "production" && <p className="fm-pop__todo">To fill in: {note.todo}</p>}
    </>
  );
}

/**
 * A story object's glowing dot. It only shows (and only takes focus) while
 * its room is open. Drawn at screen size whatever the zoom (see --spot).
 */
export function Spot({ id, x, y }: { id: string; x: number; y: number }) {
  const { open, pop } = useFamily();
  const note = NOTES[id];
  const live = open === (id.split(".")[0] as RoomId);
  if (!note) return null;
  return (
    <g className="fm-spot" transform={`translate(${x} ${y})`} {...svgButton(note.title, live, () => pop(id, x, y, <NoteBody note={note} />))}>
      <g className="fm-spot__in">
        <circle className="fm-spot__hit" r={22} />
        <circle className="fm-spot__halo" r={14} />
        <circle className="fm-spot__dot" r={7} />
      </g>
    </g>
  );
}

/** A pendant lamp hanging from the ceiling at (x, top). */
export function Pendant({ x, top, drop = 16, red = false }: { x: number; top: number; drop?: number; red?: boolean }) {
  const y = top + drop;
  return (
    <g className="fm-pendant">
      <line x1={x} y1={top} x2={x} y2={y} className="fm-cord" />
      <circle cx={x} cy={y + 8} r={22} className="fm-bulb-glow" />
      {red ? (
        <g>
          <ellipse cx={x} cy={y + 6} rx={9} ry={7} fill="#C8241C" />
          <rect x={x - 4} y={y - 2} width={8} height={2} fill="#D9A441" />
          <rect x={x - 4} y={y + 12} width={8} height={2} fill="#D9A441" />
          <line x1={x} y1={y + 14} x2={x} y2={y + 22} stroke="#D9A441" strokeWidth={1.2} />
        </g>
      ) : (
        <path d={`M${x - 10} ${y + 8} L${x - 5} ${y} L${x + 5} ${y} L${x + 10} ${y + 8} Z`} fill="#3B3530" />
      )}
      {!red && <circle cx={x} cy={y + 9} r={2.6} fill="#FFE2A0" />}
    </g>
  );
}

/** A thin wisp of steam rising from (x, y). */
export function Steam({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="fm-steam" transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <path d="M0 0 C-4 -6 4 -10 0 -16 C-4 -22 4 -26 0 -32" />
      <path d="M5 -2 C1 -8 9 -12 5 -18 C1 -24 9 -28 5 -34" />
    </g>
  );
}

/** A lit room's lamplight: a warm pool under its ceiling. */
export function Glow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect className="fm-glow" x={x} y={y} width={w} height={h} fill="url(#fm-lamplight)" />;
}

export type PaintingId = "mountains" | "lotus" | "plum";

/**
 * One of Mom's watercolours, in a 100 × 75 box. Used small on the
 * living-room wall and large in the viewer.
 */
export function PaintingArt({ id }: { id: PaintingId }) {
  if (id === "mountains")
    return (
      <g>
        <rect width={100} height={75} fill="#F7F0E2" />
        <rect width={100} height={42} fill="#CFE0EA" opacity={0.7} filter="url(#fm-wc)" />
        <circle cx={72} cy={20} r={7} fill="#E0533A" opacity={0.75} filter="url(#fm-wc)" />
        <path d="M-4 52 L18 26 L32 40 L48 20 L70 46 L86 30 L104 50 L104 80 L-4 80 Z" fill="#8FA7B8" opacity={0.6} filter="url(#fm-wc)" />
        <path d="M-4 62 L14 44 L30 56 L52 38 L74 58 L92 46 L104 58 L104 80 L-4 80 Z" fill="#5E7F92" opacity={0.65} filter="url(#fm-wc)" />
        <path d="M-4 70 L24 58 L50 66 L76 56 L104 68 L104 80 L-4 80 Z" fill="#3F5D4E" opacity={0.6} filter="url(#fm-wc)" />
      </g>
    );
  if (id === "lotus")
    return (
      <g>
        <rect width={100} height={75} fill="#F4F1E6" />
        <rect y={30} width={100} height={45} fill="#B9D8C8" opacity={0.55} filter="url(#fm-wc)" />
        <ellipse cx={24} cy={58} rx={18} ry={6} fill="#4F8A5B" opacity={0.7} filter="url(#fm-wc)" />
        <ellipse cx={74} cy={64} rx={20} ry={6} fill="#5E9A66" opacity={0.65} filter="url(#fm-wc)" />
        <path d="M50 60 C50 50 52 44 50 36" stroke="#4F7A4F" strokeWidth={1.4} fill="none" />
        <g filter="url(#fm-wc)" opacity={0.85}>
          <path d="M50 38 C42 32 40 22 44 16 C48 22 50 30 50 38 Z" fill="#E88FA0" />
          <path d="M50 38 C58 32 60 22 56 16 C52 22 50 30 50 38 Z" fill="#E88FA0" />
          <path d="M50 38 C46 28 48 16 50 10 C52 16 54 28 50 38 Z" fill="#F2B4BE" />
          <path d="M50 38 C38 36 32 30 32 24 C40 26 46 32 50 38 Z" fill="#D9707F" />
          <path d="M50 38 C62 36 68 30 68 24 C60 26 54 32 50 38 Z" fill="#D9707F" />
        </g>
      </g>
    );
  return (
    <g>
      <rect width={100} height={75} fill="#F8F2E6" />
      <path d="M-2 70 C20 60 30 48 46 40 C60 33 70 22 92 14" stroke="#3B2A22" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <path d="M46 40 C50 50 56 56 66 60" stroke="#3B2A22" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M70 24 C72 32 78 36 84 38" stroke="#3B2A22" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <g filter="url(#fm-wc)" opacity={0.85}>
        {[
          [22, 58, 4.5],
          [34, 48, 5],
          [52, 38, 4],
          [60, 30, 5.5],
          [66, 60, 4],
          [76, 22, 4.5],
          [84, 38, 3.5],
          [90, 15, 4],
          [44, 46, 3],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 ? "#D94A5A" : "#F08A96"} />
        ))}
      </g>
      <text x={88} y={66} fontSize={7} fill="#C8241C" fontFamily="serif" lang="zh-Hans">
        梅
      </text>
    </g>
  );
}

/** A room's back wall and skirting board. */
export function Wall({ x, y, w, h, fill, trim = "#F4EBDA" }: { x: number; y: number; w: number; h: number; fill: string; trim?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <rect x={x} y={y} width={w} height={h} fill="url(#fm-wall-shade)" />
      <rect x={x} y={y + h - 6} width={w} height={6} fill={trim} />
      <line x1={x} y1={y + h - 6} x2={x + w} y2={y + h - 6} className="fm-line" />
    </g>
  );
}

/** A night window on a back wall: snow falling past. */
export function NightWindow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} fill="#F4EBDA" />
      <rect x={x} y={y} width={w} height={h} fill="url(#fm-night)" />
      {[0.2, 0.55, 0.8, 0.35, 0.68].map((f, i) => (
        <circle key={i} cx={x + w * f} cy={y + h * ((i * 0.37 + 0.15) % 1)} r={1.1} fill="#fff" opacity={0.8} />
      ))}
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#F4EBDA" strokeWidth={2.5} />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#F4EBDA" strokeWidth={2.5} />
      <rect x={x - 5} y={y + h + 2} width={w + 10} height={3} fill="#E5D8C0" />
    </g>
  );
}
