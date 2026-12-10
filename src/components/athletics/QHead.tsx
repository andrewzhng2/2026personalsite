/** A quarter's title: "Q2 · 2 years on the rock" over a giant Anton word, split for the rise-in. */
export default function QHead({ id, n, title, kicker, className = "" }: { id: string; n: number; title: string; kicker: string; className?: string }) {
  return (
    <header className={`ax-qhead ${className}`}>
      <p className="ax-qhead__kicker">
        <span className="ax-qhead__q">Q{n}</span>
        {kicker}
      </p>
      <h2 id={id} className="ax-qhead__title" aria-label={title}>
        {Array.from(title).map((c, i) => (
          <span key={i} className="ch-mask" aria-hidden>
            <span className="ch">{c === " " ? "\u00a0" : c}</span>
          </span>
        ))}
      </h2>
    </header>
  );
}
