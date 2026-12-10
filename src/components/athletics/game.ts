"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { QUARTER_MINUTES } from "@/data/athletics";

/**
 * The page's scoreboard state. Score and quarter change rarely, so React
 * renders them; the clock changes every scroll frame, so it is written
 * straight into its element.
 */
export function createGame() {
  let score = 0;
  let quarter = 0;
  let clockEl: HTMLElement | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());

  return {
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    getScore: () => score,
    getQuarter: () => quarter,
    addScore(n: number) {
      score += n;
      emit();
    },
    setQuarter(q: number) {
      if (q === quarter) return;
      quarter = q;
      emit();
    },
    /** Register the element the clock is written into. */
    clock(el: HTMLElement | null) {
      clockEl = el;
    },
    /** Progress 0–1 through the current quarter → 12:00 … 0:00. */
    setClock(progress: number) {
      if (!clockEl) return;
      clockEl.textContent = fmtClock(progress);
    },
  };
}

export type Game = ReturnType<typeof createGame>;

export function fmtClock(progress: number) {
  const left = Math.round(QUARTER_MINUTES * 60 * (1 - Math.min(1, Math.max(0, progress))));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}

export const GameContext = createContext<Game | null>(null);

export function useGame() {
  const game = useContext(GameContext);
  if (!game) throw new Error("useGame outside the athletics page");
  return game;
}

export const useScore = (game: Game) => useSyncExternalStore(game.subscribe, game.getScore, () => 0);
export const useQuarter = (game: Game) => useSyncExternalStore(game.subscribe, game.getQuarter, () => 0);
