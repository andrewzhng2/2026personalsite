"use client";

import { useState } from "react";
import { Fig } from "@/components/friends/Fig";
import { MENUS, NOTES } from "@/data/family";
import { Pendant, Spot, Steam, Wall } from "../art";
import { svgButton, useFamily } from "../context";
import { Bun, ChefHat, Glasses, Headset } from "../props";

/** The kitchen: my dinner parties and culinary training. In the finale, the reunion dinner. */
export function Kitchen() {
  const { open, pop } = useFamily();
  const live = open === "kitchen";
  return (
    <g>
      <Wall x={912} y={484} w={256} h={206} fill="#EEE3CC" />
      <Pendant x={1066} top={484} drop={20} />

      {/* Backsplash, hood, counter */}
      <rect x={914} y={584} width={98} height={44} fill="#FBF8F0" />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => <rect key={`${r}-${c}`} x={915 + c * 11} y={585 + r * 11} width={10} height={10} fill="#F1ECE0" />),
      )}
      <path d="M934 566 L942 542 H986 L994 566 Z" fill="#9AA0A6" />
      <rect x={958} y={500} width={12} height={42} fill="#8C9096" />
      <rect x={912} y={628} width={102} height={6} fill="#3A3E44" />
      <rect x={914} y={634} width={98} height={56} fill="#F4EBDA" />
      {[914, 946, 980].map((x) => (
        <g key={x}>
          <rect x={x + 3} y={638} width={27} height={48} fill="none" stroke="#C9BBA0" strokeWidth={1} />
          <rect x={x + 24} y={656} width={2} height={10} rx={1} fill="#8C9096" />
        </g>
      ))}

      {/* Rice cooker */}
      <rect x={918} y={610} width={20} height={18} rx={6} fill="#FBFBF8" stroke="#C9C2B4" strokeWidth={0.8} />
      <rect x={924} y={606} width={8} height={4} rx={2} fill="#C9C2B4" />
      <circle cx={928} cy={620} r={1.6} fill="#C8241C" />

      {/* Burner, flame, wok */}
      <rect x={948} y={624} width={28} height={4} fill="#2A2D33" />
      <path className="fm-flame" d="M954 624 Q956 618 958 624 Q961 616 964 624 Q967 618 970 624 Z" fill="#3B82F6" />
      <path d="M946 612 Q962 632 978 612 Z" fill="#2A2D33" />
      <path d="M978 613 L996 606" stroke="#3B2A1E" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M952 612 Q956 608 960 612 Q964 607 968 612" stroke="#5E9A66" strokeWidth={2} fill="none" />
      <circle cx={966} cy={610} r={1.8} fill="#E0533A" />
      <Steam x={958} y={606} s={0.6} />

      {/* Knife roll, hung open */}
      <rect x={996} y={548} width={44} height={28} rx={2} fill="#8B6F4E" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={999 + i * 8} y={554} width={6} height={20} fill="#755B3E" />
          <rect x={1000 + i * 8} y={542} width={4} height={13} rx={1.2} fill="#1E2024" />
        </g>
      ))}
      <rect x={996} y={548} width={44} height={2} fill="#6B5236" />

      {/* Certificate */}
      <rect x={1052} y={508} width={34} height={28} fill="#2A2D33" />
      <rect x={1055} y={511} width={28} height={22} fill="#FBF8F0" />
      <rect x={1060} y={515} width={18} height={1.6} fill="#8C9096" />
      <rect x={1058} y={520} width={22} height={1} fill="#C9C2B4" />
      <rect x={1058} y={523} width={22} height={1} fill="#C9C2B4" />
      <circle cx={1077} cy={529} r={3} fill="#D9A441" />

      {/* Back door to the yard: couplets, banner, and an upside-down 福 */}
      <rect x={1128} y={590} width={36} height={100} fill="#6B4A32" />
      <rect x={1132} y={596} width={28} height={40} fill="none" stroke="#56391F" strokeWidth={1.4} />
      <rect x={1132} y={642} width={28} height={42} fill="none" stroke="#56391F" strokeWidth={1.4} />
      <circle cx={1134} cy={648} r={1.8} fill="#D9A441" />
      <rect x={1118} y={592} width={7} height={86} fill="#C8241C" />
      <text className="fm-couplet" x={1121.5} y={604} textAnchor="middle" lang="zh-Hans">
        {Array.from("万事如意").map((c, i) => (
          <tspan key={i} x={1121.5} dy={i ? 20 : 0}>
            {c}
          </tspan>
        ))}
      </text>
      <rect x={1126} y={580} width={40} height={8} fill="#C8241C" />
      <text className="fm-couplet" x={1146} y={586.5} textAnchor="middle" lang="zh-Hans">
        新春大吉
      </text>
      <g transform="translate(1146 616)">
        <rect x={-9} y={-9} width={18} height={18} fill="#C8241C" transform="rotate(45)" />
        <text className="fm-fu" y={4.5} textAnchor="middle" transform="rotate(180 0 -0.5)" lang="zh-Hans">
          福
        </text>
      </g>

      {/* Me, at the wok */}
      <g className="fm-who">
        <g className="fm-loop fm-loop--stir">
          <Fig pose="stir" x={1002} y={690} s={0.74} flip>
            <ChefHat />
          </Fig>
        </g>
      </g>

      {/* The reunion dinner, once everyone's been visited: the two at the back first */}
      <g className="fm-feast" aria-hidden>
        <Fig pose="eat" x={1044} y={646} s={0.66}>
          <ChefHat hy={-64} />
        </Fig>
        <Fig pose="eat" x={1090} y={646} s={0.78} flip>
          <Headset />
        </Fig>
      </g>

      {/* Table, chairs, menu */}
      <rect x={1012} y={612} width={4} height={78} fill="#7A5A40" />
      <rect x={1012} y={648} width={20} height={5} fill="#7A5A40" />
      <rect x={1116} y={612} width={4} height={78} fill="#7A5A40" />
      <rect x={1100} y={648} width={20} height={5} fill="#7A5A40" />
      <rect x={1030} y={640} width={74} height={5} fill="#6B4A32" />
      <path d="M1028 640 H1106 V654 Q1067 658 1028 654 Z" fill="#B5202E" />
      <rect x={1034} y={654} width={4} height={36} fill="#6B4A32" />
      <rect x={1096} y={654} width={4} height={36} fill="#6B4A32" />
      <ellipse cx={1042} cy={638.5} rx={7} ry={1.6} fill="#FBFBF8" stroke="#C9C2B4" strokeWidth={0.5} />
      <ellipse cx={1092} cy={638.5} rx={7} ry={1.6} fill="#FBFBF8" stroke="#C9C2B4" strokeWidth={0.5} />
      <path d="M1046 636 L1052 632 M1047 637 L1053 633" stroke="#6B4A32" strokeWidth={0.7} />

      <g className="fm-feast" aria-hidden>
        {/* Whole fish (年年有余), dumplings, a steaming pot */}
        <ellipse cx={1067} cy={638} rx={13} ry={2.4} fill="#FBFBF8" stroke="#C9C2B4" strokeWidth={0.5} />
        <path d="M1057 636 Q1066 630 1074 635 L1079 632 L1078 638 L1074 636 Q1066 640 1057 636 Z" fill="#D98B3A" />
        <circle cx={1060} cy={635} r={0.8} fill="#1A1612" />
        <path d="M1032 636 Q1035 632 1038 636 Z M1037 636 Q1040 632 1043 636 Z" fill="#F4EBDA" stroke="#C9BBA0" strokeWidth={0.4} />
        <path d="M1086 630 H1098 L1096 638 H1088 Z" fill="#2A2D33" />
        <Steam x={1090} y={628} s={0.45} />
        <Fig pose="eat" x={1022} y={650} s={0.72}>
          <Glasses />
        </Fig>
        <Fig pose="eat" x={1110} y={650} s={0.72} flip>
          <Bun hy={-64} />
        </Fig>
      </g>

      <g className="fm-toy" {...svgButton("Tonight's menu: flip through past dinner parties", live, () => pop("kitchen.menus", 1066, 626, <Menus />))}>
        <path d="M1060 640 L1066 624 L1072 640 Z" fill="#FBF8F0" stroke="#8C7A5C" strokeWidth={0.7} />
        <rect x={1064} y={630} width={4} height={0.8} fill="#C8241C" />
        <rect x={1052} y={618} width={28} height={24} fill="transparent" />
      </g>

      <Spot id="kitchen.menu" x={1066} y={612} />
      <Spot id="kitchen.knives" x={1018} y={538} />
      <Spot id="kitchen.cert" x={1092} y={508} />
      <Spot id="kitchen.fu" x={1146} y={598} />
    </g>
  );
}

/** Past menus, one card at a time. */
function Menus() {
  const [i, setI] = useState(0);
  const n = MENUS.length;
  const m = MENUS[i];
  return (
    <div className="fm-menu">
      <p className="fm-pop__title">{NOTES["kitchen.menu"].title}</p>
      <div className="fm-menu__card">
        <p className="fm-menu__head">{m.title}</p>
        <p className="fm-menu__date">{m.date}</p>
        <ol>
          {m.courses.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      </div>
      <div className="fm-menu__nav">
        <button type="button" className="fm-btn" aria-label="Previous menu" onClick={() => setI((k) => (k + n - 1) % n)}>
          ←
        </button>
        <span>
          {i + 1} / {n}
        </span>
        <button type="button" className="fm-btn" aria-label="Next menu" onClick={() => setI((k) => (k + 1) % n)}>
          →
        </button>
      </div>
    </div>
  );
}
