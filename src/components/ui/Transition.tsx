"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";
import { HOME } from "@/data/pillars";
import { getLenis } from "./SmoothScroll";
import Chars from "./Chars";

interface NavOptions {
  color?: string;
  ink?: string;
  label?: string;
  font?: string;
  origin?: { x: number; y: number };
}
type Navigate = (href: string, opts?: NavOptions) => void;

const NavContext = createContext<Navigate>(() => {});
export const useTransitionNav = () => useContext(NavContext);

/**
 * Colour-wipe page transitions. The destination's colour floods out of the
 * click point as a circle, the destination's name rolls up in its own
 * typeface, the route changes underneath, then the colour lifts away.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const busy = useRef(false);
  const [label, setLabel] = useState<{ text: string; font: string; ink: string }>({
    text: "",
    font: "var(--f-outfit)",
    ink: HOME.ink,
  });

  const reveal = useCallback(() => {
    const el = overlay.current;
    pending.current = null;
    if (!el) return;
    const chars = el.querySelectorAll(".ch");
    // The new page is in: further clicks may interrupt the lift-away.
    busy.current = false;
    getLenis()?.start();
    gsap
      .timeline({
        delay: 0.12,
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
        },
      })
      .to(chars, { yPercent: -110, duration: 0.45, ease: "expo.in", stagger: 0.015 })
      .set(el, { clipPath: "inset(0% 0% 0% 0%)" })
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "expo.inOut" }, "-=0.1");
  }, []);

  const navigate = useCallback<Navigate>(
    (href, opts = {}) => {
      const el = overlay.current;
      if (busy.current) return;
      if (href === pathname) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      busy.current = true;
      pending.current = href;
      flushSync(() =>
        setLabel({ text: opts.label ?? "", font: opts.font ?? "var(--f-outfit)", ink: opts.ink ?? HOME.ink }),
      );
      el.style.setProperty("--bg", opts.color ?? HOME.color);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const { x, y } = opts.origin ?? { x: w / 2, y: h / 2 };
      const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 2;
      const chars = el.querySelectorAll(".ch");
      getLenis()?.stop();
      gsap.killTweensOf([el, ...chars]);

      gsap
        .timeline()
        .set(el, { visibility: "visible", clipPath: `circle(0px at ${x}px ${y}px)` })
        .set(chars, { yPercent: 110 })
        .to(el, { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: 0.75, ease: "expo.inOut" })
        .to(chars, { yPercent: 0, duration: 0.6, ease: "expo.out", stagger: 0.025 }, "-=0.3")
        .add(() => router.push(href), "-=0.35");

      // Safety net: never leave the screen covered.
      window.setTimeout(() => {
        if (pending.current === href) reveal();
      }, 5000);
    },
    [pathname, router, reveal],
  );


  useEffect(() => {
    if (pending.current && pending.current === pathname) reveal();
  }, [pathname, reveal]);

  return (
    <NavContext.Provider value={navigate}>
      {children}
      <div ref={overlay} className="wipe" aria-hidden>
        <div className="wipe__label" style={{ fontFamily: label.font, color: label.ink }}>
          <span className="wipe__line">
            <Chars text={label.text} />
          </span>
        </div>
      </div>
    </NavContext.Provider>
  );
}

type LinkProps = ComponentProps<typeof Link> & NavOptions & { href: string };

/** A Link that plays the colour wipe. Modified clicks still open normally. */
export function TransitionLink({ href, color, ink, label, font, onClick, ...rest }: LinkProps) {
  const navigate = useTransitionNav();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const origin = e.detail === 0 ? undefined : { x: e.clientX, y: e.clientY };
    navigate(href, { color, ink, label, font, origin });
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
