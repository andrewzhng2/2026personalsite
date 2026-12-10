"use client";

import { useRef, useState, type CSSProperties } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { QUARTERS } from "@/data/athletics";
import ScrollCue from "@/components/ui/ScrollCue";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { createGame, GameContext } from "./game";
import Scoreboard from "./Scoreboard";
import Court from "./Court";
import Crag from "./Crag";
import Gym from "./Gym";
import Roster from "./Roster";

/**
 * Athletics: one game in four quarters. Basketball, climbing, lifting, then
 * the bench, with a sticky scoreboard tracking the quarter, the clock and
 * every three that drops.
 */
export default function AthleticsPage() {
  const [game] = useState(createGame);
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const ids = QUARTERS.map((q) => q.id);
      // Refreshed after the quarters' own pins, whose spacing moves these sections.
      const clocks = ids.map((id, i) =>
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: "top top",
          end: "bottom bottom",
          refreshPriority: -1,
          onUpdate: (self) => {
            if (game.getQuarter() === i) game.setClock(self.progress);
          },
        }),
      );
      ids.forEach((id, i) =>
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: "top 45%",
          end: "bottom 45%",
          refreshPriority: -1,
          onToggle: (self) => {
            if (!self.isActive) return;
            game.setQuarter(i);
            game.setClock(clocks[i].progress);
          },
        }),
      );
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: ref },
  );

  return (
    <GameContext.Provider value={game}>
      <main ref={ref} className="ax" style={pillarVars(PILLAR_BY_SLUG.athletics) as CSSProperties}>
        <h1 className="sr-only">Athletics: one game in four quarters</h1>
        <Scoreboard />
        <ScrollCue />
        <Court />
        <Crag />
        <Gym />
        <Roster />
      </main>
    </GameContext.Provider>
  );
}
