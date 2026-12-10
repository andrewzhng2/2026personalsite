"use client";

import { useRef, useState, type MouseEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { BOTTLES } from "../rides/Rings";
import { VB } from "../rides/types";
import { tossRing } from "./logic";

const FROM = { x: 200, y: 340 };

/** Point at a bottle and toss. About one in three ringers. */
export default function RingTossGame({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const flying = useRef(false);
  const [ringers, setRingers] = useState<number[]>([]);
  const [tosses, setTosses] = useState(0);
  const [hits, setHits] = useState(0);
  const [last, setLast] = useState("");
  // Tweens started by clicks die with the game.
  useGSAP(() => () => void gsap.killTweensOf(ref.current?.querySelectorAll("*") ?? []), { scope: ref });

  const toss = (e: MouseEvent<HTMLButtonElement>) => {
    if (flying.current) return;
    // Aim at the bottle nearest the pointer (keyboard: a random one).
    const keyboard = e.detail === 0;
    const frame = ref.current!.getBoundingClientRect();
    const px = keyboard ? 70 + Math.random() * 260 : ((e.clientX - frame.left) / frame.width) * 400;
    const py = keyboard ? 150 + Math.random() * 90 : ((e.clientY - frame.top) / frame.height) * 320;
    let best = 0;
    BOTTLES.forEach(([x, y], i) => {
      if (Math.hypot(x - px, y - py) < Math.hypot(BOTTLES[best][0] - px, BOTTLES[best][1] - py)) best = i;
    });
    const [tx, ty] = BOTTLES[best];
    const hit = tossRing();
    const finish = () => {
      flying.current = false;
      setTosses((n) => n + 1);
      if (hit) {
        setHits((n) => n + 1);
        setRingers((r) => (r.includes(best) ? r : [...r, best]));
      }
      setLast(hit ? "Ringer!" : "Bounced off");
    };
    flying.current = true;
    const ring = ref.current!.querySelector(".fr-rt__ring")!;
    if (still) return void finish();

    const tl = gsap.timeline({ onComplete: finish });
    tl.set(ring, { x: FROM.x, y: FROM.y, rotation: 0, scale: 1.5, opacity: 1, transformOrigin: "50% 50%" })
      .to(ring, { x: tx, duration: 0.7, ease: "none" })
      .to(ring, { y: ty - 70, duration: 0.35, ease: "power2.out" }, "<")
      .to(ring, { y: ty + 4, duration: 0.35, ease: "power2.in" }, ">")
      .to(ring, { scale: 1, duration: 0.7 }, "<-0.35");
    if (!hit) tl.to(ring, { x: tx + (Math.random() < 0.5 ? -50 : 50), y: 300, rotation: 220, duration: 0.5, ease: "power1.in" }).set(ring, { opacity: 0 });
    else tl.set(ring, { opacity: 0 });
  };

  return (
    <div ref={ref} className="fr-game fr-rt">
      <svg className="fr-game__svg" viewBox={VB} aria-hidden>
        {ringers.map((i) => (
          <ellipse key={i} cx={BOTTLES[i][0]} cy={BOTTLES[i][1] + 6} rx="13" ry="5" fill="none" stroke="var(--bulb)" strokeWidth="4" />
        ))}
        <ellipse className="fr-rt__ring" cx="0" cy="0" rx="13" ry="5" fill="none" stroke="var(--bulb)" strokeWidth="4" opacity="0" />
      </svg>
      <button type="button" className="fr-game__hit fr-rt__field" onClick={toss} aria-label="Toss a ring at the bottles" />
      <p className="fr-game__tally" aria-live="polite">
        <span className="fr-game__last">{last}</span>
        Rings: {hits}/{tosses}
      </p>
    </div>
  );
}
