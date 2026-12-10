"use client";

import { HOME } from "@/data/pillars";
import { TransitionLink } from "./Transition";

/** "AZ" and "Contact". Inverts against whatever is behind it. */
export default function Header() {
  return (
    <header className="site-header">
      <TransitionLink href="/" className="site-header__mark" color={HOME.color} ink={HOME.ink} label="AZ" aria-label="Home">
        AZ
      </TransitionLink>
      <TransitionLink href="/contact" className="site-header__link" color={HOME.ink} ink={HOME.color} label="Contact">
        <span className="roll" data-text="Contact">
          <span>Contact</span>
        </span>
      </TransitionLink>
    </header>
  );
}
