/**
 * Everything on the athletics page: four quarters of one game.
 *
 * Q1 Basketball · Q2 Climbing · Q3 Lifting · Q4 the bench (everything else).
 *
 * Photos live in /public/media/athletics/… (favs/, roster/, lift/). Drop in a
 * file with the same name to replace a placeholder. Anything marked TODO is a
 * stand-in.
 */

/* ───────────────────────── Quarters ───────────────────────── */

export interface Quarter {
  id: "q1" | "q2" | "q3" | "q4";
  label: string;
  /** Highlight clip in /public/media/athletics/. Put a real clip at e.g. reels/q1.mp4 and point this at it. */
  reel: string;
}

export const QUARTERS: Quarter[] = [
  { id: "q1", label: "Basketball", reel: "loop.mp4" },
  { id: "q2", label: "Climbing", reel: "loop.mp4" },
  { id: "q3", label: "Lifting", reel: "loop.mp4" },
  { id: "q4", label: "The Bench", reel: "loop.mp4" },
];

/** Every quarter's game clock runs from this down to 0:00 as you scroll through it. */
export const QUARTER_MINUTES = 12;

/* ───────────────────────── Q1 Basketball ───────────────────────── */

export interface Favourite {
  id: "team" | "player" | "shoe" | "shot";
  label: string;
  value: string;
  why: string;
  /** Inside colour of the locker. */
  color: string;
  ink: string;
}

const WHY = "TODO: a line or two on why this one.";

export const HOOPS = {
  years: 9,
  favourites: [
    { id: "team", label: "Team", value: "Miami Heat", why: WHY, color: "#98002E", ink: "#FFFFFF" },
    { id: "player", label: "Player", value: "Dwyane Wade", why: WHY, color: "#111111", ink: "#FFD21F" },
    { id: "shoe", label: "Shoe", value: "Kyrie 4", why: WHY, color: "#2A2A2E", ink: "#FFFFFF" },
    { id: "shot", label: "Shot", value: "Turnaround Fadeaway", why: WHY, color: "#F9A01B", ink: "#141100" },
  ] satisfies Favourite[],
};

export const favPhoto = (id: Favourite["id"]) => `favs/${id}.jpg`;

/** Chance that one of your own shots goes in. */
export const MAKE_CHANCE = 0.45;

/* ───────────────────────── Q2 Climbing ───────────────────────── */

export type MoveId = "kneebar" | "deadpoint" | "lache" | "dyno" | "bathang";

/** Every sport (lead) grade from 5.6 to 5.15d. */
const YDS = [
  "5.6",
  "5.7",
  "5.8",
  "5.9",
  ...[10, 11, 12, 13, 14, 15].flatMap((n) => ["a", "b", "c", "d"].map((l) => `5.${n}${l}`)),
];

export const CLIMB = {
  years: 2,
  favMove: "dyno" as MoveId,
  favMoveWhy: "TODO: why the dyno is the one.",
  moves: [
    { id: "kneebar", name: "Double Knee Bar", line: "Feet on the wall, both knees jammed under the roof. Let go and rest." },
    { id: "deadpoint", name: "Crimp Deadpoint", line: "Pop up off a crimp and grab the next one at the top of the move." },
    { id: "lache", name: "Slab Lache", line: "Swing, let go and fly sideways across the slab to the next hold." },
    { id: "dyno", name: "Dyno", line: "Jump for it. Both hands leave the wall and catch the jug." },
    { id: "bathang", name: "Bat Hang", line: "Hook both feet under the roof, let go and hang upside down." },
  ] satisfies { id: MoveId; name: string; line: string }[],
  /** The ladders on the page, easiest first. `notes` labels a grade in brackets. */
  boulder: {
    name: "Boulder",
    sub: "V-scale",
    scale: Array.from({ length: 18 }, (_, i) => `V${i}`),
    max: "V7",
    notes: { V17: "Burden of Dreams" } as Record<string, string>,
  },
  sport: {
    name: "Sport (Lead)",
    sub: "YDS",
    scale: YDS,
    max: "5.11d",
    notes: { "5.15d": "Silence" } as Record<string, string>,
  },
};

