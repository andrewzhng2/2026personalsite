import type { ComponentType } from "react";
import type { PillarSlug } from "@/data/pillars";
import type { SceneProps } from "./SceneFrame";
import CareerScene from "./CareerScene";
import FamilyScene from "./FamilyScene";
import FriendsScene from "./FriendsScene";
import HealthScene from "./HealthScene";
import ArtsScene from "./ArtsScene";
import AthleticsScene from "./AthleticsScene";
import ExplorationScene from "./ExplorationScene";

export const SCENES: Record<PillarSlug, ComponentType<SceneProps>> = {
  career: CareerScene,
  family: FamilyScene,
  friends: FriendsScene,
  health: HealthScene,
  arts: ArtsScene,
  athletics: AthleticsScene,
  exploration: ExplorationScene,
};
