/**
 * The admission ticket: which rides you've been on this visit. In memory
 * only, so a reload hands you a fresh ticket. No imports, so `npm test`
 * loads it directly.
 */
export function createTickets(total: number) {
  const ridden = new Set<string>();
  const listeners = new Set<() => void>();

  return {
    total,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => void listeners.delete(fn);
    },
    punch(id: string) {
      if (ridden.has(id)) return;
      ridden.add(id);
      listeners.forEach((fn) => fn());
    },
    count: () => ridden.size,
    has: (id: string) => ridden.has(id),
  };
}

export type Tickets = ReturnType<typeof createTickets>;
