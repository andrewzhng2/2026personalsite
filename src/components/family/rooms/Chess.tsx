"use client";

import { useEffect, useState } from "react";
import { Fig } from "@/components/friends/Fig";
import { CHESS_TOURNAMENTS, NOTES, points } from "@/data/family";
import { Pendant, Spot, Wall } from "../art";
import { svgButton, useFamily } from "../context";

/** A chess piece silhouette standing on y = 0. */
const KING = "M-3 0 H3 L2 -2 L1.6 -7 L3 -9 L1 -10 L1 -12 H2 V-13 H1 V-14 H-1 V-13 H-2 V-12 H-1 L-1 -10 L-3 -9 L-1.6 -7 L-2 -2 Z";
const KNIGHT = "M-3 0 H3 L2.4 -3 C3.4 -6 3 -10 0 -12 L-1 -13 L-1.6 -11 C-3.4 -10 -4 -8 -3.2 -7 L-0.6 -7.6 L-2.6 -3 Z";
const PAWN = "M-2.6 0 H2.6 L1.6 -2 L0.9 -5 A2 2 0 1 0 -0.9 -5 L-1.6 -2 Z";

/** The downstairs office: chess tournaments. Standings on the wall, a clock to slap. */
export function Chess() {
  const { open, pop } = useFamily();
  const live = open === "chess";
  // Whose clock is running: null (stopped), 0 (left) or 1 (right). Each side has five minutes.
  const [turn, setTurn] = useState<0 | 1 | null>(null);
  const [left, setLeft] = useState<[number, number]>([300, 300]);

  // Leaving the room stops the clock.
  const running = live ? turn : null;
  useEffect(() => {
    if (running === null) return;
    const id = window.setInterval(() => {
      setLeft((t) => {
        const next: [number, number] = [...t];
        next[running] = Math.max(0, next[running] - 1);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const slap = () => {
    if (left[0] === 0 || left[1] === 0) {
      setLeft([300, 300]);
      setTurn(null);
      return;
    }
    setTurn((t) => (t === 0 ? 1 : 0));
  };

  const t = CHESS_TOURNAMENTS[CHESS_TOURNAMENTS.length - 1];
  const ranked = [...t.standings].sort((a, b) => points(b) - points(a));

  return (
    <g>
      <Wall x={432} y={484} w={180} h={206} fill="#D5CAB1" />
      {/* Wainscoting */}
      <rect x={432} y={620} width={180} height={64} fill="#B9A685" />
      <line x1={432} y1={620} x2={612} y2={620} stroke="#8C7A5C" strokeWidth={2} />
      <Pendant x={526} top={484} />

      {/* The standings sheet, pinned up */}
      <g className="fm-toy" {...svgButton("Tournament standings", live, () => pop("chess.sheet", 470, 540, <Standings />))}>
        <rect x={446} y={506} width={50} height={64} fill="#FBF8F0" transform="rotate(-2 471 538)" />
        <g transform="rotate(-2 471 538)">
          <text x={471} y={516} textAnchor="middle" className="fm-tiny fm-tiny--bold">
            STANDINGS
          </text>
          {ranked.slice(0, 5).map((s, i) => (
            <g key={s.name}>
              <rect x={451} y={522 + i * 9} width={40} height={0.6} fill="#C9C2B4" />
              <text x={452} y={528.5 + i * 9} className="fm-tiny">
                {i + 1}. {s.name}
              </text>
              <text x={490} y={528.5 + i * 9} textAnchor="end" className="fm-tiny">
                {points(s)}
              </text>
            </g>
          ))}
          <ellipse cx={470} cy={526} rx={22} ry={5.5} fill="none" stroke="#C8241C" strokeWidth={1.2} />
        </g>
        <circle cx={471} cy={505} r={2.2} fill="#C8241C" />
      </g>

      {/* Shelf and trophy */}
      <rect x={516} y={540} width={84} height={4} fill="#6B4A32" />
      <g transform="translate(540 540)">
        <path d="M-7 -22 H7 C7 -12 4 -8 1.5 -7 V-4 H4 V0 H-4 V-4 H-1.5 V-7 C-4 -8 -7 -12 -7 -22 Z" fill="#D9A441" />
        <path d="M-7 -19 C-11 -19 -11 -12 -5 -11 M7 -19 C11 -19 11 -12 5 -11" stroke="#D9A441" strokeWidth={1.4} fill="none" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={560 + i * 6} y={522 - (i % 2) * 2} width={5} height={18 + (i % 2) * 2} fill={["#2F4A6B", "#7A2E2E", "#3F5D4E", "#C9A86A"][i]} />
      ))}

      {/* Table, board, pieces */}
      <rect x={490} y={636} width={74} height={5} fill="#6B4A32" />
      <rect x={494} y={641} width={4} height={49} fill="#6B4A32" />
      <rect x={556} y={641} width={4} height={49} fill="#6B4A32" />
      <g>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={504 + i * 5} y={632} width={5} height={4} fill={i % 2 ? "#3B2A1E" : "#E9DCC0"} />
        ))}
        <path d={KING} transform="translate(512 632)" fill="#F4F1EA" stroke="#1A1612" strokeWidth={0.6} />
        <path d={PAWN} transform="translate(521 632)" fill="#F4F1EA" stroke="#1A1612" strokeWidth={0.6} />
        <path d={KNIGHT} transform="translate(533 632) scale(-1 1)" fill="#1A1612" />
        <path d={KING} transform="translate(540 632)" fill="#1A1612" />
      </g>

      {/* Chess clock */}
      <g className="fm-toy fm-clock" data-turn={running ?? ""} {...svgButton("Slap the chess clock", live, slap)}>
        <rect x={546} y={620} width={26} height={16} rx={2} fill="#2A2D33" />
        <rect x={549} y={616} width={6} height={3} rx={1} className="fm-clock__btn fm-clock__btn--0" />
        <rect x={563} y={616} width={6} height={3} rx={1} className="fm-clock__btn fm-clock__btn--1" />
        {[0, 1].map((side) => (
          <g key={side} transform={`translate(${552 + side * 14} 628)`}>
            <circle r={5} fill="#FBF8F0" />
            <line y2={-4} stroke="#1A1612" strokeWidth={0.8} transform={`rotate(${((300 - left[side]) / 300) * 360})`} />
            <circle r={0.8} fill="#C8241C" />
          </g>
        ))}
        <rect x={540} y={606} width={38} height={34} fill="transparent" />
      </g>

      {/* Two players */}
      <rect x={462} y={648} width={22} height={5} fill="#7A5A40" />
      <rect x={460} y={622} width={4} height={68} fill="#7A5A40" />
      <rect x={570} y={648} width={22} height={5} fill="#7A5A40" />
      <rect x={590} y={622} width={4} height={68} fill="#7A5A40" />
      <Fig pose="think" x={474} y={648} s={0.72} />
      <Fig pose="eat" x={580} y={648} s={0.72} flip />

      <Spot id="chess.sheet" x={498} y={502} />
      <Spot id="chess.clock" x={559} y={604} />
    </g>
  );
}

function Standings() {
  return (
    <div className="fm-standings">
      <p className="fm-pop__title">
        {NOTES["chess.sheet"].title}
        <span className="fm-pop__zh" lang="zh-Hans">
          棋
        </span>
      </p>
      <p className="fm-pop__text">{NOTES["chess.sheet"].text.replace(" Tap the sheet for the results.", "")}</p>
      {CHESS_TOURNAMENTS.map((t) => {
        const ranked = [...t.standings].sort((a, b) => points(b) - points(a));
        return (
          <table key={t.name}>
            <caption>
              {t.name} · {t.date}
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Player</th>
                <th scope="col">W-L-D</th>
                <th scope="col">Pts</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((s, i) => (
                <tr key={s.name} data-winner={i === 0 ? "" : undefined}>
                  <td>{i + 1}</td>
                  <td>{s.name}</td>
                  <td>
                    {s.w}-{s.l}-{s.d}
                  </td>
                  <td>{points(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </div>
  );
}
