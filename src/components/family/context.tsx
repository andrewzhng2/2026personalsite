"use client";

import { createContext, useContext, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { RoomId } from "@/data/family";

export interface FamilyApi {
  /** The room the camera is in, if any. */
  open: RoomId | null;
  /** The finale has happened: everyone has gathered at the table. */
  done: boolean;
  /** Pin a popover beside a point in the house (world units). Same key again closes it. */
  pop: (key: string, x: number, y: number, node: ReactNode) => void;
  closePop: () => void;
  /** Open one of Mom's paintings full screen. */
  showPainting: (id: string) => void;
}

export const FamilyContext = createContext<FamilyApi>({
  open: null,
  done: false,
  pop: () => {},
  closePop: () => {},
  showPainting: () => {},
});

export const useFamily = () => useContext(FamilyContext);

/** A tiny store a room's toy and its popover can share. */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next: T) {
      state = next;
      listeners.forEach((fn) => fn());
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
  };
}
export type Store<T> = ReturnType<typeof createStore<T>>;

export const useStore = <T,>(s: Store<T>) => useSyncExternalStore(s.subscribe, s.get, s.get);

/** World point → SVG user units, for pointer input on a toy. */
export function toWorld(e: { clientX: number; clientY: number; currentTarget: Element }) {
  const svg = e.currentTarget instanceof SVGSVGElement ? e.currentTarget : (e.currentTarget as SVGElement).ownerSVGElement;
  const m = svg?.getScreenCTM();
  if (!svg || !m) return { x: 0, y: 0 };
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

/** Make an SVG group act as a button: Enter / Space click it. */
export const svgButton = (label: string, live: boolean, onClick: () => void) => ({
  role: "button" as const,
  tabIndex: live ? 0 : -1,
  "aria-label": label,
  onClick: (e: MouseEvent) => {
    e.stopPropagation();
    onClick();
  },
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    onClick();
  },
});
