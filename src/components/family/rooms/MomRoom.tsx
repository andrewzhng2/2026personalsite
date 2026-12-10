"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Fig } from "@/components/friends/Fig";
import { PAINTINGS } from "@/data/family";
import { PaintingArt, Pendant, Spot, Wall } from "../art";
import { svgButton, toWorld, useFamily } from "../context";
import { Bun } from "../props";


/** Watercolour washes, picked in turn for each new stroke. */
const WASHES = ["#4F86B8", "#D9707F", "#5E9A66", "#E3B23C", "#8E6AA8", "#E0533A"];
const CANVAS = { x: 852, y: 590, w: 40, h: 42 };
const MAX_STROKES = 40;

/** The living room: Mom sings, dances and paints, in turn. */
export function MomRoom() {
  const { open, showPainting } = useFamily();
  const live = open === "mom";
  return (
    <g>
      <Wall x={620} y={484} w={284} h={206} fill="#F0D5BE" />
      <Pendant x={760} top={484} drop={10} red />

      {/* Her watercolours */}
      {PAINTINGS.map((p, i) => (
        <g key={p.id} className="fm-toy" {...svgButton(`Mom's painting: ${p.title}`, live, () => showPainting(p.id))}>
          <rect x={633 + i * 62} y={507} width={58} height={45} fill="#E9DFC9" stroke="#8C6B45" strokeWidth={2} />
          <g transform={`translate(${636 + i * 62} 510) scale(0.52)`}>
            <PaintingArt id={p.id} />
          </g>
        </g>
      ))}

      {/* Sofa */}
      <rect x={632} y={622} width={104} height={30} rx={5} fill="#9E3B34" />
      <rect x={628} y={640} width={112} height={24} rx={5} fill="#B4463E" />
      <rect x={626} y={632} width={10} height={36} rx={4} fill="#9E3B34" />
      <rect x={732} y={632} width={10} height={36} rx={4} fill="#9E3B34" />
      <rect x={634} y={664} width={4} height={26} fill="#3B2A1E" />
      <rect x={730} y={664} width={4} height={26} fill="#3B2A1E" />
      <rect x={652} y={630} width={14} height={12} rx={3} fill="#D9A441" />

      {/* Rug */}
      <rect x={690} y={686} width={180} height={4} fill="#A3262B" />
      <rect x={690} y={686} width={180} height={1.2} fill="#D9A441" />

      {/* Speaker and mic stand */}
      <rect x={744} y={656} width={14} height={34} rx={2} fill="#2A2D33" />
      <circle cx={751} cy={666} r={4} fill="#55595F" />
      <circle cx={751} cy={680} r={5.5} fill="#55595F" />
      <path d="M770 690 L770 604 L766 598" stroke="#2A2D33" strokeWidth={2} fill="none" />
      <path d="M762 690 H778" stroke="#2A2D33" strokeWidth={2} />

      <Easel live={live} />

      {/* Mom: sings, then dances, then paints */}
      <g className="fm-who">
        <g className="fm-cycle fm-cycle--0">
          <Fig pose="sing" x={758} y={690} s={0.74}>
            <Bun hy={-136} />
            <rect x={9} y={-136} width={6} height={10} rx={3} fill="#3B3F45" />
          </Fig>
          <g className="fm-notes" aria-hidden>
            <text x={782} y={590}>♪</text>
            <text x={792} y={576}>♫</text>
          </g>
        </g>
        <g className="fm-cycle fm-cycle--1">
          <g className="fm-loop fm-loop--sway">
            <Fig pose="dance" x={810} y={690} s={0.74}>
              <Bun hy={-136} />
              <path d="M-36 -150 L-50 -170 A24 24 0 0 1 -22 -174 Z" fill="#C8241C" stroke="none" />
            </Fig>
          </g>
        </g>
        <g className="fm-cycle fm-cycle--2">
          <Fig pose="paint" x={826} y={690} s={0.74}>
            <Bun hy={-136} />
            <line x1={40} y1={-124} x2={49} y2={-133} stroke="#6B4A32" strokeWidth={3} />
          </Fig>
        </g>
      </g>

      <Spot id="mom.paintings" x={724} y={500} />
      <Spot id="mom.mic" x={776} y={628} />
      <Spot id="mom.fan" x={790} y={560} />
    </g>
  );
}

/** Mom's easel: drag across the paper to lay down a watercolour wash. */
function Easel({ live }: { live: boolean }) {
  const [strokes, setStrokes] = useState<{ pts: string; c: string }[]>([]);
  const drawing = useRef<{ pts: [number, number][]; c: string } | null>(null);
  const colour = useRef(0);

  const add = (x: number, y: number) => {
    const s = drawing.current;
    if (!s) return;
    const last = s.pts[s.pts.length - 1];
    if (last && Math.hypot(x - last[0], y - last[1]) < 1.2) return;
    s.pts.push([x, y]);
    const pts = s.pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
    setStrokes((all) => [...all.slice(0, -1), { pts, c: s.c }]);
  };

  const down = (e: PointerEvent<SVGRectElement>) => {
    if (!live) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = WASHES[colour.current++ % WASHES.length];
    drawing.current = { pts: [], c };
    setStrokes((all) => [...all.slice(-(MAX_STROKES - 1)), { pts: "", c }]);
    const { x, y } = toWorld(e);
    add(x, y);
  };
  const move = (e: PointerEvent<SVGRectElement>) => {
    if (!drawing.current) return;
    const { x, y } = toWorld(e);
    add(x, y);
  };
  const up = () => {
    drawing.current = null;
  };

  return (
    <g className="fm-easel">
      <path d="M854 690 L872 580 L890 690" stroke="#8C6B45" strokeWidth={3} fill="none" />
      <path d="M872 580 L878 690" stroke="#6B4A32" strokeWidth={2.4} />
      <rect x={848} y={632} width={48} height={4} fill="#8C6B45" />
      <rect x={CANVAS.x} y={CANVAS.y} width={CANVAS.w} height={CANVAS.h} fill="#FBF7EE" stroke="#D8CBB0" strokeWidth={0.8} />
      <path d="M856 620 L864 608 L870 614 L878 602 L888 618" stroke="#B9AE98" strokeWidth={0.5} fill="none" strokeDasharray="1.5 1" />
      <g clipPath="url(#fm-easel-clip)" filter="url(#fm-wc)">
        {strokes.map((s, i) =>
          s.pts ? <polyline key={i} points={s.pts} stroke={s.c} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.5} /> : null,
        )}
      </g>
      <rect
        className="fm-easel__paper"
        x={CANVAS.x}
        y={CANVAS.y}
        width={CANVAS.w}
        height={CANVAS.h}
        fill="transparent"
        role="img"
        aria-label="Mom's easel: drag to paint"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      <clipPath id="fm-easel-clip">
        <rect x={CANVAS.x} y={CANVAS.y} width={CANVAS.w} height={CANVAS.h} />
      </clipPath>
    </g>
  );
}
