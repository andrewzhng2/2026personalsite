import type { CSSProperties, ReactNode } from "react";
import type { SportId } from "@/data/athletics";

/** Rising bubbles for the pool: [left %, size px, duration s, delay s]. */
const BUBBLES: [number, number, number, number][] = [
  [6, 10, 7, 0],
  [14, 6, 9, 2],
  [22, 14, 8, 4],
  [37, 8, 10, 1],
  [48, 5, 7, 3],
  [58, 12, 9, 5],
  [66, 7, 8, 0.5],
  [74, 10, 11, 2.5],
  [83, 6, 7, 4.5],
  [91, 13, 10, 1.5],
];

/** Ground line of the people strip (viewBox 0 0 1600 200). */
const G = 188;

/** Pictogram athletes, facing right with feet at the origin: one polyline per limb, plus the head. */
const POSES = {
  hurdle: { head: [32, -168], limbs: ["0,-110 22,-150", "0,-110 36,-104 70,-98", "0,-110 -26,-92 -46,-108", "20,-146 46,-130 72,-128", "20,-146 0,-126 -16,-136"] },
  run: { head: [14, -138], limbs: ["0,-74 10,-120", "0,-74 24,-56 18,-24", "0,-74 -10,-36 -26,0", "8,-114 28,-100 36,-118", "8,-114 -12,-96 -26,-104"] },
  throw: { head: [10, -136], limbs: ["-20,0 -12,-36 0,-72", "0,-72 22,-40 26,0", "0,-72 6,-118", "6,-114 34,-112 62,-110", "6,-114 -16,-100 -34,-108"] },
  /** Faces left: the marker guarding the thrower. */
  mark: { head: [-4, -134], limbs: ["-26,0 -16,-36 0,-70", "0,-70 16,-36 26,0", "0,-70 -2,-116", "-2,-112 -30,-120 -52,-136", "-2,-112 -30,-96 -50,-84"] },
  dive: { head: [54, -77], limbs: ["0,-56 44,-62", "44,-62 72,-62 98,-62", "44,-58 70,-54 96,-50", "0,-56 -32,-62 -64,-72", "0,-56 -30,-50 -60,-58"] },
  spike: { head: [2, -162], limbs: ["0,-100 -10,-70 -30,-58", "0,-100 8,-68 -10,-52", "0,-100 4,-146", "4,-142 20,-164 36,-182", "4,-142 24,-136 36,-148"] },
  block: { head: [0, -158], limbs: ["0,-96 -4,-64 -2,-34", "0,-96 6,-64 10,-36", "0,-96 0,-142", "-12,-142 12,-142", "-12,-142 -16,-168 -18,-194", "12,-142 16,-168 18,-194"] },
  dig: { head: [20, -112], limbs: ["-24,0 -20,-30 0,-56", "0,-56 22,-34 30,0", "0,-56 14,-96", "14,-92 34,-74 52,-62", "14,-92 32,-70 50,-58"] },
  toss: { head: [4, -136], limbs: ["-12,0 -6,-36 0,-72", "0,-72 8,-36 14,0", "0,-72 2,-118", "2,-114 22,-134 24,-162", "2,-114 -18,-118 -26,-140"] },
  kick: { head: [-10, -134], limbs: ["0,-72 -4,-36 -8,0", "0,-72 26,-62 52,-62", "0,-72 -8,-116", "-8,-112 -32,-100 -48,-110", "-8,-112 12,-104 26,-114"] },
  swing: { head: [-2, -136], limbs: ["0,-72 8,-38 14,0", "0,-72 -8,-38 -20,-6", "0,-72 -2,-118", "-2,-114 20,-122 12,-146", "-2,-114 16,-128 10,-146"] },
  watch: { head: [6, -136], limbs: ["-10,0 -6,-36 0,-72", "0,-72 8,-36 12,0", "0,-72 2,-118", "2,-114 24,-126 20,-146", "2,-114 -8,-92 -10,-70"] },
} satisfies Record<string, { head: number[]; limbs: string[] }>;

function Fig({ pose, x, y = 0, s = 0.9, flip = false, children }: { pose: keyof typeof POSES; x: number; y?: number; s?: number; flip?: boolean; children?: ReactNode }) {
  const p = POSES[pose];
  return (
    <g className="ax-fig" transform={`translate(${x} ${G + y}) scale(${flip ? -s : s} ${s})`}>
      {p.limbs.map((pts, i) => (
        <polyline key={i} points={pts} />
      ))}
      <circle cx={p.head[0]} cy={p.head[1]} r={11} />
      {children}
    </g>
  );
}

/** A strip along the bottom of the takeover, below the card, where the athletes play. */
function People({ children }: { children: ReactNode }) {
  return (
    <svg className="ax-people" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice">
      {children}
    </svg>
  );
}

