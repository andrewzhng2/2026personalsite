"use client";

import { useEffect, useState } from "react";

/** A bobbing "Scroll" hint pinned to the bottom of the screen; it fades once the visitor scrolls. */
export default function ScrollCue({ label = "Scroll" }: { label?: string }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (scrollY > 60) setGone(true);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`scue${gone ? " is-gone" : ""}`} aria-hidden>
      <span>{label}</span>
      <i />
    </div>
  );
}
