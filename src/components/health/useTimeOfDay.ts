"use client";

import { useSyncExternalStore } from "react";
import { timeOfDay, type TimeOfDay } from "./garden";

const TEN_MIN = 10 * 60 * 1000;

const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, TEN_MIN);
  return () => window.clearInterval(id);
};
const read = (): TimeOfDay => timeOfDay(new Date(), new URLSearchParams(window.location.search).get("time"));

/** Day or dusk on the visitor's clock (or `?time=day|dusk`), re-checked every ten minutes. */
export function useTimeOfDay(): TimeOfDay {
  return useSyncExternalStore(subscribe, read, () => "day");
}
