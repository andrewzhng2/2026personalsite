"use client";

import { HORSE_FILL, HORSE_LEGS, LEG_WIDTH } from "../horse";
import { NightWindow, Pendant, Spot, Wall } from "../art";

/** My room: basketball, films, Kendrick, and a paper horse in the window. */
export function MyRoom() {
  return (
    <g>
      <Wall x={432} y={272} w={232} h={198} fill="#EED9B6" />
      <Pendant x={548} top={272} />

      {/* Window, with a red paper-cut horse (窗花) for New Year */}
      <NightWindow x={566} y={298} w={58} h={58} />
      <g transform="translate(595 327)">
        <circle r={22} fill="none" stroke="#C8241C" strokeWidth={2.2} strokeDasharray="3 1.6" />
        <circle r={19} fill="#C8241C" opacity={0.92} />
        <g transform="translate(-15 -11) scale(0.15)" fill="#F7E7C6" stroke="#F7E7C6" strokeLinecap="round" strokeLinejoin="round">
          {HORSE_FILL.map((d) => (
            <path key={d} d={d} stroke="none" />
          ))}
          {HORSE_LEGS.map((d) => (
            <path key={d} d={d} fill="none" strokeWidth={LEG_WIDTH} />
          ))}
        </g>
      </g>

      {/* Film poster: a clapperboard */}
      <g>
        <rect x={452} y={300} width={34} height={48} fill="#22201E" />
        <rect x={457} y={318} width={24} height={16} fill="#F4F1EA" />
        <path d="M457 312 L481 308 L481 314 L457 318 Z" fill="#F4F1EA" />
        <path d="M461 311.4 L465 317 M469 310 L473 316 M477 308.8 L481 314" stroke="#22201E" strokeWidth={2} />
        <rect x={457} y={338} width={24} height={2} fill="#D9A441" />
      </g>
      {/* Rap poster: a crown over a mic */}
      <g>
        <rect x={494} y={296} width={36} height={50} fill="#F2EEE4" />
        <rect x={494} y={296} width={36} height={50} fill="none" stroke="#1A1612" strokeWidth={1} />
        <path d="M502 316 L506 306 L512 314 L518 304 L524 314 L524 318 L502 318 Z" fill="#1A1612" />
        <rect x={509} y={322} width={8} height={12} rx={4} fill="#C8241C" />
        <line x1={513} y1={334} x2={513} y2={340} stroke="#1A1612" strokeWidth={1.5} />
      </g>

      {/* Bed */}
      <rect x={440} y={414} width={7} height={56} fill="#6B4A32" />
      <rect x={444} y={440} width={92} height={16} rx={3} fill="#F4F1EA" />
      <rect x={462} y={436} width={76} height={20} rx={4} fill="#B5202E" />
      <rect x={448} y={432} width={18} height={9} rx={4} fill="#FFFFFF" />
      <rect x={446} y={456} width={90} height={6} fill="#6B4A32" />
      <rect x={530} y={448} width={7} height={22} fill="#6B4A32" />

      {/* Basketball on the floor */}
      <g transform="translate(560 459)">
        <circle r={9} fill="#E0742A" />
        <path d="M-9 0 H9 M0 -9 V9 M-6.4 -6.4 C-2 -2 -2 2 -6.4 6.4 M6.4 -6.4 C2 -2 2 2 6.4 6.4" stroke="#3A1F10" strokeWidth={0.9} fill="none" />
      </g>

      {/* Desk and lamp */}
      <rect x={606} y={418} width={52} height={5} fill="#8A6040" />
      <rect x={610} y={423} width={4} height={47} fill="#8A6040" />
      <rect x={650} y={423} width={4} height={47} fill="#8A6040" />
      <rect x={616} y={408} width={22} height={10} rx={1.5} fill="#2A2D33" />
      <path d="M646 418 L646 398 L638 392" stroke="#3B3530" strokeWidth={2} fill="none" />
      <path d="M632 390 L642 386 L644 394 Z" fill="#3B3530" />

      <Spot id="mine.ball" x={560} y={446} />
      <Spot id="mine.films" x={469} y={324} />
      <Spot id="mine.rap" x={512} y={300} />
      <Spot id="mine.horse" x={617} y={306} />
    </g>
  );
}

/** My brother's room: philosophy, lifting, Jay-Z. */
export function BroRoom() {
  const spines = ["#7A2E2E", "#2F4A6B", "#C9A86A", "#3F5D4E", "#5B4B6E", "#A65A2A", "#2A2D33"];
  return (
    <g>
      <Wall x={672} y={272} w={232} h={198} fill="#D9D2C2" />
      <Pendant x={788} top={272} />

      {/* Bookshelf: philosophy */}
      <rect x={680} y={312} width={54} height={152} fill="#7A5A40" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <rect x={684} y={318 + row * 36} width={46} height={30} fill="#4E3828" />
          {spines.slice(0, 5 + (row % 2) * 2).map((c, i) => (
            <rect key={i} x={686 + i * 6.2} y={322 + row * 36 + (i % 3) * 2} width={5} height={26 - (i % 3) * 2} fill={spines[(i + row * 2) % spines.length]} />
          ))}
        </g>
      ))}

      {/* Poster: a skyline at night, gold on black */}
      <g>
        <rect x={756} y={296} width={46} height={56} fill="#15140F" />
        <path d="M760 340 V328 H765 V320 H770 V330 H774 V314 H778 V310 H781 V314 H784 V326 H789 V318 H794 V332 H798 V340 Z" fill="#D9A441" />
        <rect x={760} y={342} width={38} height={2} fill="#D9A441" />
      </g>

      {/* Window */}
      <NightWindow x={822} y={300} w={48} h={52} />

      {/* Weight bench and dumbbells */}
      <rect x={744} y={436} width={50} height={7} rx={2} fill="#2A2D33" />
      <rect x={750} y={443} width={4} height={27} fill="#55585E" />
      <rect x={784} y={443} width={4} height={27} fill="#55585E" />
      {[
        [758, 464],
        [800, 464],
      ].map(([cx, cy]) => (
        <g key={cx} transform={`translate(${cx} ${cy})`}>
          <rect x={-8} y={-1.2} width={16} height={2.4} fill="#8C9096" />
          <rect x={-10} y={-5} width={4} height={10} rx={1} fill="#1E2024" />
          <rect x={6} y={-5} width={4} height={10} rx={1} fill="#1E2024" />
        </g>
      ))}

      {/* Bed */}
      <rect x={894} y={414} width={7} height={56} fill="#4E3828" />
      <rect x={812} y={440} width={86} height={16} rx={3} fill="#F4F1EA" />
      <rect x={812} y={436} width={70} height={20} rx={4} fill="#2F4A3A" />
      <rect x={874} y={432} width={18} height={9} rx={4} fill="#FFFFFF" />
      <rect x={812} y={456} width={86} height={6} fill="#4E3828" />
      <rect x={812} y={448} width={6} height={22} fill="#4E3828" />

      <Spot id="bro.books" x={707} y={306} />
      <Spot id="bro.weights" x={776} y={424} />
      <Spot id="bro.rap" x={779} y={290} />
    </g>
  );
}
