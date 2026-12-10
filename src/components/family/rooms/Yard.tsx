"use client";

import { useState } from "react";
import { Fig } from "@/components/friends/Fig";
import { BBQ_YEARS, NOTES } from "@/data/family";
import { Spot } from "../art";
import { svgButton, useFamily } from "../context";
import { ChefHat } from "../props";

/** The string lights hang from the house to the maple: a quadratic sag. */
const LIGHTS = { x0: 1182, y0: 560, cx: 1354, cy: 626, x1: 1526, y1: 572 };
const bulbAt = (t: number) => {
  const { x0, y0, cx, cy, x1, y1 } = LIGHTS;
  const u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 };
};
const BULBS = Array.from({ length: 13 }, (_, i) => bulbAt((i + 0.5) / 13));
const SKEWERS = [1318, 1334, 1350];

/**
 * The backyard: the annual BBQ. Snowy from outside; step in and it's summer.
 */
export function Yard() {
  const { open, pop } = useFamily();
  const live = open === "yard";
  const [lit, setLit] = useState(false);
  const [flipped, setFlipped] = useState([false, false, false]);
  const [flare, setFlare] = useState(0);

  return (
    <g className="fm-yard" data-season={live ? "summer" : "winter"}>
      {/* Summer sky and grass, faded in over the winter night */}
      <g className="fm-summer" aria-hidden>
        <rect x={1180} y={-300} width={760} height={994} fill="url(#fm-summer)" />
        <circle cx={1470} cy={492} r={20} fill="#FFE9A8" />
        <circle cx={1470} cy={492} r={36} fill="#FFE9A8" opacity={0.25} />
        <rect x={1180} y={684} width={760} height={14} fill="#6FA35A" />
      </g>

      {/* Fence along the back */}
      <rect x={1186} y={630} width={420} height={4} fill="#9C7B55" />
      <rect x={1186} y={662} width={420} height={4} fill="#9C7B55" />
      {Array.from({ length: 41 }, (_, i) => (
        <path key={i} d={`M${1188 + i * 10} 690 V618 L${1191.5 + i * 10} 614 L${1195 + i * 10} 618 V690 Z`} fill="#B8966A" />
      ))}
      <g className="fm-winter" aria-hidden>
        {Array.from({ length: 41 }, (_, i) => (
          <ellipse key={i} cx={1191.5 + i * 10} cy={615} rx={4.5} ry={2.2} fill="#F4F7FA" />
        ))}
        <path d="M1180 690 Q1230 676 1280 686 Q1340 674 1400 686 Q1460 676 1520 684 Q1570 676 1620 688 V700 H1180 Z" fill="#EEF2F6" />
      </g>

      {/* The maple: bare and snowy, or in leaf */}
      <path d="M1526 690 L1522 600 L1506 572 M1522 610 L1540 578 M1523 630 L1546 606" stroke="#4A3527" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M1506 572 L1494 556 M1540 578 L1552 560" stroke="#4A3527" strokeWidth={3.5} strokeLinecap="round" />
      <g className="fm-winter" aria-hidden>
        <path d="M1500 566 L1510 572 M1536 574 L1546 580" stroke="#F4F7FA" strokeWidth={2.4} strokeLinecap="round" />
      </g>
      <g className="fm-summer" aria-hidden>
        {[
          [1510, 560, 30],
          [1546, 566, 28],
          [1526, 536, 30],
          [1490, 584, 20],
          [1560, 594, 20],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#4F8A4B" : "#5E9A55"} />
        ))}
      </g>

      {/* String lights */}
      <path d={`M${LIGHTS.x0} ${LIGHTS.y0} Q${LIGHTS.cx} ${LIGHTS.cy} ${LIGHTS.x1} ${LIGHTS.y1}`} stroke="#2A2D33" strokeWidth={1} fill="none" />
      <g className="fm-toy fm-lights" data-lit={lit ? "" : undefined} {...svgButton(lit ? "Switch off the string lights" : "Switch on the string lights", live, () => setLit((l) => !l))}>
        {BULBS.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y + 5} r={9} className="fm-bulb-halo" />
            <rect x={b.x - 1} y={b.y} width={2} height={2.5} fill="#2A2D33" />
            <ellipse cx={b.x} cy={b.y + 5} rx={2.6} ry={3.4} className="fm-bulb" />
          </g>
        ))}
        <path d={`M${LIGHTS.x0} ${LIGHTS.y0} Q${LIGHTS.cx} ${LIGHTS.cy} ${LIGHTS.x1} ${LIGHTS.y1}`} stroke="transparent" strokeWidth={16} fill="none" />
      </g>

      {/* The guest-count sign */}
      <g className="fm-toy" {...svgButton("Who came, by year", live, () => pop("yard.sign", 1242, 628, <Guests />))}>
        <rect x={1240} y={652} width={4} height={38} fill="#6B4A32" />
        <rect x={1214} y={618} width={56} height={34} rx={1.5} fill="#7A5A40" />
        <rect x={1217} y={621} width={50} height={28} fill="#8C6B45" />
        <text x={1242} y={633} textAnchor="middle" className="fm-sign">
          BBQ
        </text>
        <text x={1242} y={644} textAnchor="middle" className="fm-sign fm-sign--small">
          {BBQ_YEARS[0].year}–{BBQ_YEARS[BBQ_YEARS.length - 1].year}
        </text>
      </g>

      {/* The grill: covered in winter, going in summer */}
      <g>
        <path d="M1314 690 L1320 656 M1356 690 L1350 656 M1335 690 V656" stroke="#2A2D33" strokeWidth={2.4} />
        <rect x={1306} y={630} width={58} height={28} rx={8} fill="#1E2024" />
        <rect x={1300} y={636} width={8} height={3} fill="#55595F" />
        <rect x={1362} y={636} width={8} height={3} fill="#55595F" />
        <g className="fm-summer">
          <g className="fm-grill-fire" data-flare={flare % 2 ? "a" : "b"} key={flare}>
            <path d="M1314 630 Q1318 618 1322 630 Q1326 614 1330 630 Q1334 620 1338 630 Q1342 612 1346 630 Q1350 620 1356 630 Z" fill="#F07A2A" />
            <path d="M1320 630 Q1324 622 1328 630 Q1334 618 1340 630 Q1344 622 1350 630 Z" fill="#FFD166" />
          </g>
          <line x1={1308} y1={630} x2={1362} y2={630} stroke="#8C9096" strokeWidth={1.4} />
          {SKEWERS.map((x, i) => (
            <g
              key={x}
              className="fm-toy fm-skewer"
              data-flipped={flipped[i] ? "" : undefined}
              {...svgButton(`Flip skewer ${i + 1}`, live, () => {
                setFlipped((f) => f.map((v, k) => (k === i ? !v : v)));
                setFlare((n) => n + 1);
              })}
            >
              <g className="fm-skewer__in" style={{ transformOrigin: `${x}px 627px` }}>
                <line x1={x - 8} y1={627} x2={x + 8} y2={627} stroke="#C9A86A" strokeWidth={0.8} />
                {[-5, -1, 3].map((dx, k) => (
                  <rect key={dx} x={x + dx} y={624.5} width={3.4} height={5} rx={1} fill={["#8C3A2A", "#E3B23C", "#5E9A55"][(k + i) % 3]} />
                ))}
                <rect x={x - 5} y={628.6} width={10} height={1.2} fill="#3A1F10" opacity={0.7} />
              </g>
              <rect x={x - 9} y={616} width={18} height={18} fill="transparent" />
            </g>
          ))}
          <g className="fm-smoke" aria-hidden>
            <circle cx={1326} cy={604} r={6} />
            <circle cx={1342} cy={590} r={8} />
            <circle cx={1334} cy={572} r={10} />
          </g>
        </g>
        <g className="fm-winter" aria-hidden>
          <path d="M1300 660 Q1298 622 1335 620 Q1372 622 1370 660 Q1335 666 1300 660 Z" fill="#2F4A3A" />
          <path d="M1306 628 Q1335 614 1364 628 Q1335 624 1306 628 Z" fill="#F4F7FA" />
          <ellipse cx={1335} cy={622} rx={26} ry={4} fill="#F4F7FA" />
        </g>
      </g>

      {/* Summer: a table and friends. Winter: a snowman. */}
      <g className="fm-summer" aria-hidden>
        <rect x={1400} y={648} width={74} height={4} fill="#F4F1EA" />
        <path d="M1406 652 L1420 690 M1468 652 L1454 690 M1420 652 L1406 690 M1454 652 L1468 690" stroke="#8C9096" strokeWidth={1.4} />
        <path d="M1412 648 A9 9 0 0 1 1430 648 Z" fill="#E0533A" />
        <path d="M1414 648 A7 7 0 0 1 1428 648" stroke="#5E9A55" strokeWidth={1.5} fill="none" />
        {[1442, 1452, 1462].map((x, i) => (
          <rect key={x} x={x} y={638} width={5} height={10} rx={1} fill={["#C8241C", "#2F6BFF", "#E3B23C"][i]} />
        ))}
        <Fig pose="stir" x={1294} y={690} s={0.72}>
          <ChefHat />
        </Fig>
        <Fig pose="cheer" x={1392} y={690} s={0.72} color="#1A1612" />
        <g className="fm-loop fm-loop--bob">
          <Fig pose="stand" x={1484} y={690} s={0.72} flip />
        </g>
        <Fig pose="throw" x={1446} y={690} s={0.7} flip />
      </g>
      <g className="fm-winter" aria-hidden>
        <circle cx={1440} cy={676} r={14} fill="#F4F7FA" />
        <circle cx={1440} cy={652} r={10} fill="#F4F7FA" />
        <circle cx={1440} cy={634} r={7} fill="#F4F7FA" />
        <path d="M1446 634 L1454 636 L1446 637 Z" fill="#E0742A" />
        <circle cx={1443} cy={632} r={0.9} fill="#1A1612" />
        <path d="M1432 628 H1448 V626 H1444 V618 H1436 V626 H1432 Z" fill="#C8241C" />
      </g>

      <Spot id="yard.grill" x={1376} y={612} />
      <Spot id="yard.sign" x={1278} y={616} />
      <Spot id="yard.lights" x={1262} y={588} />
    </g>
  );
}

/** Tally marks on the fence: groups of five. */
function Tally({ n }: { n: number }) {
  const groups = Math.floor(n / 5);
  const rest = n % 5;
  return (
    <span className="fm-tallymarks" aria-hidden>
      {Array.from({ length: groups }, (_, i) => (
        <span key={i} className="fm-tallymarks__five">
          ||||
        </span>
      ))}
      {rest > 0 && <span>{"|".repeat(rest)}</span>}
    </span>
  );
}

function Guests() {
  return (
    <div className="fm-guests">
      <p className="fm-pop__title">
        {NOTES["yard.sign"].title}
        <span className="fm-pop__zh" lang="zh-Hans">
          烤肉
        </span>
      </p>
      <ul>
        {BBQ_YEARS.map((y) => (
          <li key={y.year}>
            <span className="fm-guests__year">{y.year}</span>
            <Tally n={y.guests} />
            <span className="fm-guests__n">{y.guests}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
