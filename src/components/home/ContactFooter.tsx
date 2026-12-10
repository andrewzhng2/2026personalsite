"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { fitText } from "@/lib/hooks";
import { HOME, PILLARS } from "@/data/pillars";
import { TransitionLink } from "@/components/ui/Transition";
import { getLenis } from "@/components/ui/SmoothScroll";
import Chars from "@/components/ui/Chars";

// Placeholder links: swap for real ones.
const LINKS = [
  { label: "Email", href: "#" },
  { label: "LinkedIn", href: "#" },
  { label: "Instagram", href: "#" },
];

/** Big type, the way out, and the seven colours one last time. */
export default function ContactFooter() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const refit = () => fitText(el);
    refit();
    document.fonts.ready.then(refit);
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  return (
    <footer ref={ref} className="foot">
      <p className="foot__kicker">Seen enough? Say hello.</p>
      <TransitionLink
        href="/contact"
        className="foot__big"
        color={HOME.ink}
        ink={HOME.color}
        label="Contact"
        data-cursor="Say hi"
        data-cursor-color={HOME.ink}
        data-cursor-ink={HOME.color}
      >
        <span className="foot__big-line">
          <span className="foot__big-text" data-fit="0.96">
            <Chars text="Contact" />
            <span className="foot__arrow" aria-hidden>
              ↗
            </span>
          </span>
        </span>
      </TransitionLink>

      <div className="foot__row">
        <ul className="foot__links">
          {LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="roll" data-text={l.label}>
                <span>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="foot__top roll"
          data-text="Back to top ↑"
          onClick={() => {
            const lenis = getLenis();
            if (lenis) lenis.scrollTo(0, { duration: 2.2 });
            else window.scrollTo({ top: 0 });
          }}
        >
          <span>Back to top ↑</span>
        </button>
        <span className="foot__copy">© {new Date().getFullYear()} AZ</span>
      </div>

      <div className="foot__spectrum" aria-hidden>
        {PILLARS.map((p) => (
          <span key={p.slug} style={{ "--c": p.color } as CSSProperties} />
        ))}
      </div>
    </footer>
  );
}
