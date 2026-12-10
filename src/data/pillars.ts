import type { CSSProperties } from "react";

/**
 * Single source of truth for the seven pillars.
 * Everything on the homepage (pillars, poster type, scenes, bar index,
 * transitions) and the pillar pages reads from here.
 *
 * Media lives in /public/media/<slug>/ — drop a file with the same name
 * (loop.mp4, poster.jpg, 01.jpg …) to replace a placeholder.
 */

export type PillarSlug =
  | "career"
  | "family"
  | "friends"
  | "health"
  | "arts"
  | "athletics"
  | "exploration";

export interface Pillar {
  slug: PillarSlug;
  n: string;
  name: string;
  /** Pillar colour. */
  color: string;
  /** Text colour that reads on top of `color`. */
  ink: string;
  /** CSS font-family for this pillar's display type. */
  font: string;
  /** The word set in giant type when the pillar is hovered. */
  poster: string;
  /** Extra inline style for the poster word (weight, style, tracking). */
  posterStyle: CSSProperties;
  /** One short line, shown on the bar index and in transitions. */
  kicker: string;
  /** Call to action in the pillar's scene. */
  cta: string;
}

export const PILLARS: Pillar[] = [
  {
    slug: "career",
    n: "01",
    name: "Career",
    color: "#2B6BFF",
    ink: "#FFFFFF",
    font: "var(--f-career)",
    poster: "career_",
    posterStyle: { fontWeight: 700, letterSpacing: "-0.06em" },
    kicker: "CS · Queen's · Solutions Architect",
    cta: "Open the system...",
  },
  {
    slug: "family",
    n: "02",
    name: "Family",
    color: "#F4F1EA",
    ink: "#1A1612",
    font: "var(--f-family)",
    poster: "Family",
    posterStyle: { fontStyle: "italic", fontWeight: 500, letterSpacing: "-0.02em" },
    kicker: "Roots · 根",
    cta: "Come home...",
  },
  {
    slug: "friends",
    n: "03",
    name: "Friends",
    color: "#FF7A1A",
    ink: "#1F0C00",
    font: "var(--f-friends)",
    poster: "FRIENDS",
    posterStyle: { letterSpacing: "-0.02em" },
    kicker: "Community is Key",
    cta: "Come to the fair...",
  },
  {
    slug: "health",
    n: "04",
    name: "Health",
    color: "#2FBF71",
    ink: "#05190D",
    font: "var(--f-health)",
    poster: "Health",
    posterStyle: { fontStyle: "italic", fontWeight: 300, letterSpacing: "-0.04em", fontVariationSettings: '"SOFT" 100, "opsz" 144' },
    kicker: "Sleep · Mind · Diet",
    cta: "Enter the temple...",
  },
  {
    slug: "arts",
    n: "05",
    name: "Arts",
    color: "#E0312B",
    ink: "#FFFFFF",
    font: "var(--f-arts)",
    poster: "Arts",
    posterStyle: { fontStyle: "italic", fontWeight: 900, letterSpacing: "-0.03em" },
    kicker: "The stage · The page",
    cta: "Take your seat...",
  },
  {
    slug: "athletics",
    n: "06",
    name: "Athletics",
    color: "#FFD21F",
    ink: "#141100",
    font: "var(--f-athletics)",
    poster: "ATHLETICS",
    posterStyle: { letterSpacing: "-0.01em" },
    kicker: "Basketball · Sport Climbing · Bodybuilding",
    cta: "Check the stats...",
  },
  {
    slug: "exploration",
    n: "07",
    name: "Exploration",
    color: "#8B4DFF",
    ink: "#FFFFFF",
    font: "var(--f-explore)",
    poster: "EXPLORATION",
    posterStyle: { fontWeight: 800, letterSpacing: "-0.04em" },
    kicker: "Everywhere you go, There you are.",
    cta: "Set a course...",
  },
];

export const PILLAR_BY_SLUG = Object.fromEntries(
  PILLARS.map((p) => [p.slug, p]),
) as Record<PillarSlug, Pillar>;

export const HOME = { color: "#0B0B0C", ink: "#F2EFE8" };

export const media = (slug: PillarSlug, file: string) => `/media/${slug}/${file}`;

/** Inline CSS custom properties for a pillar. */
export const pillarVars = (p: Pillar, extra?: Record<string, string | number>) =>
  ({ "--c": p.color, "--ink": p.ink, "--pf": p.font, ...extra }) as CSSProperties;
