"use client";

import { useEffect, useRef, useState } from "react";
import { Loop } from "@/components/ui/Media";
import type { Quarter } from "@/data/athletics";

/** A quarter's highlight clip in an LED frame. Plays only while on screen. */
export default function Reel({ quarter, n }: { quarter: Quarter; n: number }) {
  const ref = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPlay(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure ref={ref} className="ax-reel">
      <div className="ax-reel__screen">
        <Loop slug="athletics" file={quarter.reel} play={play} />
      </div>
      <figcaption className="ax-reel__cap">
        <span className="ax-reel__dot" aria-hidden />
        Highlights · Q{n}
      </figcaption>
    </figure>
  );
}
