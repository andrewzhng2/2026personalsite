/**
 * Which rooms you've been in, and whether you've seen the finale. Kept in
 * localStorage so the house stays as you left it. A tiny external store for
 * useSyncExternalStore. No imports, so `npm test` loads it directly.
 */

export interface Visits {
  rooms: string[];
  done: boolean;
}

const KEY = "az-family";
const EMPTY: Visits = { rooms: [], done: false };

export function parse(raw: string | null): Visits {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw);
    const rooms = Array.isArray(v?.rooms) ? v.rooms.filter((r: unknown): r is string => typeof r === "string") : [];
    return { rooms: [...new Set(rooms)] as string[], done: v?.done === true };
  } catch {
    return EMPTY;
  }
}

export function createVisits(storage: Pick<Storage, "getItem" | "setItem"> | null) {
  let state: Visits = EMPTY;
  let loaded = false;
  const listeners = new Set<() => void>();

  const load = () => {
    if (loaded) return;
    loaded = true;
    try {
      state = parse(storage?.getItem(KEY) ?? null);
    } catch {
      state = EMPTY;
    }
  };
  const set = (next: Visits) => {
    state = next;
    try {
      storage?.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private mode or full: the house just forgets on reload.
    }
    listeners.forEach((fn) => fn());
  };

  return {
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    get() {
      load();
      return state;
    },
    server: () => EMPTY,
    visit(id: string) {
      load();
      if (state.rooms.includes(id)) return;
      set({ ...state, rooms: [...state.rooms, id] });
    },
    finish() {
      load();
      if (!state.done) set({ ...state, done: true });
    },
    reset() {
      set(EMPTY);
    },
  };
}

export type VisitsStore = ReturnType<typeof createVisits>;