/* ───────────────────────── Q3 Lifting ───────────────────────── */

export const LIFT = {
  years: 10,
  prs: [
    { lift: "Squat", lb: 255 },
    { lift: "Bench", lb: 225 },
    { lift: "Deadlift", lb: 405 },
    { lift: "OHP", lb: 155 },
    { lift: "Bicep Curl", lb: 105 },
  ],
  /** Monday first. TODO: your real split. */
  split: ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Rest"],
  splitNote: "FST-7 is Fascia Stretch Training: finish each muscle group with 7 sets of 8–12 reps and 30–45 seconds of rest.",
  inspiration: { name: "TODO: name", why: "TODO: a line on why they inspire you.", image: "lift/inspiration.jpg" },
  /** The bar on the page: a 45 lb bar plus these plates on each side. */
  plates: [45, 45, 45, 45],
  bar: 45,
};

/** Squat + bench + deadlift. */
export const SBD_TOTAL = LIFT.prs
  .filter((p) => ["Squat", "Bench", "Deadlift"].includes(p.lift))
  .reduce((sum, p) => sum + p.lb, 0);

export const BAR_TOTAL = LIFT.bar + 2 * LIFT.plates.reduce((a, b) => a + b, 0);

/* ───────────────────────── Q4 The bench ───────────────────────── */

export type SportId = "track" | "ultimate" | "volleyball" | "sunday-league" | "equestrian" | "swimming" | "golf";

export interface Sport {
  id: SportId;
  name: string;
  /** Number on the jersey. */
  number: string;
  color: string;
  ink: string;
  years: number | null;
  /** One line under the name. */
  tagline: string;
  description: string;
  facts: [string, string][];
  /** First is the hero. */
  photos: string[];
}

// Placeholder text is marked TODO: swap in your own words. Keep each id as it is.
export const ROSTER: Sport[] = [
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/track.jpg", "roster/track-2.jpg", "roster/track-3.jpg"],
    id: "track",
    name: "Track & Field",
    number: "01",
    color: "#C8442F",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/ultimate.jpg", "roster/ultimate-2.jpg", "roster/ultimate-3.jpg"],
    id: "ultimate",
    name: "Ultimate",
    number: "69",
    color: "#1F8A70",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/volleyball.jpg", "roster/volleyball-2.jpg", "roster/volleyball-3.jpg"],
    id: "volleyball",
    name: "Volleyball",
    number: "12",
    color: "#F2C14E",
    ink: "#1E1404",
  },
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/sunday-league.jpg", "roster/sunday-league-2.jpg", "roster/sunday-league-3.jpg"],
    id: "sunday-league",
    name: "Sunday League",
    number: "10",
    color: "#2E7D32",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/equestrian.jpg", "roster/equestrian-2.jpg", "roster/equestrian-3.jpg"],
    id: "equestrian",
    name: "Equestrian",
    number: "04",
    color: "#6B3E26",
    ink: "#FFFFFF",
  },
  {
    years: 8,
    tagline: "Freestyle, every time.",
    description: "TODO: how you started swimming, and your time coaching at St. Augustine: a favourite drill or the cue you repeat most.",
    facts: [["Years", "8"], ["Stroke", "Freestyle"], ["Coached", "St. Augustine"]],
    photos: ["roster/swimming.jpg", "roster/swimming-2.jpg", "roster/swimming-3.jpg"],
    id: "swimming",
    name: "Swimming",
    number: "08",
    color: "#1E6FD9",
    ink: "#FFFFFF",
  },
  {
    years: null,
    tagline: "TODO: a short line.",
    description: "TODO: a few sentences on how you got into it, when you played and what it means to you.",
    facts: [["Years", "TODO"], ["Position", "TODO"]],
    photos: ["roster/golf.jpg", "roster/golf-2.jpg", "roster/golf-3.jpg"],
    id: "golf",
    name: "Golf",
    number: "18",
    color: "#E9E4D4",
    ink: "#1B3A1F",
  },
];