/** A hurdle seen from the front: striped top board on two legs. */
function Hurdle({ x }: { x: number }) {
  return (
    <g className="ax-hurdle">
      <line x1={x - 34} y1={124} x2={x - 34} y2={G} />
      <line x1={x + 34} y1={124} x2={x + 34} y2={G} />
      <rect x={x - 40} y={110} width={80} height={14} />
      <rect className="ax-hurdle__stripe" x={x - 26} y={110} width={16} height={14} />
      <rect className="ax-hurdle__stripe" x={x + 10} y={110} width={16} height={14} />
    </g>
  );
}

/** Horse and rider over a fence, facing right. */
function HorseAndRider({ x }: { x: number }) {
  return (
    <>
      <ellipse className="ax-fig__shadow" cx={x} cy={G - 1} rx={80} ry={6} />
      <g className="ax-jump">
        <line x1={x - 74} y1={136} x2={x - 74} y2={G} />
        <line x1={x + 74} y1={136} x2={x + 74} y2={G} />
        <line className="ax-jump__pole" x1={x - 78} y1={148} x2={x + 78} y2={148} />
        <line className="ax-jump__pole" x1={x - 78} y1={168} x2={x + 78} y2={168} />
      </g>
      <g className="ax-fig ax-horse" transform={`translate(${x - 6} ${G - 24}) scale(0.82)`}>
        <polyline className="ax-horse__tail" points="-48,-102 -68,-110 -80,-92" />
        <polyline className="ax-horse__leg" points="-40,-92 -62,-72 -86,-66" />
        <polyline className="ax-horse__leg" points="-36,-92 -56,-66 -78,-56" />
        <polyline className="ax-horse__leg" points="34,-92 54,-74 46,-58" />
        <polyline className="ax-horse__leg" points="28,-92 46,-70 40,-56" />
        <polyline className="ax-horse__body" points="-44,-96 40,-100" />
        <polyline className="ax-horse__neck" points="36,-102 60,-136" />
        <polyline className="ax-horse__head" points="58,-138 84,-124" />
        <polyline className="ax-horse__tail" points="56,-142 54,-154" />
        <polyline className="ax-horse__rider" points="-6,-114 14,-110 10,-94" />
        <polyline className="ax-horse__rider" points="-6,-114 14,-148" />
        <polyline className="ax-horse__rider" points="12,-144 32,-128 52,-124" />
        <circle cx={22} cy={-162} r={10} />
      </g>
    </>
  );
}

