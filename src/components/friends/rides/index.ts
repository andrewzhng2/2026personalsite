import type { ComponentType } from "react";
import type { RideKind } from "@/data/friends";
import type { RideProps } from "./types";
import Coaster from "./Coaster";
import Wheel from "./Wheel";
import Carousel from "./Carousel";
import Bumper from "./Bumper";
import Drop from "./Drop";
import Swing from "./Swing";
import Tilt from "./Tilt";
import Ship from "./Ship";
import Rings from "./Rings";
import Strongman from "./Strongman";
import Ducks from "./Ducks";
import Dunk from "./Dunk";

/** Every attraction, by kind. Each draws itself in `map` or `world` mode. */
export const RIDE_COMPONENTS: Record<RideKind, ComponentType<RideProps>> = {
  drop: Drop,
  swing: Swing,
  tilt: Tilt,
  ship: Ship,
  coaster: Coaster,
  wheel: Wheel,
  carousel: Carousel,
  bumper: Bumper,
  rings: Rings,
  strongman: Strongman,
  ducks: Ducks,
  dunk: Dunk,
};
