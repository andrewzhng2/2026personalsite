import type { ComponentType } from "react";
import type { GameId } from "@/data/friends";
import StrongmanGame from "./Strongman";
import RingTossGame from "./RingToss";
import DunkTankGame from "./DunkTank";
import DuckPondGame from "./DuckPond";

/** The playable midway games, by id. Each draws over its booth in the takeover. */
export const GAME_COMPONENTS: Record<GameId, ComponentType<{ still: boolean }>> = {
  strongman: StrongmanGame,
  rings: RingTossGame,
  dunk: DunkTankGame,
  ducks: DuckPondGame,
};
