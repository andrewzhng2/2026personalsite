"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { RIDES } from "@/data/friends";
import { createTickets, type Tickets } from "./tickets";

export const TicketsContext = createContext<Tickets>(createTickets(RIDES.length));
export const useTickets = () => useContext(TicketsContext);

export function useTicketCount() {
  const t = useTickets();
  return useSyncExternalStore(t.subscribe, t.count, () => 0);
}

/** The admission ticket in the corner: one punched hole per ride you've opened. */
export default function TicketCounter({ hidden }: { hidden: boolean }) {
  const tickets = useTickets();
  const count = useTicketCount();

  return (
    <aside className="fr-ticket" data-hidden={hidden || undefined} inert={hidden} aria-label="Your ticket">
      <span className="fr-ticket__head">Admit one</span>
      <span className="fr-ticket__count" aria-live="polite">
        Rides ridden: <b>{count}</b>/{tickets.total}
      </span>
      <span className="fr-ticket__holes" aria-hidden>
        {RIDES.map((r) => (
          <i key={r.id} data-punched={tickets.has(r.id) || undefined} />
        ))}
      </span>
    </aside>
  );
}
