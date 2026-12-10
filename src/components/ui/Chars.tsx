import type { CSSProperties } from "react";

/** Splits text into per-character spans (class "ch") for staggered motion. */
export default function Chars({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`chars ${className}`} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="ch" aria-hidden style={{ "--ci": i } as CSSProperties}>
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}