/** Each sport's mini-world, behind the takeover's content. All decorative. */
export function SportSkin({ id }: { id: SportId }) {
  return (
    <div className={`ax-skin ax-skin--${id}`} aria-hidden>
      {id === "track" && (
        <div className="ax-skin__lanes">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      )}
      {id === "track" && (
        <People>
          {[140, 380, 620, 860, 1100, 1340, 1580].map((x) => (
            <Hurdle key={x} x={x} />
          ))}
          {[374, 854, 1334].map((x) => (
            <Fig key={x} pose="hurdle" x={x} />
          ))}
        </People>
      )}

      {id === "ultimate" && (
        <svg className="ax-skin__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <line className="ax-skin__line" x1={260} y1={0} x2={260} y2={900} />
          <line className="ax-skin__line" x1={1340} y1={0} x2={1340} y2={900} />
        </svg>
      )}
      {id === "ultimate" && (
        <People>
          <Fig pose="run" x={300} />
          <Fig pose="throw" x={700} />
          <Fig pose="mark" x={836} />
          <path className="ax-skin__flight" d="M766 89 Q850 -14 896 128" />
          <ellipse className="ax-skin__disc" cx={896} cy={130} rx={16} ry={5} transform="rotate(-10 896 130)" />
          <ellipse className="ax-fig__shadow" cx={960} cy={G - 1} rx={70} ry={5} />
          <Fig pose="dive" x={1000} y={-4} flip />
          <Fig pose="run" x={1300} flip />
        </People>
      )}

      {id === "volleyball" && (
        <People>
          <Fig pose="dig" x={380} />
          <Fig pose="block" x={870} s={0.85} flip />
          <g className="ax-vnet">
            <line className="ax-vnet__post" x1={552} y1={30} x2={552} y2={G} />
            <line className="ax-vnet__post" x1={1048} y1={30} x2={1048} y2={G} />
            {Array.from({ length: 35 }, (_, i) => (
              <line key={`v${i}`} x1={556 + i * 14} y1={44} x2={556 + i * 14} y2={96} />
            ))}
            {[58, 72, 86].map((y) => (
              <line key={`h${y}`} x1={552} y1={y} x2={1048} y2={y} />
            ))}
            <rect className="ax-vnet__tape" x={552} y={36} width={496} height={8} />
            <rect className="ax-vnet__tape" x={552} y={96} width={496} height={4} />
          </g>
          <Fig pose="spike" x={720} s={0.85}>
            <g className="ax-skin__ball" transform="translate(44 -196) scale(0.26)">
              <circle r={44} />
              <path d="M-44 0 Q0 -20 44 0 M-20 -40 Q10 0 -18 40 M22 -38 Q-6 0 24 40" />
            </g>
          </Fig>
          <Fig pose="toss" x={1250} s={0.85} flip>
            <circle className="ax-fig__ball" cx={26} cy={-186} r={11} />
          </Fig>
        </People>
      )}

      {id === "sunday-league" && (
        <svg className="ax-skin__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <g className="ax-skin__pitch">
            <rect x={60} y={60} width={1480} height={780} />
            <line x1={800} y1={60} x2={800} y2={840} />
            <circle cx={800} cy={450} r={120} />
            <rect x={60} y={250} width={220} height={400} />
            <rect x={1320} y={250} width={220} height={400} />
            <rect x={60} y={360} width={80} height={180} />
            <rect x={1460} y={360} width={80} height={180} />
          </g>
        </svg>
      )}
      {id === "sunday-league" && (
        <People>
          <Fig pose="run" x={260} flip />
          <Fig pose="run" x={600} />
          <Fig pose="kick" x={760}>
            <circle className="ax-fig__ball" cx={70} cy={-72} r={10} />
          </Fig>
          <path className="ax-skin__flight" d="M832 122 Q1040 30 1236 92" />
          <Fig pose="run" x={1020} />
          <g className="ax-goal">
            <polyline points="1220,188 1220,64 1390,64 1390,188" />
            {[1244, 1268, 1292, 1316, 1340, 1364].map((x) => (
              <line key={x} className="ax-goal__net" x1={x} y1={64} x2={x} y2={G} />
            ))}
            {[88, 112, 136, 160].map((y) => (
              <line key={y} className="ax-goal__net" x1={1220} y1={y} x2={1390} y2={y} />
            ))}
          </g>
          <Fig pose="dive" x={1336} y={-44} flip />
        </People>
      )}

      {id === "equestrian" && (
        <svg className="ax-skin__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
          <g className="ax-skin__fence">
            {Array.from({ length: 13 }, (_, i) => (
              <rect key={i} x={i * 130} y={560} width={16} height={180} />
            ))}
            <rect x={0} y={590} width={1600} height={14} />
            <rect x={0} y={650} width={1600} height={14} />
          </g>
          <g className="ax-skin__jump">
            <rect x={1080} y={600} width={18} height={220} />
            <rect x={1420} y={600} width={18} height={220} />
            <rect className="ax-skin__pole" x={1090} y={660} width={340} height={14} />
            <rect className="ax-skin__pole" x={1090} y={720} width={340} height={14} />
          </g>
        </svg>
      )}
      {id === "equestrian" && (
        <People>
          <HorseAndRider x={800} />
        </People>
      )}

      {id === "swimming" && (
        <>
          <div className="ax-skin__caustics" />
          <div className="ax-skin__caustics ax-skin__caustics--b" />
          <div className="ax-skin__rope" />
          <svg className="ax-skin__swimmer" viewBox="0 0 200 60">
            <circle cx={168} cy={30} r={10} />
            <line x1={160} y1={32} x2={70} y2={34} />
            <line x1={70} y1={34} x2={14} y2={26} />
            <line x1={70} y1={34} x2={16} y2={42} />
            <line className="ax-skin__stroke-arm" x1={154} y1={30} x2={196} y2={22} />
            <line x1={150} y1={34} x2={112} y2={48} />
          </svg>
          {BUBBLES.map(([left, size, dur, delay], i) => (
            <span
              key={i}
              className="ax-skin__bubble"
              style={{ left: `${left}%`, width: size, height: size, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}
            />
          ))}
          <div className="ax-skin__floor-t" />
        </>
      )}

      {id === "golf" && (
        <svg className="ax-skin__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <ellipse className="ax-skin__green" cx={1260} cy={300} rx={260} ry={150} />
          <path className="ax-skin__bunker" d="M980 520 Q1060 450 1160 500 Q1220 540 1130 580 Q1020 610 980 520Z" />
          <line className="ax-skin__pin" x1={1300} y1={300} x2={1300} y2={120} />
          <path className="ax-skin__flag" d="M1300 120 L1380 145 L1300 170Z" />
          <ellipse className="ax-skin__cup" cx={1300} cy={302} rx={12} ry={5} />
        </svg>
      )}
      {id === "golf" && (
        <People>
          <path className="ax-skin__flight" d="M806 184 Q1100 -60 1560 30" />
          <Fig pose="swing" x={760}>
            <line className="ax-fig__thin" x1={11} y1={-146} x2={-42} y2={-166} />
          </Fig>
          <Fig pose="watch" x={980}>
            <line className="ax-fig__thin" x1={-10} y1={-70} x2={-4} y2={0} />
          </Fig>
        </People>
      )}
    </div>
  );
}
