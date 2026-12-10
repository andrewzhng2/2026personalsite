"use client";

import { useState, type FormEvent } from "react";
import { Fig } from "@/components/friends/Fig";
import { NOTES } from "@/data/family";
import { Spot, Steam, Wall } from "../art";
import { createStore, svgButton, useFamily, useStore, type Store } from "../context";
import { nextProblem, type Problem } from "../quiz";
import { Glasses } from "../props";

/** Dad's office: math and reading. A whiteboard quiz, a desk lamp, his tea. */
export function DadOffice() {
  const { open, pop } = useFamily();
  const live = open === "dad";
  const [quiz] = useState(() => createStore<Problem>({ a: 37, b: 43, solved: false }));
  const p = useStore(quiz);
  const [lamp, setLamp] = useState(true);
  const spines = ["#7A2E2E", "#2F4A6B", "#C9A86A", "#3F5D4E", "#A65A2A", "#5B4B6E"];

  return (
    <g>
      <Wall x={912} y={272} w={256} h={198} fill="#E8D4AE" />

      {/* Tall bookshelf */}
      <rect x={920} y={296} width={66} height={168} fill="#6B4A32" />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <rect x={924} y={300 + row * 32.5} width={58} height={27} fill="#46301F" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={926 + i * 7} y={303 + row * 32.5 + ((i + row) % 3) * 2} width={6} height={24 - ((i + row) % 3) * 2} fill={spines[(i + row) % spines.length]} />
          ))}
        </g>
      ))}

      {/* Whiteboard: mental arithmetic */}
      <g className="fm-toy" {...svgButton("Dad's whiteboard: try a sum", live, () => pop("dad.quiz", 1098, 326, <Quiz store={quiz} />))}>
        <rect x={996} y={294} width={100} height={62} rx={2} fill="#9AA0A6" />
        <rect x={999} y={297} width={94} height={56} fill="#FBFBF8" />
        <text x={1046} y={322} textAnchor="middle" className="fm-marker">
          {p.a} × {p.b} =
        </text>
        <text x={1046} y={342} textAnchor="middle" className={`fm-marker ${p.solved ? "fm-marker--red" : ""}`}>
          {p.solved ? `${p.a * p.b} ✓` : "?"}
        </text>
        <rect x={1010} y={356} width={72} height={3} fill="#7D838A" />
        <rect x={1016} y={354} width={8} height={2.5} rx={1} fill="#2F6BFF" />
        <rect x={1028} y={354} width={8} height={2.5} rx={1} fill="#C8241C" />
      </g>

      {/* Armchair */}
      <rect x={1030} y={402} width={8} height={50} rx={3} fill="#7A2E2E" />
      <rect x={1030} y={442} width={42} height={10} rx={3} fill="#7A2E2E" />
      <rect x={1033} y={452} width={3} height={18} fill="#3B2A1E" />
      <rect x={1066} y={452} width={3} height={18} fill="#3B2A1E" />

      {/* Dad, reading */}
      <g className="fm-who">
        <Fig pose="read" x={1046} y={444} s={0.72}>
          <g className="fm-page">
            <rect x={20} y={-52} width={14} height={18} rx={1} fill="#F4F1EA" stroke="#1A1612" strokeWidth={1} transform="rotate(-18 27 -43)" />
          </g>
          <Glasses />
        </Fig>
      </g>

      {/* Desk, lamp, tea */}
      <rect x={1090} y={422} width={74} height={6} fill="#6B4A32" />
      <rect x={1094} y={428} width={5} height={42} fill="#6B4A32" />
      <rect x={1154} y={428} width={5} height={42} fill="#6B4A32" />
      <rect x={1098} y={428} width={30} height={22} fill="#5A3D29" />
      {lamp && <path d="M1140 386 L1112 422 L1162 422 Z" className="fm-lampcone" />}
      <g className="fm-toy" {...svgButton(lamp ? "Switch off the desk lamp" : "Switch on the desk lamp", live, () => setLamp((on) => !on))}>
        <rect x={1144} y={418} width={14} height={4} rx={1} fill="#2A2D33" />
        <path d="M1151 418 L1150 394 L1141 384" stroke="#2A2D33" strokeWidth={2.4} fill="none" />
        <path d="M1132 384 L1146 376 L1150 388 Z" fill="#2F6B4F" />
        <circle cx={1143} cy={387} r={2.6} fill={lamp ? "#FFE2A0" : "#5C5650"} />
        <rect x={1128} y={372} width={34} height={52} fill="transparent" />
      </g>
      <g>
        <path d="M1110 410 H1122 L1121 421 H1111 Z" fill="#F4F1EA" stroke="#1A1612" strokeWidth={0.8} />
        <path d="M1122 413 C1127 413 1127 418 1121.5 418" stroke="#1A1612" strokeWidth={0.8} fill="none" />
        <rect x={1111} y={412} width={10} height={2} fill="#B98A3C" opacity={0.7} />
        <Steam x={1113} y={407} s={0.5} />
      </g>

      <Spot id="dad.books" x={953} y={290} />
      <Spot id="dad.whiteboard" x={1096} y={292} />
      <Spot id="dad.tea" x={1116} y={398} />
    </g>
  );
}

/** The whiteboard's popover: type the answer, Dad ticks it. */
function Quiz({ store }: { store: Store<Problem> }) {
  const p = useStore(store);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (Number(value) === p.a * p.b) {
      store.set({ ...p, solved: true });
      setWrong(false);
    } else setWrong(true);
  };
  const next = () => {
    store.set(nextProblem(Math.random));
    setValue("");
    setWrong(false);
  };

  return (
    <div className="fm-quiz">
      <p className="fm-pop__title">
        {NOTES["dad.whiteboard"].title}
        <span className="fm-pop__zh" lang="zh-Hans">
          心算
        </span>
      </p>
      <p className="fm-pop__text">{NOTES["dad.whiteboard"].text}</p>
      {p.solved ? (
        <>
          <p className="fm-quiz__ok">
            {p.a} × {p.b} = {p.a * p.b}. Dad nods.
          </p>
          <button type="button" className="fm-btn" onClick={next} autoFocus>
            Another one
          </button>
        </>
      ) : (
        <form onSubmit={submit} className="fm-quiz__row">
          <label htmlFor="fm-quiz">
            {p.a} × {p.b} =
          </label>
          <input
            id="fm-quiz"
            inputMode="numeric"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/[^\d]/g, "").slice(0, 5));
              setWrong(false);
            }}
            autoFocus
          />
          <button type="submit" className="fm-btn">
            Check
          </button>
        </form>
      )}
      {wrong && <p className="fm-quiz__no">Not quite. In your head, no paper.</p>}
    </div>
  );
}
