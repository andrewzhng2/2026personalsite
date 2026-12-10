"use client";

import { useRef, useState, type CSSProperties } from "react";
import { PILLAR_BY_SLUG, pillarVars } from "@/data/pillars";
import { RIDES } from "@/data/friends";
import ScrollCue from "@/components/ui/ScrollCue";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { createTickets } from "./tickets";
import TicketCounter, { TicketsContext } from "./TicketCounter";
import { Fireworks } from "./Fireworks";
import Hero from "./Hero";
import Park from "./Park";
import PhotoBooth from "./PhotoBooth";
import RideTakeover from "./RideTakeover";

const opener = (i: number) => document.querySelector<HTMLElement>(`.fr-ride[data-ride="${RIDES[i].id}"]`);

/**
 * Friends: AZ's Funland. Fireworks over a sunset, a park of twelve
 * attractions (each one a thing we do), then the photo booth.
 */
export default function FriendsPage() {
  const [tickets] = useState(() => createTickets(RIDES.length));
  const [inBooth, setInBooth] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: "#fr-booth",
        start: "top 60%",
        end: "bottom top",
        onToggle: (self) => setInBooth(self.isActive),
      });
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: ref },
  );

  /** Open (or move to) a ride; seeing it punches your ticket. */
  const show = (i: number) => {
    setOpenIndex(i);
    tickets.punch(RIDES[i].id);
  };

  return (
    <TicketsContext.Provider value={tickets}>
      <main ref={ref} className="fr" style={pillarVars(PILLAR_BY_SLUG.friends) as CSSProperties}>
        <Fireworks>
          <h1 className="sr-only">Friends</h1>
        <ScrollCue />
          <Hero />
          <Park onOpen={(i) => openIndex === null && show(i)} />
          <PhotoBooth />
          <TicketCounter hidden={inBooth} />
        </Fireworks>
      </main>
      {openIndex !== null && <RideTakeover index={openIndex} opener={opener} onNav={show} onClose={() => setOpenIndex(null)} />}
    </TicketsContext.Provider>
  );
}
